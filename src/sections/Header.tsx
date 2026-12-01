import { Button } from '@/components/ui/button';
import { Contrast, Type, Menu, X, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { assetUrl } from '@/lib/assetUrl';
import { appsScriptPortalUrl } from '@/lib/appsScriptPortal';

interface Props {
  altoContraste: boolean;
  textoGrande: boolean;
  toggleContraste: () => void;
  toggleTexto: () => void;
  ruta: string;
  ir: (r: string) => void;
}

const NAV = [
  { ruta: '#/', label: 'Mapa de organizaciones' },
  { ruta: '#/programa', label: 'El curso' },
  { ruta: '#/cartilla', label: 'Cartilla in situ' },
  { ruta: '#/observa', label: 'Observa Chile' },
  { ruta: '#/presentacion', label: 'Presentación' },
];

export function Header(p: Props) {
  const [abierto, setAbierto] = useState(false);
  const panelUrl = appsScriptPortalUrl('docentes');
  // Clic simple navega dentro de la SPA; con Ctrl/Cmd/Mayús o botón central se conserva el comportamiento nativo del enlace.
  const enlace = (ruta: string, cerrar = false) => (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    p.ir(ruta);
    if (cerrar) setAbierto(false);
  };
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-4">
        <a href="#/" onClick={enlace('#/')} className="flex min-w-0 items-center gap-3 shrink-0" aria-label="Inicio — Visibilizar es Intervenir">
          <img src={assetUrl('assets/espora/espora-arbol-bosque.png')} alt="" className="h-11 w-11 shrink-0 object-contain" />
          <span className="leading-tight">
            <span className="block font-bold text-primary text-sm sm:text-base">Visibilizar es Intervenir</span>
            <span className="block xl:hidden text-muted-foreground text-xs">Plataforma de Organizaciones Sociales · Aysén</span>
          </span>
        </a>

        <nav className="hidden xl:flex min-w-0 flex-nowrap justify-end items-center gap-0.5 ml-auto" aria-label="Navegación principal">
          {NAV.map(n => (
            <Button key={n.ruta} variant={p.ruta === n.ruta ? 'secondary' : 'ghost'} size="sm" className="px-2.5" asChild>
              <a href={n.ruta} aria-current={p.ruta === n.ruta ? 'page' : undefined} onClick={enlace(n.ruta)}>{n.label}</a>
            </Button>
          ))}
          <Button size="sm" className="ml-2 px-2.5" asChild>
            <a href="#/estudiantes" aria-current={p.ruta === '#/estudiantes' ? 'page' : undefined} onClick={enlace('#/estudiantes')}>Ingresar estudiantes</a>
          </Button>
          {panelUrl && (
            <Button size="sm" variant="ghost" className="px-2.5" asChild>
              <a href={panelUrl} target="_blank" rel="noopener noreferrer">
                Panel docente<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </Button>
          )}
          <div className="flex shrink-0 items-center gap-1 ml-2 border-l pl-2" role="group" aria-label="Controles de accesibilidad">
            <Button variant={p.altoContraste ? 'default' : 'outline'} size="icon" onClick={p.toggleContraste}
              aria-pressed={p.altoContraste} title="Alto contraste" aria-label="Alternar alto contraste"><Contrast className="h-4 w-4" /></Button>
            <Button variant={p.textoGrande ? 'default' : 'outline'} size="icon" onClick={p.toggleTexto}
              aria-pressed={p.textoGrande} title="Aumentar texto" aria-label="Alternar tamaño de texto"><Type className="h-4 w-4" /></Button>
          </div>
        </nav>

        <Button variant="ghost" size="icon" className="xl:hidden ml-auto" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}>
          {abierto ? <X /> : <Menu />}
        </Button>
      </div>

      {abierto && (
        <nav className="xl:hidden border-t px-4 py-3 flex flex-col gap-2" aria-label="Navegación móvil">
          {NAV.map(n => (
            <Button key={n.ruta} variant={p.ruta === n.ruta ? 'secondary' : 'ghost'} className="justify-start" asChild>
              <a href={n.ruta} aria-current={p.ruta === n.ruta ? 'page' : undefined} onClick={enlace(n.ruta, true)}>{n.label}</a>
            </Button>
          ))}
          <Button asChild>
            <a href="#/estudiantes" aria-current={p.ruta === '#/estudiantes' ? 'page' : undefined} onClick={enlace('#/estudiantes', true)}>Ingresar estudiantes</a>
          </Button>
          {panelUrl && (
            <Button variant="outline" asChild>
              <a href={panelUrl} target="_blank" rel="noopener noreferrer" onClick={() => setAbierto(false)}>
                Panel docente<ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant={p.altoContraste ? 'default' : 'outline'} onClick={p.toggleContraste} aria-pressed={p.altoContraste}><Contrast className="h-4 w-4 mr-2" /> Contraste</Button>
            <Button variant={p.textoGrande ? 'default' : 'outline'} onClick={p.toggleTexto} aria-pressed={p.textoGrande}><Type className="h-4 w-4 mr-2" /> Texto</Button>
          </div>
        </nav>
      )}
    </header>
  );
}
