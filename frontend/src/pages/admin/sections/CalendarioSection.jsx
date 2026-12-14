
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'
import AsignacionForm from '../../../components/admin/asignaciones/AsignacionForm'

const nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril',
    'Mayo', 'Junio', 'Julio', 'Agosto',
    'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

const diasSemana = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

const estados = {
    asignada: {
        nombre: 'Asignada',
        clase: 'bg-[#E8EDF2] text-[#34465A] border-[#CAD4DF]',
        punto: 'bg-[#34465A]',
    },
    en_progreso: {
        nombre: 'En progreso',
        clase: 'bg-[#FFF2DF] text-[#99621C] border-[#F0D5A9]',
        punto: 'bg-[#D69A42]',
    },
    completada: {
        nombre: 'Completada',
        clase: 'bg-[#E5F3EA] text-[#39734E] border-[#C5E3CF]',
        punto: 'bg-[#5B9B70]',
    },
    cancelada: {
        nombre: 'Cancelada',
        clase: 'bg-[#F9E9EA] text-[#A34B55] border-[#EBC9CD]',
        punto: 'bg-[#B45662]',
    },
}

function obtenerFechaTexto(fecha) {
    if (!fecha) return ''

    const [anio, mes, dia] = fecha.split('-').map(Number)

    if (!anio || !mes || !dia) return ''

    return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

function obtenerFechaLocal(fecha) {
    if (!fecha) return null

    const [anio, mes, dia] = fecha.split('-').map(Number)

    if (!anio || !mes || !dia) return null

    return new Date(anio, mes - 1, dia)
}

function formatearFecha(fecha) {
    const fechaLocal = obtenerFechaLocal(fecha)

    if (!fechaLocal) return 'Sin fecha'

    return fechaLocal.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

function obtenerPeriodo(asignacion) {
    const inicio =
        asignacion.fecha_inicio ||
        asignacion.fecha_fin ||
        asignacion.fecha_asignacion

    const fin =
        asignacion.fecha_fin ||
        asignacion.fecha_inicio ||
        asignacion.fecha_asignacion

    return {
        inicio: obtenerFechaTexto(inicio),
        fin: obtenerFechaTexto(fin),
    }
}

function CalendarioSection() {
    const [asignaciones, setAsignaciones] = useState([])
    const [becarios, setBecarios] = useState([])
    const [tareas, setTareas] = useState([])

    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [errorFormulario, setErrorFormulario] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')
    const [guardando, setGuardando] = useState(false)

    const [fechaActual, setFechaActual] = useState(() => {
        const hoy = new Date()
        return new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    })

    const [diaSeleccionado, setDiaSeleccionado] = useState(() => {
        const hoy = new Date()
        return obtenerFechaTexto(
            `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`
        )
    })

    const [asignacionSeleccionada, setAsignacionSeleccionada] = useState(null)
    const [mostrarFormulario, setMostrarFormulario] = useState(false)

    const hoy = new Date()
    const fechaHoy = obtenerFechaTexto(
        `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`
    )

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
            setError(
                err.message || 'No se pudieron cargar las asignaciones.'
            )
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

        return becario
            ? `${becario.nombre} ${becario.apellidos}`.trim()
            : 'Becario no encontrado'
    }

    function obtenerNombreTarea(idTarea) {
        const tarea = tareas.find(
            (item) => Number(item.id_tarea) === Number(idTarea)
        )

        return tarea ? tarea.nombre : 'Tarea no encontrada'
    }

    function cambiarMes(direccion) {
        setFechaActual((actual) => (
            new Date(
                actual.getFullYear(),
                actual.getMonth() + direccion,
                1
            )
        ))

        setAsignacionSeleccionada(null)
        setMostrarFormulario(false)
    }

    function irAHoy() {
        const ahora = new Date()

        setFechaActual(
            new Date(ahora.getFullYear(), ahora.getMonth(), 1)
        )

        setDiaSeleccionado(fechaHoy)
        setAsignacionSeleccionada(null)
        setMostrarFormulario(false)
    }

    function seleccionarAsignacion(asignacion) {
        setAsignacionSeleccionada(asignacion)
        setMostrarFormulario(false)
        setErrorFormulario('')
        setMensajeExito('')
    }

    function editarAsignacion() {
        setErrorFormulario('')
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    function cancelarEdicion() {
        if (guardando) return

        setMostrarFormulario(false)
        setErrorFormulario('')
    }

    async function guardarAsignacion(datos) {
        if (!asignacionSeleccionada) return

        try {
            setGuardando(true)
            setErrorFormulario('')
            setMensajeExito('')

            await api.actualizarAsignacion(
                asignacionSeleccionada.id_asignacion,
                datos
            )

            setMostrarFormulario(false)
            setMensajeExito('Asignación actualizada correctamente.')

            await cargarDatos()

            setAsignacionSeleccionada((actual) => (
                actual
                    ? { ...actual, ...datos }
                    : null
            ))
        } catch (err) {
            setErrorFormulario(
                err.message || 'No se pudo actualizar la asignación.'
            )
        } finally {
            setGuardando(false)
        }
    }

    const diasCalendario = useMemo(() => {
        const primerDia = new Date(
            fechaActual.getFullYear(),
            fechaActual.getMonth(),
            1
        )

        const ultimoDia = new Date(
            fechaActual.getFullYear(),
            fechaActual.getMonth() + 1,
            0
        )

        const desplazamiento = (primerDia.getDay() + 6) % 7
        const totalDias = ultimoDia.getDate()
        const totalCeldas =
            Math.ceil((desplazamiento + totalDias) / 7) * 7

        return Array.from({ length: totalCeldas }, (_, indice) => {
            const fecha = new Date(
                fechaActual.getFullYear(),
                fechaActual.getMonth(),
                indice - desplazamiento + 1
            )

            const fechaTexto = [
                fecha.getFullYear(),
                String(fecha.getMonth() + 1).padStart(2, '0'),
                String(fecha.getDate()).padStart(2, '0'),
            ].join('-')

            return {
                fecha,
                dia: fecha.getDate(),
                fechaTexto,
                mesActual:
                    fecha.getMonth() === fechaActual.getMonth(),
            }
        })
    }, [fechaActual])

    const asignacionesDelDia = useMemo(() => {
        return asignaciones.filter((asignacion) => {
            const periodo = obtenerPeriodo(asignacion)

            return (
                periodo.inicio &&
                periodo.fin &&
                diaSeleccionado >= periodo.inicio &&
                diaSeleccionado <= periodo.fin
            )
        })
    }, [asignaciones, diaSeleccionado])

    function obtenerAsignacionesDelDia(fecha) {
        return asignaciones.filter((asignacion) => {
            const periodo = obtenerPeriodo(asignacion)

            return (
                periodo.inicio &&
                periodo.fin &&
                fecha >= periodo.inicio &&
                fecha <= periodo.fin
            )
        })
    }

    const proximasAsignaciones = useMemo(() => {
        return asignaciones
            .filter((asignacion) => {
                if (
                    !['asignada', 'en_progreso'].includes(asignacion.estado)
                ) {
                    return false
                }

                const periodo = obtenerPeriodo(asignacion)

                return periodo.fin && periodo.fin >= fechaHoy
            })
            .sort((a, b) => {
                const fechaA = obtenerPeriodo(a).inicio
                const fechaB = obtenerPeriodo(b).inicio

                return fechaA.localeCompare(fechaB)
            })
            .slice(0, 6)
    }, [asignaciones, fechaHoy])

    const fechaSeleccionadaTexto = obtenerFechaLocal(diaSeleccionado)

    return (
        <section>
            <div className="mb-6">
                <h2 className="text-xl font-bold text-[#343238]">
                    Calendario de asignaciones
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Consulta la planificación y el periodo de trabajo de los becarios.
                </p>
            </div>

            {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                    <button
                        type="button"
                        onClick={cargarDatos}
                        className="ml-2 font-semibold underline"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {mensajeExito && (
                <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    {mensajeExito}
                </div>
            )}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
                    <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-[#34465A]">
                                {nombresMeses[fechaActual.getMonth()]}{' '}
                                {fechaActual.getFullYear()}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Planificación mensual
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={irAHoy}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-[#B45662] hover:text-[#B45662]"
                            >
                                Hoy
                            </button>

                            <button
                                type="button"
                                onClick={() => cambiarMes(-1)}
                                aria-label="Mes anterior"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="m15 18-6-6 6-6" />
                                </svg>
                            </button>

                            <button
                                type="button"
                                onClick={() => cambiarMes(1)}
                                aria-label="Mes siguiente"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="p-3 sm:p-5">
                        <div className="mb-2 grid grid-cols-7">
                            {diasSemana.map((dia) => (
                                <div
                                    key={dia}
                                    className="py-3 text-center text-xs font-semibold uppercase text-gray-400"
                                >
                                    {dia}
                                </div>
                            ))}
                        </div>

                        {cargando ? (
                            <div className="flex min-h-[350px] items-center justify-center">
                                <p className="text-sm text-gray-500">
                                    Cargando calendario...
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-7 border-l border-t border-gray-100">
                                {diasCalendario.map((dia) => {
                                    const esHoy = dia.fechaTexto === fechaHoy
                                    const seleccionado =
                                        dia.fechaTexto === diaSeleccionado

                                    const eventos = obtenerAsignacionesDelDia(
                                        dia.fechaTexto
                                    )

                                    return (
                                        <div
                                            key={dia.fechaTexto}
                                            className={`min-h-[105px] overflow-hidden border-b border-r border-gray-100 p-1 sm:min-h-[125px] sm:p-2 ${
                                                !dia.mesActual
                                                    ? 'bg-gray-50'
                                                    : 'bg-white'
                                            } ${
                                                seleccionado
                                                    ? 'bg-[#F9EFF0]'
                                                    : ''
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setDiaSeleccionado(dia.fechaTexto)
                                                    setAsignacionSeleccionada(null)
                                                    setMostrarFormulario(false)
                                                }}
                                                className={`mb-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                                                    esHoy
                                                        ? 'bg-[#B45662] text-white'
                                                        : seleccionado
                                                            ? 'bg-[#F1DADD] text-[#B45662]'
                                                            : dia.mesActual
                                                                ? 'text-[#343238] hover:bg-gray-100'
                                                                : 'text-gray-300'
                                                }`}
                                            >
                                                {dia.dia}
                                            </button>

                                            <div className="space-y-1">
                                                {eventos.slice(0, 2).map((evento) => {
                                                    const estado =
                                                        estados[evento.estado] ||
                                                        estados.asignada

                                                    return (
                                                        <button
                                                            key={evento.id_asignacion}
                                                            type="button"
                                                            title={`${obtenerNombreBecario(evento.id_becario)} - ${obtenerNombreTarea(evento.id_tarea)}`}
                                                            onClick={() => {
                                                                setDiaSeleccionado(dia.fechaTexto)
                                                                seleccionarAsignacion(evento)
                                                            }}
                                                            className={`block w-full truncate rounded border px-1 py-1 text-left text-[10px] font-medium sm:text-xs ${estado.clase}`}
                                                        >
                                                            {obtenerNombreTarea(evento.id_tarea)}
                                                        </button>
                                                    )
                                                })}

                                                {eventos.length > 2 && (
                                                    <p className="px-1 text-[10px] text-gray-500">
                                                        +{eventos.length - 2} más
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-4 border-t border-gray-100 px-5 py-4">
                        {Object.entries(estados).map(([clave, estado]) => (
                            <div
                                key={clave}
                                className="flex items-center gap-2 text-xs text-gray-500"
                            >
                                <span className={`h-2.5 w-2.5 rounded-full ${estado.punto}`} />
                                {estado.nombre}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col gap-5">
                    {mostrarFormulario && asignacionSeleccionada ? (
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                            <AsignacionForm
                                initialData={asignacionSeleccionada}
                                becarios={becarios}
                                tareas={tareas}
                                onGuardar={guardarAsignacion}
                                onCancelar={cancelarEdicion}
                                guardando={guardando}
                                error={errorFormulario}
                            />
                        </div>
                    ) : (
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div>
                                <h3 className="font-semibold text-[#34465A]">
                                    Detalle del día
                                </h3>

                                <p className="mt-2 text-sm capitalize text-gray-500">
                                    {fechaSeleccionadaTexto?.toLocaleDateString('es-ES', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>

                            <div className="mt-5 space-y-3">
                                {cargando ? (
                                    <p className="text-sm text-gray-500">
                                        Cargando asignaciones...
                                    </p>
                                ) : asignacionesDelDia.length === 0 ? (
                                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                                        <p className="text-sm text-gray-500">
                                            No hay asignaciones para este día.
                                        </p>
                                    </div>
                                ) : (
                                    asignacionesDelDia.map((asignacion) => {
                                        const estado =
                                            estados[asignacion.estado] ||
                                            estados.asignada

                                        return (
                                            <button
                                                key={asignacion.id_asignacion}
                                                type="button"
                                                onClick={() => seleccionarAsignacion(asignacion)}
                                                className="w-full rounded-lg border border-gray-200 p-3 text-left transition hover:border-[#B45662] hover:bg-[#FCF8F8]"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-sm font-semibold text-[#34465A]">
                                                        {obtenerNombreTarea(asignacion.id_tarea)}
                                                    </p>

                                                    <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${estado.clase}`}>
                                                        {estado.nombre}
                                                    </span>
                                                </div>

                                                <p className="mt-2 text-sm text-gray-600">
                                                    {obtenerNombreBecario(asignacion.id_becario)}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    {formatearFecha(obtenerPeriodo(asignacion).inicio)}
                                                    {' — '}
                                                    {formatearFecha(obtenerPeriodo(asignacion).fin)}
                                                </p>
                                            </button>
                                        )
                                    })
                                )}
                            </div>

                            {asignacionSeleccionada && (
                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <h4 className="font-semibold text-[#34465A]">
                                        Asignación seleccionada
                                    </h4>

                                    <p className="mt-2 text-sm font-medium text-gray-700">
                                        {obtenerNombreTarea(asignacionSeleccionada.id_tarea)}
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {obtenerNombreBecario(asignacionSeleccionada.id_becario)}
                                    </p>

                                    <div className="mt-3 space-y-1 text-xs text-gray-500">
                                        <p>
                                            Fecha de asignación: {formatearFecha(asignacionSeleccionada.fecha_asignacion)}
                                        </p>
                                        <p>
                                            Inicio: {formatearFecha(asignacionSeleccionada.fecha_inicio)}
                                        </p>
                                        <p>
                                            Fin: {formatearFecha(asignacionSeleccionada.fecha_fin)}
                                        </p>
                                    </div>

                                    {asignacionSeleccionada.observaciones && (
                                        <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                                            {asignacionSeleccionada.observaciones}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={editarAsignacion}
                                        className="mt-4 w-full rounded-lg bg-[#34465A] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#29394A]"
                                    >
                                        Editar asignación
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h3 className="font-semibold text-[#34465A]">
                            Próximas asignaciones
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Pendientes y en curso
                        </p>

                        <div className="mt-4 space-y-3">
                            {cargando ? (
                                <p className="text-sm text-gray-500">
                                    Cargando...
                                </p>
                            ) : proximasAsignaciones.length === 0 ? (
                                <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500">
                                    No hay próximas asignaciones.
                                </p>
                            ) : (
                                proximasAsignaciones.map((asignacion) => {
                                    const estado =
                                        estados[asignacion.estado] ||
                                        estados.asignada

                                    return (
                                        <button
                                            key={asignacion.id_asignacion}
                                            type="button"
                                            onClick={() => {
                                                const periodo = obtenerPeriodo(asignacion)

                                                setAsignacionSeleccionada(asignacion)
                                                setMostrarFormulario(false)

                                                if (periodo.inicio) {
                                                    setDiaSeleccionado(periodo.inicio)

                                                    const fecha = obtenerFechaLocal(periodo.inicio)

                                                    if (fecha) {
                                                        setFechaActual(
                                                            new Date(
                                                                fecha.getFullYear(),
                                                                fecha.getMonth(),
                                                                1
                                                            )
                                                        )
                                                    }
                                                }
                                            }}
                                            className="w-full rounded-lg border border-gray-100 p-3 text-left transition hover:border-[#B45662] hover:bg-[#FCF8F8]"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-sm font-semibold text-[#34465A]">
                                                    {obtenerNombreTarea(asignacion.id_tarea)}
                                                </p>

                                                <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${estado.clase}`}>
                                                    {estado.nombre}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {obtenerNombreBecario(asignacion.id_becario)}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-400">
                                                {formatearFecha(obtenerPeriodo(asignacion).inicio)}
                                            </p>
                                        </button>
                                    )
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CalendarioSection
