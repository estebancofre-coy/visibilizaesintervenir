const TEACHER_SESSION_SECONDS = 7200;
const TEACHER_VALIDATION_COLUMN = 13;
const TEACHER_NOTES_COLUMN = 14;

function configureTeacherAccess() {
  studentOwner_();
  const properties = PropertiesService.getScriptProperties();
  const initialPassword = properties.getProperty("TEACHER_INITIAL_PASSWORD");
  if (!initialPassword || initialPassword.length < 12 || initialPassword.length > 128) {
    throw new Error("Define TEACHER_INITIAL_PASSWORD en las propiedades del proyecto (12–128 caracteres).");
  }
  const salt = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  const hash = studentPasswordHash_(initialPassword, salt);
  studentLock_(function () {
    properties.setProperties({
      TEACHER_PASSWORD_SALT: salt,
      TEACHER_PASSWORD_HASH: hash,
      TEACHER_ACCESS_VERSION: Utilities.getUuid(),
    });
    properties.deleteProperty("TEACHER_INITIAL_PASSWORD");
    properties.deleteProperty("TEACHER_LOGIN_FAILURES");
  });
  return "Acceso Docente configurado; se borró la clave inicial y se revocaron las sesiones anteriores.";
}

function teacherLogin(password) {
  if (typeof password !== "string" || password.length > 128) throw new Error("Clave incorrecta.");
  return studentLock_(function () {
    const properties = PropertiesService.getScriptProperties();
    const salt = properties.getProperty("TEACHER_PASSWORD_SALT");
    const hash = properties.getProperty("TEACHER_PASSWORD_HASH");
    const version = properties.getProperty("TEACHER_ACCESS_VERSION");
    if (!salt || !hash || !version) throw new Error("El acceso docente aún no está configurado.");
    const failure = JSON.parse(properties.getProperty("TEACHER_LOGIN_FAILURES") || '{"count":0,"until":0}');
    if (failure.until > Date.now()) throw new Error("Demasiados intentos. Espera 15 minutos antes de ingresar.");
    if (failure.until) failure.count = 0;
    if (!studentEquals_(studentPasswordHash_(password, salt), hash)) {
      failure.count += 1;
      failure.until = failure.count >= 5 ? Date.now() + 15 * 60 * 1000 : 0;
      properties.setProperty("TEACHER_LOGIN_FAILURES", JSON.stringify(failure));
      throw new Error("Clave incorrecta.");
    }
    properties.deleteProperty("TEACHER_LOGIN_FAILURES");
    const token = Utilities.getUuid() + Utilities.getUuid();
    CacheService.getScriptCache().put("teacher:" + studentHash_(token), JSON.stringify({
      version: version, expires: Date.now() + TEACHER_SESSION_SECONDS * 1000,
    }), TEACHER_SESSION_SECONDS);
    return { token: token };
  });
}

function teacherLogout(token) {
  if (typeof token === "string" && /^[a-f0-9-]{72}$/i.test(token)) {
    CacheService.getScriptCache().remove("teacher:" + studentHash_(token));
  }
  return { ok: true };
}

function teacherSession_(token) {
  if (typeof token !== "string" || !/^[a-f0-9-]{72}$/i.test(token)) throw new Error("La sesión expiró. Ingresa nuevamente.");
  const value = CacheService.getScriptCache().get("teacher:" + studentHash_(token));
  if (!value) throw new Error("La sesión expiró. Ingresa nuevamente.");
  const session = JSON.parse(value);
  const version = PropertiesService.getScriptProperties().getProperty("TEACHER_ACCESS_VERSION");
  if (session.expires <= Date.now() || session.version !== version) throw new Error("La sesión expiró. Ingresa nuevamente.");
  return session;
}

function teacherOverview(token) {
  teacherSession_(token);
  const records = studentRows_(studentSheet_(STUDENT_SHEETS.records, STUDENT_RECORD_HEADERS));
  return studentAssignments_().map(function (item) {
    const latest = studentLatestRecord_(records, item.orgId);
    return {
      orgId: item.orgId, name: item.orgName, commune: item.commune, student: item.studentName,
      progress: item.progress, validation: item.progress[6],
      version: latest ? Number(latest[5]) : 0,
      status: latest ? String(latest[6]) : "Sin carga",
      updatedAt: latest ? Utilities.formatDate(new Date(latest[1]), "America/Santiago", "yyyy-MM-dd HH:mm") : "",
    };
  });
}

function teacherRecord(token, orgId) {
  teacherSession_(token);
  const id = studentSourceId_(orgId);
  const latest = studentLatestRecord_(studentRows_(studentSheet_(STUDENT_SHEETS.records, STUDENT_RECORD_HEADERS)), id);
  if (!latest) throw new Error("Esta organización aún no tiene una ficha cargada.");
  return {
    orgId: id, version: Number(latest[5]), status: String(latest[6]),
    answers: studentRecordAnswers_(latest),
    fields: BLOCK_A_FIELDS,
  };
}

