import { useState } from 'react';
import { Mail, Minus, Phone, Plus } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface Props { nombre: string; telefono: string; email: string }

export function ContactoDesplegable({ nombre, telefono, email }: Props) {
  const [abierto, setAbierto] = useState(false);
  const Icono = abierto ? Minus : Plus;
  return (
    <Collapsible open={abierto} onOpenChange={setAbierto} onClick={e => e.stopPropagation()}>
      <CollapsibleTrigger
        className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-sm font-medium hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <Icono className="h-3.5 w-3.5" aria-hidden="true" />
        Datos de contacto<span className="sr-only"> de {nombre}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-1.5">
        <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {telefono}</p>
        <p className="flex items-center gap-2 break-all"><Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {email}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}
