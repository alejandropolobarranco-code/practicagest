function AdminHeader({ seccionActual }) {
    return (
      <header className="border-b border-gray-200 bg-white px-6 py-5 shadow-sm sm:px-8">
        <h1 className="text-xl font-bold text-[#343238]">
          {seccionActual?.nombre || 'Panel de administración'}
        </h1>
  
        <p className="mt-1 text-sm text-gray-500">
          {seccionActual?.descripcion || 'Gestión municipal de prácticas'}
        </p>
      </header>
    )
  }
  
  export default AdminHeader