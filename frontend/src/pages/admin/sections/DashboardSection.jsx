function DashboardSection({ usuario }) {
    return (
      <section>
        <h2 className="text-xl font-bold text-[#343238]">
          Bienvenido al panel de administración
        </h2>
  
        <p className="mt-2 text-sm text-gray-500">
          Desde aquí podrás gestionar las prácticas, los becarios,
          las tareas y las cuentas de usuario del Ayuntamiento.
        </p>
  
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Usuario
            </p>
  
            <p className="mt-2 text-lg font-semibold text-[#34465A]">
              {usuario?.username || 'Administrador'}
            </p>
          </div>
  
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Becarios
            </p>
  
            <p className="mt-2 text-2xl font-bold text-[#B45662]">
              —
            </p>
          </div>
  
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Tareas
            </p>
  
            <p className="mt-2 text-2xl font-bold text-[#B45662]">
              —
            </p>
          </div>
  
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Asignaciones
            </p>
  
            <p className="mt-2 text-2xl font-bold text-[#B45662]">
              —
            </p>
          </div>
        </div>
      </section>
    )
  }
  
  export default DashboardSection