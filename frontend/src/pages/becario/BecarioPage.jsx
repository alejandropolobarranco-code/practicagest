
function BecarioPage({ usuario, onCerrarSesion, cargando, mensajeError, mensajeExito }) {
    return (
      <main className="min-h-screen bg-[#F5F3F3] px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#343238]">
                Panel del becario
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Bienvenido, {usuario?.username}.
              </p>
            </div>
  
            <button
              type="button"
              onClick={onCerrarSesion}
              disabled={cargando}
              className="rounded-lg bg-[#34465A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29394A] disabled:opacity-60"
            >
              {cargando ? 'Cerrando sesión...' : 'Cerrar sesión'}
            </button>
          </header>
  
          {mensajeExito && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {mensajeExito}
            </p>
          )}
  
          {mensajeError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {mensajeError}
            </p>
          )}
  
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#343238]">
              Mis prácticas
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Aquí podrás consultar tus tareas y asignaciones.
            </p>
          </section>
        </div>
      </main>
    )
  }
  
  export default BecarioPage
  