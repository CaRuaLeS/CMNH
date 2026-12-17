import { Pestana } from './Cabecera';

interface BarraInferiorProps {
  pestanaActiva: Pestana;
  onCambiarPestana: (pestana: Pestana) => void;
  onAbrirAjustes: () => void;
}

const ICONOS = {
  matriz: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M3 9h18M3 15h18M9 3v18" />
    </>
  ),
  servicios: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
    </>
  ),
  liquidacion: (
    <>
      <path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </>
  ),
  // Rueda dentada (engranaje)
  ajustes: (
    <>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

function Icono({ nombre }: { nombre: keyof typeof ICONOS }) {
  return (
    <svg
      class="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {ICONOS[nombre]}
    </svg>
  );
}

const PESTANAS: { id: Pestana; texto: string }[] = [
  { id: 'matriz', texto: 'Manos' },
  { id: 'servicios', texto: 'Despiece' },
  { id: 'liquidacion', texto: 'Cuentas' },
];

/** Barra de navegación inferior, al alcance del pulgar. */
export function BarraInferior({ pestanaActiva, onCambiarPestana, onAbrirAjustes }: BarraInferiorProps) {
  const claseBoton = 'flex flex-col items-center justify-center gap-1 h-16 text-xs';
  return (
    <nav
      aria-label="Secciones"
      class="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div class="max-w-3xl mx-auto grid grid-cols-4">
        {PESTANAS.map(({ id, texto }) => {
          const activa = pestanaActiva === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onCambiarPestana(id)}
              aria-current={activa ? 'page' : undefined}
              class={`${claseBoton} ${activa ? 'text-perdiz-800 font-bold' : 'text-slate-600 font-semibold'}`}
            >
              <span class={`px-5 py-1 rounded-full ${activa ? 'bg-perdiz-100' : ''}`}>
                <Icono nombre={id} />
              </span>
              {texto}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onAbrirAjustes}
          class={`${claseBoton} text-slate-600 font-semibold`}
        >
          <span class="px-5 py-1">
            <Icono nombre="ajustes" />
          </span>
          Ajustes
        </button>
      </div>
    </nav>
  );
}
