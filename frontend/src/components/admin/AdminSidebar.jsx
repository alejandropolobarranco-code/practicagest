const secciones = [
    { id: 'inicio', nombre: 'Inicio', descripcion: 'Resumen general' },
    { id: 'becarios', nombre: 'Becarios', descripcion: 'Gestión de becarios' },
    { id: 'tareas', nombre: 'Tareas', descripcion: 'Catálogo de tareas' },
    { id: 'asignaciones', nombre: 'Asignaciones', descripcion: 'Tareas asignadas' },
    { id: 'calendario', nombre: 'Calendario', descripcion: 'Planificación' },
    { id: 'informes', nombre: 'Informes', descripcion: 'Datos y estadísticas' },
    { id: 'usuarios', nombre: 'Usuarios', descripcion: 'Cuentas y permisos' },
  ]
  
  function AdminSidebar({
    usuario,
    onCerrarSesion,
    cargando,
    seccionActiva,
    onCambiarSeccion,
  }) {
    return (
      <aside className="w-full shrink-0 bg-[#34465A] text-white md:sticky md:top-0 md:h-screen md:w-64">
        <div className="flex h-full flex-col">
  
          {/* Logo */}
          <div className="flex items-center justify-center border-b border-white/10 px-6 py-6">
            <img
              src="/images/logo-ayuntamiento.svg"
              alt="Logo del Ayuntamiento"
              className="h-auto w-36 object-contain"
            />
          </div>
  
          {/* Navegación */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-white/50">
              Administración
            </p>
  
            {secciones.map((seccion) => {
              const activa = seccionActiva === seccion.id
  
              return (
                <button
                  key={seccion.id}
                  type="button"
                  onClick={() => onCambiarSeccion(seccion.id)}
                  aria-current={activa ? 'page' : undefined}
                  className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                    activa
                      ? 'bg-[#B45662] font-semibold text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {seccion.nombre}
                </button>
              )
            })}
          </nav>
  
          {/* Usuario conectado */}
          <div className="border-t border-white/10 p-4">
            <p className="text-xs text-white/50">
              Sesión iniciada como
            </p>
  
            <p className="mt-1 truncate text-sm font-semibold">
              {usuario?.username}
            </p>
  
            <button
              type="button"
              onClick={onCerrarSesion}
              disabled={cargando}
              className="mt-4 w-full rounded-lg border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              {cargando ? 'Cerrando sesión...' : 'Cerrar sesión'}
            </button>
          </div>
        </div>
      </aside>
    )
  }
  
  export default AdminSidebar