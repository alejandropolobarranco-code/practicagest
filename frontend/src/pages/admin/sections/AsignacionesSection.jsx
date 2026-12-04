
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'
import AsignacionForm from '../../../components/admin/asignaciones/AsignacionForm'
import Paginacion from '../../../components/admin/Paginacion'

function AsignacionesSection() {
    const [asignaciones, setAsignaciones] = useState([])
    const [becarios, setBecarios] = useState([])
    const [tareas, setTareas] = useState([])

    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    const [busqueda, setBusqueda] = useState('')
    const [filtroEstado, setFiltroEstado] = useState('todas')
    const [filtroBecario, setFiltroBecario] = useState('todos')
    const [filtroTarea, setFiltroTarea] = useState('todas')
    const [incluirSinUsuario, setIncluirSinUsuario] = useState(false)

    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [asignacionSeleccionada, setAsignacionSeleccionada] = useState(null)

    const [guardando, setGuardando] = useState(false)
    const [errorFormulario, setErrorFormulario] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')
    const [paginaActual, setPaginaActual] = useState(1)
    const resultadosPorPagina = 10

    async function cargarDatos() {
        try {
            setCargando(true)
            setError('')

            const [datosAsignaciones, datosBecarios, datosTareas] =
                await Promise.all([
                    api.listarAsignaciones(),
                    api.listarBecarios(),
                    api.listarTareas(),
                ])

            setAsignaciones(
                Array.isArray(datosAsignaciones) ? datosAsignaciones : []
            )

            setBecarios(
                Array.isArray(datosBecarios) ? datosBecarios : []
            )

            setTareas(
                Array.isArray(datosTareas) ? datosTareas : []
            )
        } catch (err) {
            setError(err.message || 'No se pudieron cargar los datos de las asignaciones.')
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarDatos()
    }, [])

    function obtenerNombreBecario(idBecario) {
        const becario = becarios.find(
            (item) => Number(item.id_becario) === Number(idBecario)
        )

        if (!becario) return 'Becario no encontrado'

        return `${becario.nombre} ${becario.apellidos}`.trim()
    }

    function obtenerNombreTarea(idTarea) {
        const tarea = tareas.find(
            (item) => Number(item.id_tarea) === Number(idTarea)
        )

        return tarea ? tarea.nombre : 'Tarea no encontrada'
    }

    function abrirFormulario(asignacion = null) {
        setAsignacionSeleccionada(asignacion)
        setErrorFormulario('')
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    function cancelarFormulario() {
        if (guardando) return

        setMostrarFormulario(false)
        setAsignacionSeleccionada(null)
        setErrorFormulario('')
    }

    async function guardarAsignacion(datos) {
        try {
            setGuardando(true)
            setErrorFormulario('')
            setMensajeExito('')

            if (asignacionSeleccionada) {
                await api.actualizarAsignacion(
                    asignacionSeleccionada.id_asignacion,
                    datos
                )

                setMensajeExito('Asignación actualizada correctamente.')
            } else {
                await api.crearAsignacion(datos)

                setMensajeExito('Asignación creada correctamente.')
            }

            setMostrarFormulario(false)
            setAsignacionSeleccionada(null)

            await cargarDatos()
        } catch (err) {
            setErrorFormulario(
                err.message || 'No se pudo guardar la asignación.'
            )
        } finally {
            setGuardando(false)
        }
    }

    const becariosDisponibles = useMemo(() => {
        if (incluirSinUsuario) {
            return becarios
        }
    
        return becarios.filter(
            (becario) =>
                becario.tiene_usuario === true &&
                becario.usuario_activo === true
        )
    }, [becarios, incluirSinUsuario])
    
    useEffect(() => {
        if (
            filtroBecario !== 'todos' &&
            !becariosDisponibles.some(
                (becario) =>
                    Number(becario.id_becario) === Number(filtroBecario)
            )
        ) {
            setFiltroBecario('todos')
        }
    }, [filtroBecario, becariosDisponibles])

    const asignacionesFiltradas = useMemo(() => {
        const termino = busqueda.trim().toLowerCase()

        return asignaciones.filter((asignacion) => {
            const nombreBecario = obtenerNombreBecario(
                asignacion.id_becario
            ).toLowerCase()

            const nombreTarea = obtenerNombreTarea(
                asignacion.id_tarea
            ).toLowerCase()

            const coincideBusqueda =
                !termino ||
                nombreBecario.includes(termino) ||
                nombreTarea.includes(termino) ||
                (asignacion.observaciones || '').toLowerCase().includes(termino)

            const coincideEstado =
                filtroEstado === 'todas' ||
                asignacion.estado === filtroEstado

            const coincideBecario =
                filtroBecario === 'todos' ||
                Number(asignacion.id_becario) === Number(filtroBecario)

            const coincideTarea =
            filtroTarea === 'todas' ||
            Number(asignacion.id_tarea) === Number(filtroTarea)
            
            const becarioAsignado = becarios.find(
                (item) =>
                    Number(item.id_becario) === Number(asignacion.id_becario)
            )
            
            const tieneUsuarioActivo =
                becarioAsignado?.tiene_usuario === true &&
                becarioAsignado?.usuario_activo === true
            
            const coincideCuenta =
                incluirSinUsuario || tieneUsuarioActivo
            
            return (
                coincideBusqueda &&
                coincideEstado &&
                coincideBecario &&
                coincideTarea &&
                coincideCuenta
            )
        })
    }, [
        asignaciones,
        becarios,
        tareas,
        busqueda,
        filtroEstado,
        filtroBecario,
        filtroTarea,
        incluirSinUsuario,
    ])

    const totalPaginas = Math.max(
        1,
        Math.ceil(asignacionesFiltradas.length / resultadosPorPagina)
    )

    const asignacionesPaginadas = useMemo(() => {
        const inicio = (paginaActual - 1) * resultadosPorPagina

        return asignacionesFiltradas.slice(
            inicio,
            inicio + resultadosPorPagina
        )
    }, [asignacionesFiltradas, paginaActual])

    useEffect(() => {
        setPaginaActual(1)
    }, [
        busqueda,
        filtroEstado,
        filtroBecario,
        filtroTarea,
        incluirSinUsuario,
    ])

    useEffect(() => {
        if (paginaActual > totalPaginas) {
            setPaginaActual(totalPaginas)
        }
    }, [paginaActual, totalPaginas])

    function formatearFecha(fecha) {
        if (!fecha) return '—'

        const [anio, mes, dia] = fecha.split('-')
        return `${dia}/${mes}/${anio}`
    }

    function formatearPeriodo(asignacion) {
        const inicio = formatearFecha(asignacion.fecha_inicio)
        const fin = formatearFecha(asignacion.fecha_fin)

        if (inicio === '—' && fin === '—') {
            return 'Sin definir'
        }

        return `${inicio} - ${fin}`
    }

    function obtenerColorEstado(estado) {
        const colores = {
            asignada: 'bg-blue-100 text-blue-700',
            en_progreso: 'bg-amber-100 text-amber-700',
            completada: 'bg-green-100 text-green-700',
            cancelada: 'bg-red-100 text-red-700',
        }

        return colores[estado] || 'bg-gray-100 text-gray-600'
    }

    function obtenerTextoEstado(estado) {
        const textos = {
            asignada: 'Asignada',
            en_progreso: 'En progreso',
            completada: 'Completada',
            cancelada: 'Cancelada',
        }

        return textos[estado] || estado
    }

    const asignacionesEnCurso = asignaciones.filter(
        (asignacion) => asignacion.estado === 'en_progreso'
    ).length

    return (
        <section>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-[#343238]">
                        Gestión de asignaciones
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Consulta y administra las tareas asignadas a los becarios.
                    </p>
                </div>

                {!mostrarFormulario && (
                    <button
                        type="button"
                        onClick={() => abrirFormulario()}
                        className="rounded-lg bg-[#B45662] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#9F4652]"
                    >
                        + Nueva asignación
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
                            {asignacionSeleccionada
                                ? 'Editar asignación'
                                : 'Nueva asignación'}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            {asignacionSeleccionada
                                ? 'Modifica los datos de esta asignación.'
                                : 'Selecciona el becario y la tarea que deseas asignar.'}
                        </p>
                    </div>

                    <AsignacionForm
                        key={
                            asignacionSeleccionada?.id_asignacion || 'nueva'
                        }
                        initialData={asignacionSeleccionada}
                        becarios={becarios}
                        tareas={tareas}
                        onGuardar={guardarAsignacion}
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
                                Total de asignaciones
                            </p>

                            <p className="mt-1 text-2xl font-bold text-[#34465A]">
                                {asignaciones.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Resultados actuales
                            </p>

                            <p className="mt-1 text-2xl font-bold text-[#B45662]">
                                {asignacionesFiltradas.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <p className="text-sm text-gray-500">
                                En progreso
                            </p>

                            <p className="mt-1 text-2xl font-bold text-amber-600">
                                {asignacionesEnCurso}
                            </p>
                        </div>
                    </div>

                    <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <input
                                type="search"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Buscar becario o tarea..."
                                className="min-w-0 rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                            />

                            <select
                                value={filtroEstado}
                                onChange={(e) => setFiltroEstado(e.target.value)}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-[#B45662]"
                            >
                                <option value="todas">Todos los estados</option>
                                <option value="asignada">Asignadas</option>
                                <option value="en_progreso">En progreso</option>
                                <option value="completada">Completadas</option>
                                <option value="cancelada">Canceladas</option>
                            </select>

                            <select
                                value={filtroBecario}
                                onChange={(e) => setFiltroBecario(e.target.value)}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-[#B45662]"
                            >
                                <option value="todos">Todos los becarios</option>

                                {becariosDisponibles.map((becario) => (
                                    <option
                                        key={becario.id_becario}
                                        value={becario.id_becario}
                                    >
                                        {becario.nombre} {becario.apellidos}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filtroTarea}
                                onChange={(e) => setFiltroTarea(e.target.value)}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-[#B45662]"
                            >
                                <option value="todas">Todas las tareas</option>

                                {tareas.map((tarea) => (
                                    <option
                                        key={tarea.id_tarea}
                                        value={tarea.id_tarea}
                                    >
                                        {tarea.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                            <input
                                type="checkbox"
                                checked={incluirSinUsuario}
                                onChange={(e) => setIncluirSinUsuario(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-[#B45662] focus:ring-[#B45662]"
                            />
                            Incluir asignaciones de becarios con cuenta deshabilitada
                        </label>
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
                                Cargando asignaciones...
                            </div>
                        ) : asignacionesFiltradas.length === 0 ? (
                            <div className="p-10 text-center">
                                <p className="text-sm font-medium text-gray-600">
                                    {asignaciones.length === 0
                                        ? 'Todavía no hay asignaciones registradas.'
                                        : 'No se encontraron asignaciones con esos filtros.'}
                                </p>

                                {asignaciones.length === 0 && (
                                    <p className="mt-2 text-sm text-gray-400">
                                        Puedes crear la primera asignación con el botón Nueva asignación.
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left text-sm">
                                    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>
                                            <th className="px-5 py-3 font-semibold">
                                                Becario
                                            </th>

                                            <th className="px-5 py-3 font-semibold">
                                                Tarea
                                            </th>

                                            <th className="px-5 py-3 font-semibold">
                                                Asignación
                                            </th>

                                            <th className="px-5 py-3 font-semibold">
                                                Periodo
                                            </th>

                                            <th className="px-5 py-3 font-semibold">
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {asignacionesPaginadas.map((asignacion) => (
                                            <tr
                                                key={asignacion.id_asignacion}
                                                onClick={() => abrirFormulario(asignacion)}
                                                className="cursor-pointer transition hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-[#343238]">
                                                        {obtenerNombreBecario(
                                                            asignacion.id_becario
                                                        )}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-[#343238]">
                                                        {obtenerNombreTarea(
                                                            asignacion.id_tarea
                                                        )}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {formatearFecha(
                                                        asignacion.fecha_asignacion
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {formatearPeriodo(asignacion)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${obtenerColorEstado(asignacion.estado)}`}
                                                    >
                                                        {obtenerTextoEstado(asignacion.estado)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                                )}

                                {!cargando && asignacionesFiltradas.length > 0 && (
                                    <Paginacion
                                        paginaActual={paginaActual}
                                        totalPaginas={totalPaginas}
                                        totalResultados={asignacionesFiltradas.length}
                                        resultadosPorPagina={resultadosPorPagina}
                                        onCambiarPagina={setPaginaActual}
                                    />
                                )}
                            </div>
        
                            <p className="mt-3 text-xs text-gray-400">
                        Selecciona una asignación de la tabla para consultar o editar sus datos.
                    </p>
                </>
            )}
        </section>
    )
}

export default AsignacionesSection
