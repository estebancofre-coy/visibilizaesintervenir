import { useEffect, useState } from 'react';
import { assetUrl } from '@/lib/assetUrl';

export interface Ficha {
  id: string; nombre: string; sigla: string | null; comuna: string; fundacion: number | null;
  personeria: 'Tiene' | 'No tiene' | null; origen: string | null; discapacidades: string[];
  campos: string[]; ambito: string | null; comunas: string | null; territorio: string | null;
  socios: number | null; usuarios: number | null; directivaDiscapacidad: string | null;
  directiva: string | null; reuniones: string | null; financiamiento: string[];
  espacio: string | null; espacioAccesible: string | null; actualizado: string | null;
}

const texto = (v: unknown, max = 500) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const lista = (v: unknown) => (Array.isArray(v) ? v.map(e => texto(e, 200)).filter((e): e is string => !!e).slice(0, 20) : []);

// El JSON lo genera el panel docente, pero se normaliza igual: solo se leen campos públicos conocidos.
export function normalizarFicha(raw: unknown): Ficha | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const nombre = texto(r.nombre);
  const id = texto(String(r.id ?? ''), 50);
  if (!nombre || !id) return null;
  return {
    id, nombre, sigla: texto(r.sigla, 120), comuna: texto(r.comuna, 120) ?? '', fundacion: numero(r.fundacion),
    personeria: r.personeria === 'Tiene' || r.personeria === 'No tiene' ? r.personeria : null,
    origen: texto(r.origen, 300), discapacidades: lista(r.discapacidades), campos: lista(r.campos),
    ambito: texto(r.ambito, 100), comunas: texto(r.comunas), territorio: texto(r.territorio, 100),
    socios: numero(r.socios), usuarios: numero(r.usuarios),
    directivaDiscapacidad: texto(r.directivaDiscapacidad, 100), directiva: texto(r.directiva, 100),
    reuniones: texto(r.reuniones, 100), financiamiento: lista(r.financiamiento),
    espacio: texto(r.espacio, 100), espacioAccesible: texto(r.espacioAccesible, 100),
    actualizado: texto(r.actualizado, 20),
  };
}

export function normalizarFichas(data: unknown): Ficha[] {
  const fichas = data && typeof data === 'object' ? (data as { fichas?: unknown }).fichas : null;
  return Array.isArray(fichas) ? fichas.map(normalizarFicha).filter((f): f is Ficha => f !== null) : [];
}

export function useFichas(): Ficha[] {
  const [fichas, setFichas] = useState<Ficha[]>([]);
  useEffect(() => {
    const ctl = new AbortController();
    fetch(assetUrl('data/fichas.json'), { signal: ctl.signal, cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => setFichas(normalizarFichas(data)))
      .catch(() => { /* sin fichas publicadas todavía */ });
    return () => ctl.abort();
  }, []);
  return fichas;
}
