
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'

function DashboardSection({ usuario, onCambiarSeccion }) {
    const [becarios, setBecarios] = useState([])
    const [tareas, setTareas] = useState([])
    const [asignaciones, setAsignaciones] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function cargarDatos() {
            try {
                setCargando(true)
                setError('')

                const [
                    datosBecarios,
                    datosTareas,
                    datosAsignaciones,
                    datosUsuarios,
                ] = await Promise.all([
                    api.listarBecarios(),
                    api.listarTareas(),
                    api.listarAsignaciones(),
                    api.listarUsuarios(),
                ])

                setBecarios(Array.isArray(datosBecarios) ? datosBecarios : [])
                setTareas(Array.isArray(datosTareas) ? datosTareas : [])
                setAsignaciones(
                    Array.isArray(datosAsignaciones) ? datosAsignaciones : []
                )
                setUsuarios(
                    Array.isArray(datosUsuarios?.usuarios)
                        ? datosUsuarios.usuarios
                        : Array.isArray(datosUsuarios)
                            ? datosUsuarios
                            : []
                )
            } catch (err) {
                setError(
                    err.message || 'No se pudo cargar la información del inicio.'
                )
            } finally {
                setCargando(false)
            }
        }

        cargarDatos()
    }, [])

    function fechaLocal(fecha) {
        if (!fecha) return null

        const [anio, mes, dia] = String(fecha).slice(0, 10).split('-').map(Number)

        if (!anio || !mes || !dia) return null

        return new Date(anio, mes - 1, dia)
    }

    function fechaTexto(fecha) {
        const fechaDate = fechaLocal(fecha)

        return fechaDate
            ? fechaDate.toLocaleDateString('es-ES')
            : 'Fecha no disponible'
    }

    function obtenerDiasRestantes(fecha) {
        const hoy = new Date()
        hoy.setHours(0, 0, 0, 0)

        const destino = fechaLocal(fecha)
        if (!destino) return null

        const diferencia = destino.getTime() - hoy.getTime()

        return Math.round(diferencia / (1000 * 60 * 60 * 24))
    }

    const indicadores = useMemo(() => [
        {
            titulo: 'Becarios activos',
            valor: becarios.filter((item) => item.estado === 'activo').length,
            color: 'bg-[#F9E8EB] text-[#B45662]',
            seccion: 'becarios',
            descripcion: 'Becarios actualmente en prácticas',
        },
        {
            titulo: 'Asignaciones en curso',
            valor: asignaciones.filter(
                (item) => item.estado === 'en_progreso'
            ).length,
            color: 'bg-[#E8EDF2] text-[#34465A]',
            seccion: 'asignaciones',
            descripcion: 'Trabajos actualmente en desarrollo',
        },
        {
            titulo: 'Tareas registradas',
            valor: tareas.length,
            color: 'bg-[#F0EAF2] text-[#6C4A70]',
            seccion: 'tareas',
            descripcion: 'Tareas disponibles en el sistema',
        },
        {
            titulo: 'Usuarios activos',
            valor: usuarios.filter((item) => item.activo === true).length,
            color: 'bg-[#EAF1EC] text-[#477653]',
            seccion: 'usuarios',
            descripcion: 'Cuentas habilitadas',
        },
    ], [becarios, asignaciones, tareas, usuarios])

    const elementosAtencion = useMemo(() => {
        const resultado = []

        becarios
            .filter((item) => item.estado === 'activo')
            .forEach((becario) => {
                const nombre = `${becario.nombre} ${becario.apellidos}`.trim()

                if (becario.tiene_usuario !== true) {
                    resultado.push({
                        id: `sin-cuenta-${becario.id_becario}`,
                        titulo: 'Becario sin cuenta de acceso',
                        descripcion: nombre,
                        seccion: 'becarios',
                    })
                } else if (becario.usuario_activo !== true) {
                    resultado.push({
                        id: `cuenta-inactiva-${becario.id_becario}`,
                        titulo: 'Cuenta de becario deshabilitada',
                        descripcion: nombre,
                        seccion: 'becarios',
                    })
                }
            })

        asignaciones
            .filter(
                (item) =>
                    ['asignada', 'en_progreso'].includes(item.estado) &&
                    (!item.fecha_inicio || !item.fecha_fin)
            )
            .forEach((asignacion) => {
                resultado.push({
                    id: `fechas-${asignacion.id_asignacion}`,
                    titulo: 'Asignación con fechas incompletas',
                    descripcion: `Asignación de ${asignacion.id_asignacion}`,
                    seccion: 'asignaciones',
                })
            })

        return resultado
    }, [becarios, asignaciones])

    const proximosAcontecimientos = useMemo(() => {
        const hoy = new Date()
        hoy.setHours(0, 0, 0, 0)

        const limite = new Date(hoy)
        limite.setDate(limite.getDate() + 30)

        const resultado = []

        function agregarAcontecimiento(item) {
            const fecha = fechaLocal(item.fecha)

            if (!fecha || fecha < hoy || fecha > limite) return

            const dias = obtenerDiasRestantes(item.fecha)

            resultado.push({
                ...item,
                dias,
                fechaTexto: fechaTexto(item.fecha),
            })
        }

        becarios.forEach((becario) => {
            const nombre = `${becario.nombre} ${becario.apellidos}`.trim()

            if (['pendiente', 'activo'].includes(becario.estado)) {
                agregarAcontecimiento({
                    id: `inicio-becario-${becario.id_becario}`,
                    titulo: 'Inicio de prácticas',
                    nombre,
                    fecha: becario.fecha_inicio,
                    seccion: 'becarios',
                    tipo: 'inicio',
                })
            }

            if (becario.estado === 'activo') {
                agregarAcontecimiento({
                    id: `fin-becario-${becario.id_becario}`,
                    titulo: 'Finalización de prácticas',
                    nombre,
                    fecha: becario.fecha_fin,
                    seccion: 'becarios',
                    tipo: 'fin',
                })
            }
        })

        asignaciones
            .filter((item) =>
                ['asignada', 'en_progreso'].includes(item.estado)
            )
            .forEach((asignacion) => {
                const becario = becarios.find(
                    (item) =>
                        Number(item.id_becario) === Number(asignacion.id_becario)
                )

                const nombre = becario
                    ? `${becario.nombre} ${becario.apellidos}`.trim()
                    : 'Becario no encontrado'

                agregarAcontecimiento({
                    id: `inicio-asignacion-${asignacion.id_asignacion}`,
                    titulo: 'Inicio de asignación',
                    nombre,
                    fecha: asignacion.fecha_inicio,
                    seccion: 'asignaciones',
                    tipo: 'inicio',
                })

                agregarAcontecimiento({
                    id: `fin-asignacion-${asignacion.id_asignacion}`,
                    titulo: 'Fecha límite de asignación',
                    nombre,
                    fecha: asignacion.fecha_fin,
                    seccion: 'asignaciones',
                    tipo: 'fin',
                })
            })

        return resultado
            .sort((a, b) => a.dias - b.dias)
            .slice(0, 5)
    }, [becarios, asignaciones])

    function textoDias(dias) {
        if (dias === 0) return 'Hoy'
        if (dias === 1) return 'Mañana'
        return `En ${dias} días`
    }

    function colorUrgencia(dias) {
        if (dias <= 2) return 'text-[#B45662]'
        if (dias <= 7) return 'text-[#A36B27]'
        return 'text-gray-500'
    }

    return (
        <section>
            <div className="mb-5">
                <h2 className="text-xl font-bold text-[#343238]">
                    Bienvenido, {usuario?.username || 'Administrador'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Resumen general de la gestión y próximos acontecimientos.
                </p>
            </div>

            {cargando ? (
                <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
                    Cargando información...
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            ) : (
                <>
                    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
                        {indicadores.map((indicador) => (
                            <button
                                key={indicador.titulo}
                                type="button"
                                onClick={() =>
                                    onCambiarSeccion?.(indicador.seccion)
                                }
                                className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-[#B45662]/40 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-medium text-gray-600">
                                        {indicador.titulo}
                                    </span>
                                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${indicador.color}`}>
                                        {indicador.valor}
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-gray-400">
                                    {indicador.descripcion}
                                </p>
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-[#343238]">
                                        Requiere atención
                                    </h3>
                                    <p className="mt-0.5 text-xs text-gray-400">
                                        Elementos que conviene revisar
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#F9E8EB] px-2.5 py-1 text-xs font-semibold text-[#B45662]">
                                    {elementosAtencion.length}
                                </span>
                            </div>

                            {elementosAtencion.length === 0 ? (
                                <div className="flex items-center gap-3 px-4 py-5">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF1EC] text-[#477653]">
                                        ✓
                                    </span>
                                    <p className="text-sm text-gray-600">
                                        No hay elementos pendientes de revisión.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {elementosAtencion.slice(0, 4).map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() =>
                                                onCambiarSeccion?.(item.seccion)
                                            }
                                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#F9F8F8]"
                                        >
                                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#B45662]" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-medium text-[#343238]">
                                                    {item.titulo}
                                                </span>
                                                <span className="mt-0.5 block truncate text-xs text-gray-500">
                                                    {item.descripcion}
                                                </span>
                                            </span>
                                            <span className="text-xs font-medium text-[#34465A]">
                                                Ver →
                                            </span>
                                        </button>
                                    ))}
                                    {elementosAtencion.length > 4 && (
                                        <p className="px-4 py-2 text-xs text-gray-400">
                                            Y {elementosAtencion.length - 4} elementos más por revisar.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-4 py-3">
                                <h3 className="text-sm font-semibold text-[#343238]">
                                    Próximamente
                                </h3>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Fechas importantes de los próximos 30 días
                                </p>
                            </div>

                            {proximosAcontecimientos.length === 0 ? (
                                <p className="px-4 py-5 text-sm text-gray-500">
                                    No hay acontecimientos próximos.
                                </p>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {proximosAcontecimientos.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() =>
                                                onCambiarSeccion?.(item.seccion)
                                            }
                                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#F9F8F8]"
                                        >
                                            <span className={`w-16 shrink-0 text-xs font-semibold ${colorUrgencia(item.dias)}`}>
                                                {textoDias(item.dias)}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-[#343238]">
                                                    {item.titulo}
                                                </span>
                                                <span className="mt-0.5 block truncate text-xs text-gray-500">
                                                    {item.nombre}
                                                </span>
                                            </span>
                                            <span className="hidden shrink-0 text-xs text-gray-400 sm:block">
                                                {item.fechaTexto}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#477653]" />
                            <span className="text-sm font-medium text-[#343238]">
                                Aplicación en funcionamiento normal
                            </span>
                        </div>
                        <span className="text-xs text-gray-400">
                            Modo mantenimiento: próximamente
                        </span>
                    </div>
                </>
            )}
        </section>
    )
}

export default DashboardSection
