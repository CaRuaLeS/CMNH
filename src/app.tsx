import { useState, useEffect, useMemo } from 'preact/hooks';
import { SesionCaza, Cazador, AjustesTemporada } from './types';
import {
  cargarSesionActiva,
  guardarSesionActiva,
  cargarCatalogoCazadores,
  guardarNombreEnCatalogo,
  eliminarNombreDeCatalogo,
  guardarAjustes,
  reiniciarJornada,
  cargarTamanoTabla,
  guardarTamanoTabla,
} from './services/storage';
import { calcularConciliacionTapete, calcularLiquidacionCazador } from './services/calculations';
import { formatearEuros } from './services/ticket';
import { Cabecera, Pestana } from './components/Cabecera';
import { MatrizManos } from './components/MatrizManos';
import { BannerConciliacion } from './components/BannerConciliacion';
import { ServiciosYCostes } from './components/ServiciosYCostes';
import { LiquidacionView } from './components/LiquidacionView';
import { ModalAjustes } from './components/ModalAjustes';
import { BarraInferior } from './components/BarraInferior';

export function App() {
  const [sesion, setSesion] = useState<SesionCaza>(() => cargarSesionActiva());
  const [catalogoCazadores, setCatalogoCazadores] = useState<string[]>(() =>
    cargarCatalogoCazadores()
  );
  const [pestanaActiva, setPestanaActiva] = useState<Pestana>('matriz');
  const [modalAjustesAbierto, setModalAjustesAbierto] = useState(false);
  // Tamaño de las tablas de Manos y Despiece (preferencia del operador, fuera de la sesión)
  const [tamanoTabla, setTamanoTabla] = useState<number>(() => cargarTamanoTabla());

  const handleCambiarTamanoTabla = (tamano: number) => {
    setTamanoTabla(tamano);
    guardarTamanoTabla(tamano);
  };

  // Guardar en localStorage automáticamente ante cualquier cambio de la sesión
  useEffect(() => {
    guardarSesionActiva(sesion);
  }, [sesion]);

  // Conciliación en tiempo real del tapete frente a las capturas
  const conciliacion = useMemo(() => {
    return calcularConciliacionTapete(
      sesion.cazadores,
      sesion.perdicesPerrosPorMano,
      sesion.conteoFisicoTapete,
      sesion.numeroManos
    );
  }, [
    sesion.cazadores,
    sesion.perdicesPerrosPorMano,
    sesion.conteoFisicoTapete,
    sesion.numeroManos,
  ]);

  // Dato clave de cada pestaña para la cabecera
  const resumenCabecera = useMemo(() => {
    if (pestanaActiva === 'matriz') {
      return `${sesion.numeroManos} ${sesion.numeroManos === 1 ? 'mano' : 'manos'}`;
    }
    if (pestanaActiva === 'servicios') {
      const { precioDesplumado, precioVacio } = sesion.ajustes;
      const importe = sesion.cazadores.reduce(
        (acc, c) => acc + (c.desplumadas || 0) * precioDesplumado + (c.envasadasVacio || 0) * precioVacio,
        0
      );
      return formatearEuros(importe);
    }
    const total = sesion.cazadores.reduce(
      (acc, c) => acc + calcularLiquidacionCazador(c, sesion, conciliacion).totalAPagar,
      0
    );
    return formatearEuros(total);
  }, [pestanaActiva, sesion, conciliacion]);

  // Actualizadores de estado de la jornada
  const handleActualizarCazadores = (cazadores: Cazador[]) => {
    setSesion((prev) => ({ ...prev, cazadores }));
  };

  const handleActualizarPerdicesPerros = (perdicesPerrosPorMano: number[]) => {
    setSesion((prev) => ({ ...prev, perdicesPerrosPorMano }));
  };

  const handleActualizarNumeroManos = (numeroManos: number) => {
    setSesion((prev) => ({ ...prev, numeroManos }));
  };

  const handleCambiarConteoFisico = (conteoFisicoTapete: number) => {
    setSesion((prev) => ({ ...prev, conteoFisicoTapete }));
  };

  const handleActualizarNumeroSecretarios = (numeroSecretarios: number) => {
    setSesion((prev) => ({ ...prev, numeroSecretarios }));
  };

  const handleActualizarTarifaSecretario = (tarifa: number) => {
    setSesion((prev) => ({ ...prev, tarifaSecretarioPersonalizada: tarifa }));
  };

  const handleActualizarBotePropinas = (botePropinasTotal: number) => {
    setSesion((prev) => ({ ...prev, botePropinasTotal }));
  };

  const handleActualizarComida = (comidaTotal: number) => {
    setSesion((prev) => ({ ...prev, comidaTotal }));
  };

  // Catálogo de nombres guardados
  const handleGuardarNuevoNombre = (nombre: string) => {
    guardarNombreEnCatalogo(nombre);
    setCatalogoCazadores(cargarCatalogoCazadores());
  };

  const handleEliminarNombreCatalogo = (nombre: string) => {
    eliminarNombreDeCatalogo(nombre);
    setCatalogoCazadores(cargarCatalogoCazadores());
  };

  // Ajustes de temporada
  const handleGuardarAjustes = (nuevosAjustes: AjustesTemporada) => {
    guardarAjustes(nuevosAjustes);
    setSesion((prev) => ({
      ...prev,
      ajustes: nuevosAjustes,
    }));
  };

  // Reiniciar jornada de caza
  const handleReiniciarJornada = () => {
    const nueva = reiniciarJornada();
    setSesion(nueva);
    setPestanaActiva('matriz');
  };

  return (
    <div class="min-h-screen flex flex-col bg-slate-100 text-slate-900 pb-32">
      <Cabecera
        pestanaActiva={pestanaActiva}
        fecha={sesion.fecha}
        totalCazadores={sesion.cazadores.length}
        resumen={resumenCabecera}
      />

      {/* Contenido Principal según Pestaña Activa */}
      <main class="flex-1 max-w-3xl w-full mx-auto p-3 sm:p-4">
        {pestanaActiva === 'matriz' && (
          <div>
            <BannerConciliacion
              conteoFisicoTapete={sesion.conteoFisicoTapete}
              onCambiarConteoFisico={handleCambiarConteoFisico}
              conciliacion={conciliacion}
              totalCazadores={sesion.cazadores.length}
            />
            <MatrizManos
              cazadores={sesion.cazadores}
              perdicesPerrosPorMano={sesion.perdicesPerrosPorMano}
              numeroManos={sesion.numeroManos}
              catalogoCazadores={catalogoCazadores}
              onActualizarCazadores={handleActualizarCazadores}
              onActualizarPerdicesPerros={handleActualizarPerdicesPerros}
              onActualizarNumeroManos={handleActualizarNumeroManos}
              onGuardarNuevoNombre={handleGuardarNuevoNombre}
              tamanoTabla={tamanoTabla}
            />
          </div>
        )}

        {pestanaActiva === 'servicios' && (
          <div>
            <ServiciosYCostes
              sesion={sesion}
              onActualizarCazadores={handleActualizarCazadores}
              tamanoTabla={tamanoTabla}
              totalTapete={
                sesion.conteoFisicoTapete > 0
                  ? sesion.conteoFisicoTapete
                  : conciliacion.totalContabilizado
              }
            />
          </div>
        )}

        {pestanaActiva === 'liquidacion' && (
          <div>
            <LiquidacionView
              sesion={sesion}
              conciliacion={conciliacion}
              onActualizarNumeroSecretarios={handleActualizarNumeroSecretarios}
              onActualizarTarifaSecretario={handleActualizarTarifaSecretario}
              onActualizarBotePropinas={handleActualizarBotePropinas}
              onActualizarComida={handleActualizarComida}
            />
          </div>
        )}
      </main>

      {/* Modal de Configuración y Tarifas */}
      <ModalAjustes
        abierto={modalAjustesAbierto}
        onCerrar={() => setModalAjustesAbierto(false)}
        ajustes={sesion.ajustes}
        onGuardarAjustes={handleGuardarAjustes}
        catalogoCazadores={catalogoCazadores}
        onEliminarNombreCatalogo={handleEliminarNombreCatalogo}
        onReiniciarJornada={handleReiniciarJornada}
        tamanoTabla={tamanoTabla}
        onCambiarTamanoTabla={handleCambiarTamanoTabla}
      />

      <BarraInferior
        pestanaActiva={pestanaActiva}
        onCambiarPestana={setPestanaActiva}
        onAbrirAjustes={() => setModalAjustesAbierto(true)}
      />
    </div>
  );
}
