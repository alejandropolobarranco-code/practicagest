import { useState } from 'react'
import AdminLayout from '../../layouts/AdminLayout.jsx'
import DashboardSection from './sections/DashboardSection.jsx'
import BecariosSection from './sections/BecariosSection.jsx'
import TareasSection from './sections/TareasSection.jsx'
import AsignacionesSection from './sections/AsignacionesSection.jsx'
import CalendarioSection from './sections/CalendarioSection.jsx'
import InformesSection from './sections/InformesSection.jsx'
import UsuariosSection from './sections/UsuariosSection.jsx'

function AdminPage({
  usuario,
  onCerrarSesion,
  cargando,
  mensajeError,
  mensajeExito,
}) {
  const [seccionActiva, setSeccionActiva] = useState('inicio')

  function mostrarContenido() {
    switch (seccionActiva) {
      case 'inicio':
        return (
          <DashboardSection
              usuario={usuario}
              onCambiarSeccion={setSeccionActiva}
          />
      )

        case 'becarios':
          return <BecariosSection />
          
        case 'tareas':
          return <TareasSection />
          
        case 'asignaciones':
          return <AsignacionesSection />

        case 'calendario':
          return <CalendarioSection />
          
        case 'informes':
          return <InformesSection />
          
        case 'usuarios':
          return <UsuariosSection />

        return (
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#343238]">
              {seccionActiva.charAt(0).toUpperCase() + seccionActiva.slice(1)}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Estamos preparando esta sección.
            </p>
          </section>
        )

      default:
        return null
    }
  }

  return (
    <AdminLayout
      usuario={usuario}
      onCerrarSesion={onCerrarSesion}
      cargando={cargando}
      seccionActiva={seccionActiva}
      onCambiarSeccion={setSeccionActiva}
    >
      {mensajeExito && (
        <div className="mb-5">
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {mensajeExito}
          </p>
        </div>
      )}

      {mensajeError && (
        <div className="mb-5">
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {mensajeError}
          </p>
        </div>
      )}

      {mostrarContenido()}
    </AdminLayout>
  )
}

export default AdminPage