import AdminSidebar from '../components/admin/AdminSidebar.jsx'
import AdminHeader from '../components/admin/AdminHeader.jsx'

const secciones = [
  { id: 'inicio', nombre: 'Inicio', descripcion: 'Resumen general' },
  { id: 'becarios', nombre: 'Becarios', descripcion: 'Gestión de becarios' },
  { id: 'tareas', nombre: 'Tareas', descripcion: 'Catálogo de tareas' },
  { id: 'asignaciones', nombre: 'Asignaciones', descripcion: 'Tareas asignadas' },
  { id: 'calendario', nombre: 'Calendario', descripcion: 'Planificación' },
  { id: 'informes', nombre: 'Informes', descripcion: 'Datos y estadísticas' },
  { id: 'usuarios', nombre: 'Usuarios', descripcion: 'Cuentas y permisos' },
]

function AdminLayout({
  usuario,
  onCerrarSesion,
  cargando,
  seccionActiva,
  onCambiarSeccion,
  children,
}) {
  const seccionActual = secciones.find(
    (seccion) => seccion.id === seccionActiva
  )

  return (
    <div className="min-h-screen bg-[#F5F3F3] md:flex">
      <AdminSidebar
        usuario={usuario}
        onCerrarSesion={onCerrarSesion}
        cargando={cargando}
        seccionActiva={seccionActiva}
        onCambiarSeccion={onCambiarSeccion}
      />

      <div className="min-w-0 flex-1">
        <AdminHeader seccionActual={seccionActual} />

        <main className="p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout