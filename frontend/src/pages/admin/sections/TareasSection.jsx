
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'
import TareaForm from '../../../components/admin/tareas/TareaForm'
import Paginacion from '../../../components/admin/Paginacion'

function TareasSection() {
    const [tareas, setTareas] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [busqueda, setBusqueda] = useState('')
    const [filtroPrioridad, setFiltroPrioridad] = useState('todas')
    const [filtroCategoria, setFiltroCategoria] = useState('todas')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [tareaSeleccionada, setTareaSeleccionada] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [errorFormulario, setErrorFormulario] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')
    const [paginaActual, setPaginaActual] = useState(1)
    const resultadosPorPagina = 10

    async function cargarTareas() {
        try {
            setCargando(true)
            setError('')

            const respuesta = await api.listarTareas()
            setTareas(Array.isArray(respuesta) ? respuesta : [])
        } catch (err) {
            setError(err.message || 'No se pudieron cargar las tareas.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarTareas()
    }, [])

    function abrirFormulario(tarea = null) {
        setTareaSeleccionada(tarea)
        setErrorFormulario('')
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    function cancelarFormulario() {
        if (guardando) return

        setMostrarFormulario(false)
        setTareaSeleccionada(null)
        setErrorFormulario('')
    }

    async function guardarTarea(datos) {
        try {
            setGuardando(true)
            setErrorFormulario('')
            setMensajeExito('')

            if (tareaSeleccionada) {
                await api.actualizarTarea(
                    tareaSeleccionada.id_tarea,
                    datos
                )
                setMensajeExito('Tarea actualizada correctamente.')
            } else {
                await api.crearTarea(datos)
                setMensajeExito('Tarea creada correctamente.')
            }

            setMostrarFormulario(false)
            setTareaSeleccionada(null)

            await cargarTareas()
        } catch (err) {
            setErrorFormulario(
                err.message || 'No se pudo guardar la tarea.'
            )
        } finally {
            setGuardando(false)
        }
    }

    const tareasFiltradas = useMemo(() => {
        const termino = busqueda.trim().toLowerCase()
    
        return tareas.filter((tarea) => {
            const coincideBusqueda =
                !termino ||
                (tarea.nombre || '').toLowerCase().includes(termino) ||
                (tarea.categoria || '').toLowerCase().includes(termino)
    
            const coincidePrioridad =
                filtroPrioridad === 'todas' ||
                tarea.prioridad === filtroPrioridad
    
            const coincideCategoria =
                filtroCategoria === 'todas' ||
                tarea.categoria === filtroCategoria
    
            return coincideBusqueda && coincidePrioridad && coincideCategoria
        })
    }, [tareas, busqueda, filtroPrioridad, filtroCategoria])

    const totalPaginas = Math.max(
        1,
        Math.ceil(tareasFiltradas.length / resultadosPorPagina)
    )
    
    const tareasPaginadas = useMemo(() => {
        const inicio = (paginaActual - 1) * resultadosPorPagina
    
        return tareasFiltradas.slice(
            inicio,
            inicio + resultadosPorPagina
        )
    }, [tareasFiltradas, paginaActual])
    
    useEffect(() => {
        setPaginaActual(1)
    }, [busqueda, filtroPrioridad, filtroCategoria])
    
    useEffect(() => {
        if (paginaActual > totalPaginas) {
            setPaginaActual(totalPaginas)
        }
    }, [paginaActual, totalPaginas])

    function clasePrioridad(prioridad) {
        switch (prioridad) {
            case 'alta':
                return 'bg-red-50 text-red-700'
            case 'media':
                return 'bg-amber-50 text-amber-700'
            case 'baja':
                return 'bg-green-50 text-green-700'
            default:
                return 'bg-gray-100 text-gray-600'
        }
    }

    return (
        <section>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-[#343238]">
                        Gestión de tareas
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Administra el catálogo de tareas disponibles para los becarios.
                    </p>
                </div>

                {!mostrarFormulario && (
                    <button
                        type="button"
                        onClick={() => abrirFormulario()}
                        className="rounded-lg bg-[#B45662] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#9F4652]"
                    >
                        + Nueva tarea
                    </button>
                )}
            </div>

            {mensajeExito && !mostrarFormulario && (
                <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    {mensajeExito}
                </div>
            )}

            {mostrarFormulario ? (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-[#343238]">
                            {tareaSeleccionada ? 'Editar tarea' : 'Nueva tarea'}
                        </h3>
                    </div>

                    <TareaForm
                        initialData={tareaSeleccionada}
                        onGuardar={guardarTarea}
                        onCancelar={cancelarFormulario}
                        guardando={guardando}
                        error={errorFormulario}
                    />
                </div>
            ) : (
                <>
                    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Total de tareas
                            </p>
                            <p className="mt-1 text-2xl font-bold text-[#34465A]">
                                {tareas.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Resultados
                            </p>
                            <p className="mt-1 text-2xl font-bold text-[#34465A]">
                                {tareasFiltradas.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Prioridad alta
                            </p>
                            <p className="mt-1 text-2xl font-bold text-red-600">
                                {tareas.filter((tarea) => tarea.prioridad === 'alta').length}
                            </p>
                        </div>
                    </div>

                    <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="search"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre o categoría..."
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />

                        <select
                            value={filtroCategoria}
                            onChange={(e) => setFiltroCategoria(e.target.value)}
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none focus:border-[#B45662] sm:w-56"
                        >
                            <option value="todas">Todas las categorías</option>
                            <option value="Redes">Redes</option>
                            <option value="Sistemas">Sistemas</option>
                            <option value="Bases de datos">Bases de datos</option>
                            <option value="Desarrollo web">Desarrollo web</option>
                            <option value="Soporte técnico">Soporte técnico</option>
                            <option value="Comunicaciones">Comunicaciones</option>
                            <option value="Hardware">Hardware</option>
                        </select>

                        <select
                            value={filtroPrioridad}
                            onChange={(e) => setFiltroPrioridad(e.target.value)}
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none focus:border-[#B45662] sm:w-52"
                        >
                            <option value="todas">Todas las prioridades</option>
                            <option value="alta">Prioridad alta</option>
                            <option value="media">Prioridad media</option>
                            <option value="baja">Prioridad baja</option>
                        </select>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        {cargando ? (
                            <div className="p-10 text-center text-sm text-gray-500">
                                Cargando tareas...
                            </div>
                        ) : tareasFiltradas.length === 0 ? (
                            <div className="p-10 text-center">
                                <p className="text-sm font-medium text-gray-600">
                                    {tareas.length === 0
                                        ? 'Todavía no hay tareas registradas.'
                                        : 'No se encontraron tareas con esos filtros.'}
                                </p>

                                {tareas.length === 0 && (
                                    <p className="mt-2 text-sm text-gray-400">
                                        Puedes crear la primera tarea con el botón Nueva tarea.
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>
                                            <th className="px-5 py-3 font-semibold">
                                                Tarea
                                            </th>
                                            <th className="px-5 py-3 font-semibold">
                                                Categoría
                                            </th>
                                            <th className="px-5 py-3 font-semibold">
                                                Prioridad
                                            </th>
                                            <th className="px-5 py-3 text-right font-semibold">
                                                Acción
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {tareasPaginadas.map((tarea) => (
                                            <tr
                                                key={tarea.id_tarea}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-[#343238]">
                                                        {tarea.nombre}
                                                    </p>

                                                    {tarea.descripcion && (
                                                        <p className="mt-1 max-w-md text-xs text-gray-500">
                                                            {tarea.descripcion}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {tarea.categoria || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${clasePrioridad(tarea.prioridad)}`}>
                                                        {tarea.prioridad}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirFormulario(tarea)}
                                                        className="font-medium text-[#B45662] transition hover:text-[#9F4652]"
                                                    >
                                                        Editar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                </div>
                        )}

                        {!cargando && tareasFiltradas.length > 0 && (
                            <Paginacion
                                paginaActual={paginaActual}
                                totalPaginas={totalPaginas}
                                totalResultados={tareasFiltradas.length}
                                resultadosPorPagina={resultadosPorPagina}
                                onCambiarPagina={setPaginaActual}
                            />
                        )}
                    </div>
                </>
            )}
        </section>
    )
}

export default TareasSection
