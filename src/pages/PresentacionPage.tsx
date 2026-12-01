import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { assetUrl } from '@/lib/assetUrl';
import { useFichas } from '@/lib/fichas';

const ESTUDIANTES = [
  'Ayancán Barría, Natalia Paz',
  'Calisto Silva, Luz María Belén',
  'Campos Millacura, David Andrés',
  'Contreras Cerro, Nicolás Gonzalo',
  'España Cumin, Constanza Marcela',
  'Esparza Jara, Antonella',
  'Ignao Ruiz, Yeisabet Cottenie',
  'Mac-Kay Saavedra, Francisca Javiera',
  'Perez Barria, Tatiana Valeska',
  'Poblete Poblete, Cesar Antonio',
  'Rios Alzate, Laura',
  'Sánchez Triviño, Damián Javier',
  'Torres Rogel, Tiare Soledad',
];

function Slide({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`slide activa flex-col items-center justify-center text-center px-6 py-14 min-h-[70vh] ${className}`}>
      {children}
    </div>
  );
}

function Cifra({ valor, texto }: { valor: string | number; texto: string }) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <p className="text-5xl font-extrabold text-primary">{valor}</p>
      <p className="mt-2 text-lg text-muted-foreground">{texto}</p>
    </div>
  );
}

function Icono({ nombre, className = 'h-16 w-auto' }: { nombre: string; className?: string }) {
  return <img src={assetUrl(`assets/elementos/${nombre}.png`)} alt="" className={`${className} object-contain`} />;
}

