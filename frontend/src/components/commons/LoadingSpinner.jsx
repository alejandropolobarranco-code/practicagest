function LoadingSpinner({ texto = 'Cargando...' }) {
    return (
      <div className="flex items-center justify-center gap-3 py-6">
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-[#B45662]/30 border-t-[#B45662]"
          aria-hidden="true"
        />
  
        <span className="text-sm text-gray-500">
          {texto}
        </span>
      </div>
    )
  }
  
  export default LoadingSpinner