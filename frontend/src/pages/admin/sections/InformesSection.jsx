import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'

function InformesSection() {
    const [becarios, setBecarios] = useState([])
    const [tareas, setTareas] = useState([])
    const [asignaciones, setAsignaciones] = useState([])

    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setCargando(true)
                setError('')

                const [
                    becariosData,
                    tareasData,
                    asignacionesData,
                ] = await Promise.all([
                    api.listarBecarios(),
                    api.listarTareas(),
                    api.listarAsignaciones(),
                ])

                setBecarios(becariosData)
                setTareas(tareasData)
                setAsignaciones(asignacionesData)
            } catch (error) {
                setError(
                    error.message ||
                    'No se han podido cargar los datos de los informes.'
                )
            } finally {
                setCargando(false)
            }
        }

        cargarDatos()
    }, [])

    const estadisticasBecarios = useMemo(() => {
        return {
            total: becarios.length,
            activos: becarios.filter(
                (becario) => becario.estado === 'activo'
            ).length,
            pendientes: becarios.filter(
                (becario) => becario.estado === 'pendiente'
            ).length,
            finalizados: becarios.filter(
                (becario) => becario.estado === 'finalizado'
            ).length,
            suspendidos: becarios.filter(
                (becario) => becario.estado === 'suspendido'
            ).length,
            bajas: becarios.filter(
                (becario) => becario.estado === 'baja'
            ).length,
        }
    }, [becarios])

    const estadisticasAsignaciones = useMemo(() => {
        return {
            total: asignaciones.length,
            asignadas: asignaciones.filter(
                (asignacion) => asignacion.estado === 'asignada'
            ).length,
            enProgreso: asignaciones.filter(
                (asignacion) => asignacion.estado === 'en_progreso'
            ).length,
            completadas: asignaciones.filter(
                (asignacion) => asignacion.estado === 'completada'
            ).length,
            canceladas: asignaciones.filter(
                (asignacion) => asignacion.estado === 'cancelada'
            ).length,
        }
    }, [asignaciones])

    const estadisticasTareas = useMemo(() => {
        return {
            total: tareas.length,
            alta: tareas.filter(
                (tarea) => tarea.prioridad === 'alta'
            ).length,
            media: tareas.filter(
                (tarea) => tarea.prioridad === 'media'
            ).length,
            baja: tareas.filter(
                (tarea) => tarea.prioridad === 'baja'
            ).length,
        }
    }, [tareas])

    const estadisticasCuentas = useMemo(() => {
        const conUsuario = becarios.filter(
            (becario) => becario.tiene_usuario === true
        ).length

        const cuentasActivas = becarios.filter(
            (becario) =>
                becario.tiene_usuario === true &&
                becario.usuario_activo === true
        ).length

        const cuentasDeshabilitadas = becarios.filter(
            (becario) =>
                becario.tiene_usuario === true &&
                becario.usuario_activo === false
        ).length

        const sinUsuario = becarios.filter(
            (becario) => becario.tiene_usuario !== true
        ).length

        return {
            conUsuario,
            cuentasActivas,
            cuentasDeshabilitadas,
            sinUsuario,
        }
    }, [becarios])

    const porcentaje = (cantidad, total) => {
        if (!total) {
            return 0
        }

        return Math.round((cantidad / total) * 100)
    }

    const barra = (cantidad, total) => {
        return (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                    className="h-full rounded-full bg-[#B45662]"
                    style={{
                        width: `${porcentaje(cantidad, total)}%`,
                    }}
                />
            </div>
        )
    }

    if (cargando) {
        return (
            <section>
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-[#343238]">
                        Informes y estadísticas
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Consulta los datos y estadísticas de la gestión de becarios.
                    </p>
                </div>

                <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-[#B45662]" />
                        Cargando informes...
                    </div>
                </div>
            </section>
        )
    }

    if (error) {
        return (
            <section>
                <div className="mb-6">
                    <h2 className="text-xl font-bold text-[#343238]">
                        Informes y estadísticas
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Consulta los datos y estadísticas de la gestión de becarios.
                    </p>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            </section>
        )
    }

    return (
        <section>
            <div className="mb-6">
                <h2 className="text-xl font-bold text-[#343238]">
                    Informes y estadísticas
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Consulta los datos y estadísticas de la gestión de becarios.
                </p>
            </div>

            {/* Resumen general */}
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">
                        Becarios
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#343238]">
                        {estadisticasBecarios.total}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        {estadisticasBecarios.activos} activos
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">
                        Tareas
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#343238]">
                        {estadisticasTareas.total}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        {estadisticasTareas.alta} de prioridad alta
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">
                        Asignaciones
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#343238]">
                        {estadisticasAsignaciones.total}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        {estadisticasAsignaciones.enProgreso} en progreso
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-gray-500">
                        Cuentas activas
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#343238]">
                        {estadisticasCuentas.cuentasActivas}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        De {estadisticasBecarios.total} becarios
                    </p>
                </div>
            </div>

            {/* Becarios */}
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h3 className="text-base font-semibold text-[#343238]">
                        Estado de los becarios
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Distribución actual de los becarios según su estado.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Activos</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasBecarios.activos}
                            </span>
                        </div>
                        {barra(
                            estadisticasBecarios.activos,
                            estadisticasBecarios.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Pendientes</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasBecarios.pendientes}
                            </span>
                        </div>
                        {barra(
                            estadisticasBecarios.pendientes,
                            estadisticasBecarios.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Finalizados</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasBecarios.finalizados}
                            </span>
                        </div>
                        {barra(
                            estadisticasBecarios.finalizados,
                            estadisticasBecarios.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Suspendidos</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasBecarios.suspendidos}
                            </span>
                        </div>
                        {barra(
                            estadisticasBecarios.suspendidos,
                            estadisticasBecarios.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Bajas</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasBecarios.bajas}
                            </span>
                        </div>
                        {barra(
                            estadisticasBecarios.bajas,
                            estadisticasBecarios.total
                        )}
                    </div>
                </div>
            </div>

            {/* Asignaciones */}
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h3 className="text-base font-semibold text-[#343238]">
                        Estado de las asignaciones
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Distribución actual de las asignaciones registradas.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Asignadas</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasAsignaciones.asignadas}
                            </span>
                        </div>
                        {barra(
                            estadisticasAsignaciones.asignadas,
                            estadisticasAsignaciones.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">En progreso</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasAsignaciones.enProgreso}
                            </span>
                        </div>
                        {barra(
                            estadisticasAsignaciones.enProgreso,
                            estadisticasAsignaciones.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Completadas</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasAsignaciones.completadas}
                            </span>
                        </div>
                        {barra(
                            estadisticasAsignaciones.completadas,
                            estadisticasAsignaciones.total
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Canceladas</span>
                            <span className="font-semibold text-[#343238]">
                                {estadisticasAsignaciones.canceladas}
                            </span>
                        </div>
                        {barra(
                            estadisticasAsignaciones.canceladas,
                            estadisticasAsignaciones.total
                        )}
                    </div>
                </div>
            </div>

            {/* Tareas y cuentas */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h3 className="text-base font-semibold text-[#343238]">
                            Prioridad de las tareas
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Distribución de las tareas según su prioridad.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Alta</span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasTareas.alta}
                                </span>
                            </div>
                            {barra(
                                estadisticasTareas.alta,
                                estadisticasTareas.total
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Media</span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasTareas.media}
                                </span>
                            </div>
                            {barra(
                                estadisticasTareas.media,
                                estadisticasTareas.total
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Baja</span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasTareas.baja}
                                </span>
                            </div>
                            {barra(
                                estadisticasTareas.baja,
                                estadisticasTareas.total
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h3 className="text-base font-semibold text-[#343238]">
                            Acceso de los becarios
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Estado de las cuentas asociadas a los becarios.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">
                                    Cuentas activas
                                </span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasCuentas.cuentasActivas}
                                </span>
                            </div>
                            {barra(
                                estadisticasCuentas.cuentasActivas,
                                estadisticasBecarios.total
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">
                                    Cuentas deshabilitadas
                                </span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasCuentas.cuentasDeshabilitadas}
                                </span>
                            </div>
                            {barra(
                                estadisticasCuentas.cuentasDeshabilitadas,
                                estadisticasBecarios.total
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">
                                    Sin usuario
                                </span>
                                <span className="font-semibold text-[#343238]">
                                    {estadisticasCuentas.sinUsuario}
                                </span>
                            </div>
                            {barra(
                                estadisticasCuentas.sinUsuario,
                                estadisticasBecarios.total
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default InformesSection