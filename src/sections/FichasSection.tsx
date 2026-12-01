import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFichas, type Ficha } from '@/lib/fichas';

const valor = (v: string | number | null) => (v === null ? 'No informado' : String(v));
const lista = (v: string[]) => (v.length ? v.join(', ') : 'No informado');

function Dato({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{etiqueta}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function FichaCard({ f }: { f: Ficha }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base leading-snug">
          {f.nombre}{f.sigla ? <span className="font-normal text-muted-foreground"> ({f.sigla})</span> : null}
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          {f.comuna && <Badge variant="outline">{f.comuna}</Badge>}
          {f.personeria && <Badge variant="secondary">{f.personeria} personería jurídica</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Dato etiqueta="Origen y composición">{valor(f.origen)}</Dato>
          <Dato etiqueta="Discapacidades que atiende">{lista(f.discapacidades)}</Dato>
          <Dato etiqueta="Campos de acción">{lista(f.campos)}</Dato>
          <Dato etiqueta="Espacio físico">
            {valor(f.espacio)}{f.espacioAccesible ? ` · Accesible: ${f.espacioAccesible}` : ''}
          </Dato>
        </dl>
        <details className="rounded-md border border-border px-3 py-2">
          <summary className="cursor-pointer font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            Ver ficha completa<span className="sr-only"> de {f.nombre}</span>
          </summary>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <Dato etiqueta="Año de fundación">{valor(f.fundacion)}</Dato>
            <Dato etiqueta="Ámbito territorial">{valor(f.ambito)}</Dato>
            <Dato etiqueta="Comunas donde opera">{valor(f.comunas)}</Dato>
            <Dato etiqueta="Territorio">{valor(f.territorio)}</Dato>
            <Dato etiqueta="Socios/as activos">{valor(f.socios)}</Dato>
            <Dato etiqueta="Personas usuarias">{valor(f.usuarios)}</Dato>
            <Dato etiqueta="Personas con discapacidad en la directiva">{valor(f.directivaDiscapacidad)}</Dato>
            <Dato etiqueta="Directiva">{valor(f.directiva)}</Dato>
            <Dato etiqueta="Reuniones ordinarias">{valor(f.reuniones)}</Dato>
            <Dato etiqueta="Financiamiento">{lista(f.financiamiento)}</Dato>
          </dl>
          {f.actualizado && <p className="mt-3 text-xs text-muted-foreground">Ficha validada por el equipo docente · actualizada el {f.actualizado}</p>}
        </details>
      </CardContent>
    </Card>
  );
}

export function FichasSection() {
  const fichas = useFichas();
  if (!fichas.length) return null;
  return (
    <section id="fichas" className="mx-auto max-w-7xl px-4 pb-16" aria-labelledby="titulo-fichas">
      <h2 id="titulo-fichas" className="text-2xl font-bold text-primary">Fichas sistematizadas</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Caracterización de organizaciones levantada por estudiantes y validada por el equipo docente.
        Aquí solo se publica la caracterización; no incluye datos de contacto ni el tipo de personería jurídica.
      </p>
      <p className="mt-3 text-sm" role="status">{fichas.length} {fichas.length === 1 ? 'ficha validada' : 'fichas validadas'}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {fichas.map(f => <FichaCard key={f.id} f={f} />)}
      </div>
    </section>
  );
}
