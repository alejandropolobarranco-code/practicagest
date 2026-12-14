
function BecarioHeader({
    usuario,
    onCerrarSesion,
    cargando,
    seccionActiva,
    onCambiarSeccion,
}) {
    const secciones = [
        { id: 'inicio', nombre: 'Inicio' },
        { id: 'tareas', nombre: 'Mis tareas' },
        { id: 'calendario', nombre: 'Calendario' },
        { id: 'perfil', nombre: 'Mi perfil' },
    ]

    return (
        <header className="sticky top-0 z-40 shadow-sm">
            {/* Identidad y usuario */}
            <div className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
                    <img
                        src="/images/logo-ayuntamiento.svg"
                        alt="Ayuntamiento de Albolote"
                        className="h-14 w-auto max-w-[140px] object-contain sm:h-16"
                    />

                    <div className="flex items-center gap-3 sm:gap-5">
                        <div className="hidden text-right sm:block">
                            <p className="text-xs text-gray-500">
                                Sesión iniciada como
                            </p>
                            <p className="text-sm font-semibold text-[#343238]">
                                {usuario?.username}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onCerrarSesion}
                            disabled={cargando}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#34465A] transition hover:bg-gray-50 disabled:opacity-60 sm:px-4"
                        >
                            {cargando ? 'Cerrando...' : 'Cerrar sesión'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Menú de navegación */}
            <div className="bg-[#34465A]">
                <nav
                    aria-label="Navegación del becario"
                    className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8"
                >
                    {secciones.map(seccion => {
                        const activa = seccionActiva === seccion.id

                        return (
                            <button
                                key={seccion.id}
                                type="button"
                                onClick={() => onCambiarSeccion(seccion.id)}
                                aria-current={activa ? 'page' : undefined}
                                className={`shrink-0 rounded-t-lg px-4 py-3 text-sm transition ${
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
            </div>
        </header>
    )
}

export default BecarioHeader