function teacherSetValidation(token, input) {
  teacherSession_(token);
  if (!input || typeof input !== "object" || !["Completado", "En Proceso"].includes(input.value)) {
    throw new Error("La validación solicitada no es válida.");
  }
  const orgId = studentSourceId_(input.orgId);
  const note = studentText_(input.note || "", 500, false);
  return studentLock_(function () {
    const assignment = studentAssignments_().find(function (item) { return item.orgId === orgId; });
    if (!assignment) throw new Error("La organización no existe.");
    const latest = studentLatestRecord_(studentRows_(studentSheet_(STUDENT_SHEETS.records, STUDENT_RECORD_HEADERS)), orgId);
    if (input.value === "Completado" && (!latest || String(latest[6]) !== "En revisión")) {
      throw new Error("Solo se puede validar una ficha enviada a revisión por el estudiante.");
    }
    const sheet = studentSheet_(STUDENT_SHEETS.assignments, STUDENT_ASSIGNMENT_HEADERS);
    const date = Utilities.formatDate(new Date(), "America/Santiago", "yyyy-MM-dd HH:mm");
    const entry = "[" + date + "] Docente: " + (input.value === "Completado" ? "validó" : "reabrió") +
      (latest ? " v" + Number(latest[5]) : "") + (note ? ". " + note : "");
    const previous = sheet.getRange(assignment.row, TEACHER_NOTES_COLUMN, 1, 1).getValues()[0][0];
    const notes = (String(previous) ? String(previous) + "\n" : "") + entry;
    sheet.getRange(assignment.row, TEACHER_VALIDATION_COLUMN, 1, 2)
      .setValues([[input.value, studentCell_(notes.slice(-4000))]]);
    SpreadsheetApp.flush();
    return { orgId: orgId, validation: input.value };
  });
}

function teacherExport(token, validatedOnly) {
  teacherSession_(token);
  const records = studentRows_(studentSheet_(STUDENT_SHEETS.records, STUDENT_RECORD_HEADERS));
  const header = ["ID organización", "Organización", "Comuna", "Estudiante", "Versión", "Estado", "Validación", "Fecha"]
    .concat(BLOCK_A_FIELDS.map(function (field) { return field.id + " · " + field.label; }));
  const lines = [header];
  studentAssignments_().forEach(function (item) {
    const latest = studentLatestRecord_(records, item.orgId);
    if (!latest || (validatedOnly && item.progress[6] !== "Completado")) return;
    const answers = studentRecordAnswers_(latest);
    lines.push([item.orgId, item.orgName, item.commune, item.studentName, Number(latest[5]), String(latest[6]),
      item.progress[6], Utilities.formatDate(new Date(latest[1]), "America/Santiago", "yyyy-MM-dd HH:mm")]
      .concat(BLOCK_A_FIELDS.map(function (field) {
        const value = answers[field.id];
        return value === null ? "No informado" : Array.isArray(value) ? value.join("; ") : value;
      })));
  });
  return lines.map(function (row) {
    return row.map(function (cell) {
      const text = String(studentCell_(cell === undefined ? "" : cell));
      return '"' + text.replace(/"/g, '""') + '"';
    }).join(",");
  }).join("\r\n");
}

// Limpia texto libre: espacios, punto final y mayúscula inicial. Valores sin contenido real pasan a null.
function cleanPublicText_(value) {
  if (value === undefined || value === null) return null;
  let text = String(value).replace(/\s+/g, " ").trim().replace(/[.;,\s]+$/, "");
  if (!text || /^(no tiene|no aplica|n\/a|ninguna?|sin sigla|no|-|\.)$/i.test(text)) return null;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Campos públicos del Bloque A. Excluye A4_tipo (solo se publica Tiene/No tiene), datos de estudiantes y bitácora.
function studentPublicRecord_(item, latest) {
  const a = studentRecordAnswers_(latest);
  const known = function (value) { return value === undefined || value === "" ? null : value; };
  const list = function (value, otherKey, otherText) {
    if (!Array.isArray(value)) return null;
    return value.map(function (entry) { return entry === otherKey && otherText ? cleanPublicText_(otherText) || entry : entry; });
  };
  return {
    id: item.orgId,
    nombre: known(a.A1) || item.orgName,
    sigla: cleanPublicText_(a.A2),
    comuna: item.commune,
    fundacion: known(a.A3),
    personeria: a.A4 === null || a.A4 === undefined ? null : (a.A4 === "Sí" ? "Tiene" : "No tiene"),
    origen: a.A5 === "Otra" && a.A5_otra ? (cleanPublicText_(a.A5_otra) || "Otra") : known(a.A5),
    discapacidades: list(a.A6),
    campos: list(a.A7, "Otra", a.A7_otra),
    ambito: known(a.A8),
    comunas: known(a.A9),
    territorio: known(a.A10),
    socios: known(a.A11),
    usuarios: known(a.A12),
    directivaDiscapacidad: known(a.A13),
    directiva: known(a.A14),
    reuniones: known(a.A15),
    financiamiento: list(a.A16),
    espacio: known(a.A17),
    espacioAccesible: known(a.A18),
    version: Number(latest[5]),
    actualizado: Utilities.formatDate(new Date(latest[1]), "America/Santiago", "yyyy-MM-dd"),
  };
}

function teacherPublicJson(token) {
  teacherSession_(token);
  const records = studentRows_(studentSheet_(STUDENT_SHEETS.records, STUDENT_RECORD_HEADERS));
  const fichas = [];
  studentAssignments_().forEach(function (item) {
    const latest = studentLatestRecord_(records, item.orgId);
    if (latest && item.progress[6] === "Completado") fichas.push(studentPublicRecord_(item, latest));
  });
  return JSON.stringify({
    generado: Utilities.formatDate(new Date(), "America/Santiago", "yyyy-MM-dd'T'HH:mm"),
    fichas: fichas,
  }, null, 2);
}
