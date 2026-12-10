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
  ajustes: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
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
              class={`${claseBoton} ${activa ? 'text-green-800 font-bold' : 'text-slate-600 font-semibold'}`}
            >
              <span class={`px-5 py-1 rounded-full ${activa ? 'bg-green-100' : ''}`}>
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