export function PresentacionPage() {
  const fichas = useFichas();
  const contenedor = useRef<HTMLElement>(null);

  const cifras = useMemo(() => {
    const comunas = new Set(fichas.map(f => f.comuna).filter(Boolean));
    const conEspacio = fichas.filter(f => f.espacio && f.espacio !== 'Sin espacio fijo');
    return {
      fichas: fichas.length,
      comunas: comunas.size,
      socios: fichas.reduce((s, f) => s + (f.socios ?? 0), 0),
      conEspacio: conEspacio.length,
      espacioAccesible: conEspacio.filter(f => f.espacioAccesible === 'Sí').length,
      directivaMayoria: fichas.filter(f => f.directivaDiscapacidad === 'Mayoría').length,
    };
  }, [fichas]);

  const slides = useMemo(() => {
    const lista: React.ReactNode[] = [
      <Slide key="portada">
        <img src={assetUrl('assets/logo-uaysen-horizontal.png')} alt="Universidad de Aysén — Patagonia" className="h-20 w-auto bg-white rounded-lg p-2 mb-8" />
        <h1 className="text-5xl md:text-6xl font-extrabold text-primary leading-tight">Visibilizar es Intervenir</h1>
        <p className="text-2xl text-muted-foreground mt-5 max-w-3xl">
          Un mapa público de las organizaciones de personas con discapacidad y neurodivergentes de la Región de Aysén
        </p>
        <p className="text-lg text-muted-foreground mt-6">Universidad de Aysén · Trabajo Social y Discapacidad · 2026</p>
        <p className="text-muted-foreground mt-2">Esteban Cofré y estudiantes del curso · con la colaboración de Cristina Barrientos (ACIPA)</p>
      </Slide>,

      <Slide key="por-que">
        <Icono nombre="dialogo" className="h-20 w-auto mb-6" />
        <h2 className="text-4xl font-bold text-primary">¿Por qué este proyecto?</h2>
        <p className="mt-6 text-2xl max-w-3xl leading-relaxed">
          En Aysén hay agrupaciones que acompañan, defienden derechos y construyen comunidad, pero muchas veces
          <strong> no son fáciles de encontrar</strong>: las distancias son grandes y la información está dispersa.
        </p>
        <p className="mt-6 text-xl text-muted-foreground max-w-3xl">
          Si una organización no se ve, las personas que la necesitan no llegan a ella. Por eso decimos que <strong>visibilizar es intervenir</strong>.
        </p>
      </Slide>,

      <Slide key="que-es">
        <h2 className="text-4xl font-bold text-primary">¿Qué es esta plataforma?</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3 max-w-4xl text-left">
          {[
            ['mapa-aysen', 'Un mapa', 'Ubica organizaciones por comuna y tipo de discapacidad, con una tabla alternativa para quien no use el mapa.'],
            ['red-comunitaria', 'Fichas', 'Cuentan quiénes son, qué hacen, a quiénes acompañan y cómo se organizan.'],
            ['simbolo-accesibilidad', 'Un sitio accesible', 'Pensado para ser usado con teclado, lector de pantalla, alto contraste y texto grande.'],
          ].map(([icono, titulo, texto]) => (
            <div key={titulo} className="rounded-2xl border bg-card p-6">
              <Icono nombre={icono} className="h-14 w-auto mb-3" />
              <h3 className="text-xl font-bold text-primary">{titulo}</h3>
              <p className="mt-2 text-muted-foreground">{texto}</p>
            </div>
          ))}
        </div>
      </Slide>,

      <Slide key="como">
        <h2 className="text-4xl font-bold text-primary">Cómo se construyó, paso a paso</h2>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 max-w-4xl text-left">
          {[
            ['1', 'Contacto', 'Estudiantes de Trabajo Social se acercaron a cada agrupación para conversar.'],
            ['2', 'Consentimiento', 'Cada organización decide qué información se publica. Siempre se pide permiso.'],
            ['3', 'Entrevista y ficha', 'Se conoce la organización y se registra su información con un formato común.'],
            ['4', 'Revisión y publicación', 'El equipo docente revisa cada ficha antes de mostrarla en el sitio.'],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-4 rounded-2xl border bg-card p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground" aria-hidden="true">{n}</span>
              <div><h3 className="text-xl font-bold">{t}</h3><p className="mt-1 text-muted-foreground">{d}</p></div>
            </li>
          ))}
        </ol>
      </Slide>,
    ];

    if (cifras.fichas > 0) {
      lista.push(
        <Slide key="cifras">
          <h2 className="text-4xl font-bold text-primary">El trabajo realizado, en cifras</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3 max-w-4xl w-full">
            <Cifra valor={cifras.fichas} texto="organizaciones con ficha revisada y publicada" />
            <Cifra valor={cifras.comunas} texto="comunas representadas en las fichas" />
            <Cifra valor={cifras.socios.toLocaleString('es-CL')} texto="personas socias entre las organizaciones" />
          </div>
          <p className="mt-8 text-sm text-muted-foreground">Cifras calculadas con las fichas publicadas hoy en el sitio.</p>
        </Slide>,
        <Slide key="hallazgos">
          <h2 className="text-4xl font-bold text-primary">Lo que nos cuentan las fichas</h2>
          <ul className="mt-10 space-y-6 text-2xl text-left max-w-3xl">
            <li>🏛️ <strong>{cifras.conEspacio}</strong> de {cifras.fichas} organizaciones cuentan con un espacio físico para reunirse.</li>
            <li>♿ En <strong>{cifras.espacioAccesible}</strong> de esos {cifras.conEspacio} espacios, el lugar es accesible.</li>
            <li>🗣️ En <strong>{cifras.directivaMayoria}</strong> organizaciones, la mayoría de la directiva son personas con discapacidad.</li>
          </ul>
        </Slide>,
      );
    }

    lista.push(
      <Slide key="usar">
        <h2 className="text-4xl font-bold text-primary">Cómo usar el sitio</h2>
        <ul className="mt-10 space-y-5 text-2xl text-left max-w-3xl">
          <li>🔎 Filtra por comuna, tipo de discapacidad o busca por nombre.</li>
          <li>📍 Selecciona una organización en el mapa o en el listado para ver su información.</li>
          <li>➕ Abre <strong>«Datos de contacto»</strong> para ver teléfono y correo.</li>
          <li>📄 Lee las <strong>fichas</strong> para conocer cómo trabaja cada agrupación.</li>
        </ul>
      </Slide>,

      <Slide key="accesible">
        <Icono nombre="simbolo-accesibilidad" className="h-20 w-auto mb-6" />
        <h2 className="text-4xl font-bold text-primary">Un sitio pensado para todas las personas</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 text-xl text-left max-w-3xl">
          <li className="rounded-xl border bg-card p-4">Botón de <strong>alto contraste</strong></li>
          <li className="rounded-xl border bg-card p-4">Botón para <strong>agrandar el texto</strong></li>
          <li className="rounded-xl border bg-card p-4">Se puede usar solo con <strong>teclado</strong></li>
          <li className="rounded-xl border bg-card p-4">Compatible con <strong>lectores de pantalla</strong></li>
        </ul>
      </Slide>,

      <Slide key="cuidado">
        <Icono nombre="cuidado-corazon" className="h-20 w-auto mb-6" />
        <h2 className="text-4xl font-bold text-primary">Visibilizar con cuidado</h2>
        <ul className="mt-8 space-y-4 text-xl text-left max-w-3xl">
          <li>✅ Se publica solo lo que cada organización autoriza.</li>
          <li>✅ Solo se muestran fichas revisadas por el equipo docente.</li>
          <li>✅ Los datos de contacto están tras un botón, y no se incluye el detalle legal de la organización: solo si tiene o no personería jurídica.</li>
          <li>✅ Las organizaciones pueden pedir correcciones o el retiro de su ficha.</li>
        </ul>
      </Slide>,

      <Slide key="siguiente">
        <h2 className="text-4xl font-bold text-primary">¿Qué viene?</h2>
        <ul className="mt-8 space-y-4 text-xl text-left max-w-3xl">
          <li>🌱 Seguir sumando organizaciones de toda la región.</li>
          <li>🤝 Devolver el trabajo a cada agrupación para que lo use y lo mantenga actualizado.</li>
          <li>📍 Mejorar la información de cada ficha junto a las propias organizaciones.</li>
        </ul>
        <p className="mt-8 text-xl text-muted-foreground max-w-3xl">¿Tu organización aún no aparece? Contáctanos y la incorporamos con tu consentimiento.</p>
      </Slide>,

      <Slide key="autoria">
        <h2 className="text-4xl font-bold text-primary">Autoría del trabajo</h2>
        <p className="mt-5 text-lg">Esteban Cofré · Trabajo Social</p>
        <h3 className="mt-5 font-bold text-lg">Estudiantes</h3>
        <ul className="mt-3 grid sm:grid-cols-2 md:grid-cols-3 gap-2 max-w-4xl w-full">
          {ESTUDIANTES.map(nombre => (
            <li key={nombre} className="border rounded-lg px-3 py-2 text-sm">{nombre}</li>
          ))}
        </ul>
        <p className="mt-5 text-muted-foreground">Con la colaboración de Cristina Barrientos, presidenta de ACIPA.</p>
      </Slide>,

      <Slide key="cierre">
        <Icono nombre="huemul" className="h-24 w-auto mb-6" />
        <h2 className="text-4xl font-bold text-primary">Gracias</h2>
        <p className="text-xl mt-5 max-w-3xl">
          Esteban Cofré y estudiantes del curso, con la colaboración de Cristina Barrientos (ACIPA).
        </p>
        <p className="text-lg text-muted-foreground mt-3">Y, sobre todo, gracias a las organizaciones que nos abrieron sus puertas.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={() => { location.hash = '#/'; }}>Explorar el mapa</Button>
          <Button size="lg" variant="outline" onClick={() => { location.hash = '#/programa'; }}>Conocer el curso</Button>
        </div>
      </Slide>,
    );
    return lista;
  }, [cifras]);

  const total = slides.length;
  const [i, setI] = useState(() => Math.max(0, parseInt(location.hash.split('/').pop() || '0') || 0));
  const actual = Math.min(i, total - 1);
  const ir = useCallback((n: number) => setI(Math.min(total - 1, Math.max(0, n))), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', ' '].includes(e.key)) { e.preventDefault(); ir(actual + 1); }
      if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); ir(actual - 1); }
      if (e.key === 'Home') ir(0);
      if (e.key === 'End') ir(total - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actual, ir, total]);

  const pantallaCompleta = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void contenedor.current?.requestFullscreen?.();
  };

  return (
    <main ref={contenedor} className="max-w-5xl mx-auto px-4 py-10 bg-background" aria-label="Presentación del sitio y del trabajo realizado">
      <div className="flex items-center justify-between mb-4 gap-2">
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Diapositiva {actual + 1} de {total} — usa las flechas del teclado</p>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={pantallaCompleta} aria-label="Pantalla completa" title="Pantalla completa"><Maximize2 /></Button>
          <Button variant="outline" size="icon" onClick={() => ir(actual - 1)} disabled={actual === 0} aria-label="Diapositiva anterior"><ChevronLeft /></Button>
          <Button variant="outline" size="icon" onClick={() => ir(actual + 1)} disabled={actual === total - 1} aria-label="Diapositiva siguiente"><ChevronRight /></Button>
        </div>
      </div>
      <Progress value={((actual + 1) / total) * 100} className="mb-2" aria-hidden="true" />
      {slides[actual]}
    </main>
  );
}
