function Alert({ tipo = 'error', children }) {
    const estilos = {
      error: 'bg-red-50 text-red-700',
      exito: 'bg-green-50 text-green-700',
      aviso: 'bg-yellow-50 text-yellow-700',
      info: 'bg-blue-50 text-blue-700',
    }
  
    return (
      <div
        role={tipo === 'error' ? 'alert' : 'status'}
        className={`rounded-lg p-3 text-sm ${estilos[tipo] || estilos.info}`}
      >
        {children}
      </div>
    )
  }
  
  export default Alert