
function Paginacion({
    paginaActual,
    totalPaginas,
    totalResultados,
    resultadosPorPagina,
    onCambiarPagina,
}) {
    if (totalResultados === 0) {
        return null
    }

    const desde = (paginaActual - 1) * resultadosPorPagina + 1
    const hasta = Math.min(
        paginaActual * resultadosPorPagina,
        totalResultados
    )

    function obtenerPaginas() {
        if (totalPaginas <= 5) {
            return Array.from(
                { length: totalPaginas },
                (_, indice) => indice + 1
            )
        }

        const paginasCercanas = [
            ...new Set([
                1,
                totalPaginas,
                paginaActual - 1,
                paginaActual,
                paginaActual + 1,
            ]),
        ]
            .filter((pagina) => pagina >= 1 && pagina <= totalPaginas)
            .sort((a, b) => a - b)

        const resultado = []
        let paginaAnterior = 0

        paginasCercanas.forEach((pagina) => {
            if (pagina - paginaAnterior === 2) {
                resultado.push(paginaAnterior + 1)
            } else if (pagina - paginaAnterior > 2) {
                resultado.push(`...-${pagina}`)
            }

            resultado.push(pagina)
            paginaAnterior = pagina
        })

        return resultado
    }

    const paginas = obtenerPaginas()

    const estiloBoton =
        'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition'

    return (
        <div className="flex flex-col gap-4 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
                Mostrando{' '}
                <span className="font-semibold text-[#343238]">
                    {desde}-{hasta}
                </span>{' '}
                de{' '}
                <span className="font-semibold text-[#343238]">
                    {totalResultados}
                </span>{' '}
                resultados
            </p>

            {totalPaginas > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <button
                        type="button"
                        onClick={() => onCambiarPagina(paginaActual - 1)}
                        disabled={paginaActual === 1}
                        className={`${estiloBoton} border-gray-200 bg-white text-gray-600 hover:border-[#B45662] hover:text-[#B45662] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-600`}
                    >
                        Anterior
                    </button>

                    <div className="flex items-center gap-1">
                        {paginas.map((pagina) => {
                            if (typeof pagina === 'string') {
                                return (
                                    <span
                                        key={pagina}
                                        className="px-1 text-sm text-gray-400"
                                    >
                                        ...
                                    </span>
                                )
                            }

                            const activa = pagina === paginaActual

                            return (
                                <button
                                    key={pagina}
                                    type="button"
                                    onClick={() => onCambiarPagina(pagina)}
                                    aria-label={`Ir a la página ${pagina}`}
                                    aria-current={activa ? 'page' : undefined}
                                    className={`${estiloBoton} ${
                                        activa
                                            ? 'border-[#B45662] bg-[#B45662] text-white shadow-sm'
                                            : 'border-transparent bg-white text-gray-600 hover:border-gray-200 hover:bg-gray-50 hover:text-[#B45662]'
                                    }`}
                                >
                                    {pagina}
                                </button>
                            )
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => onCambiarPagina(paginaActual + 1)}
                        disabled={paginaActual === totalPaginas}
                        className={`${estiloBoton} border-gray-200 bg-white text-gray-600 hover:border-[#B45662] hover:text-[#B45662] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-600`}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    )
}

export default Paginacion
