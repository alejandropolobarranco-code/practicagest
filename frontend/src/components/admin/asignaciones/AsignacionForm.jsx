
import { useEffect, useState } from 'react'

const datosIniciales = {
    id_becario: '',
    id_tarea: '',
    fecha_asignacion: new Date().toISOString().slice(0, 10),
    fecha_inicio: '',
    fecha_fin: '',
    estado: 'asignada',
    observaciones: '',
}

function AsignacionForm({
    initialData = null,
    becarios = [],
    tareas = [],
    onGuardar,
    onCancelar,
    guardando = false,
    error = '',
}) {
    const [datos, setDatos] = useState(datosIniciales)
    const [incluirSinUsuario, setIncluirSinUsuario] = useState(false)

    useEffect(() => {
        if (initialData) {
            setDatos({
                ...datosIniciales,
                ...initialData,
                id_becario: String(initialData.id_becario ?? ''),
                id_tarea: String(initialData.id_tarea ?? ''),
                fecha_inicio: initialData.fecha_inicio || '',
                fecha_fin: initialData.fecha_fin || '',
                observaciones: initialData.observaciones || '',
            })
        } else {
            setDatos({
                ...datosIniciales,
                fecha_asignacion: new Date().toISOString().slice(0, 10),
            })
        }
    }, [initialData])

    function actualizarCampo(e) {
        const { name, value } = e.target

        setDatos((actuales) => ({
            ...actuales,
            [name]: value,
        }))
    }

    function gestionarEnvio(e) {
        e.preventDefault()

        onGuardar({
            ...datos,
            id_becario: Number(datos.id_becario),
            id_tarea: Number(datos.id_tarea),
            observaciones: datos.observaciones.trim(),
        })
    }

    const inputClase =
        'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20'

    const labelClase =
        'mb-1.5 block text-sm font-medium text-gray-600'

    const fechasInvalidas =
        datos.fecha_inicio &&
        datos.fecha_fin &&
        datos.fecha_fin < datos.fecha_inicio

    const becariosDisponibles = becarios.filter((becario) => {
        const esBecarioSeleccionado =
            initialData &&
            Number(becario.id_becario) === Number(initialData.id_becario)
    
        const tieneCuentaActiva =
            becario.tiene_usuario === true &&
            becario.usuario_activo === true
    
        return incluirSinUsuario || tieneCuentaActiva || esBecarioSeleccionado
    })

    return (
        <form onSubmit={gestionarEnvio} className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-[#34465A]">
                    Datos de la asignación
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Selecciona el becario, la tarea y las fechas correspondientes.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClase}>
                        Becario *
                    </label>

                    <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                        <input
                            type="checkbox"
                            checked={incluirSinUsuario}
                            onChange={(e) => setIncluirSinUsuario(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-[#B45662] focus:ring-[#B45662]"
                        />
                        Incluir becarios sin usuario o con cuenta deshabilitada
                    </label>

                    <select
                        name="id_becario"
                        value={datos.id_becario}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="">Selecciona un becario</option>
                        {becariosDisponibles.map((becario) => (
                            <option
                                key={becario.id_becario}
                                value={becario.id_becario}
                            >
                                {becario.nombre} {becario.apellidos}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className={labelClase}>
                        Tarea *
                    </label>
                    <br />
                    <select
                        name="id_tarea"
                        value={datos.id_tarea}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="">Selecciona una tarea</option>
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

                <div>
                    <label className={labelClase}>
                        Fecha de asignación *
                    </label>
                    <input
                        type="date"
                        name="fecha_asignacion"
                        value={datos.fecha_asignacion}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Estado *
                    </label>
                    <select
                        name="estado"
                        value={datos.estado}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="asignada">Asignada</option>
                        <option value="en_progreso">En progreso</option>
                        <option value="completada">Completada</option>
                        <option value="cancelada">Cancelada</option>
                    </select>
                </div>

                <div>
                    <label className={labelClase}>
                        Fecha de inicio
                    </label>
                    <input
                        type="date"
                        name="fecha_inicio"
                        value={datos.fecha_inicio}
                        onChange={actualizarCampo}
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Fecha de fin
                    </label>
                    <input
                        type="date"
                        name="fecha_fin"
                        value={datos.fecha_fin}
                        onChange={actualizarCampo}
                        min={datos.fecha_inicio || undefined}
                        className={inputClase}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className={labelClase}>
                        Observaciones
                    </label>
                    <textarea
                        name="observaciones"
                        value={datos.observaciones}
                        onChange={actualizarCampo}
                        rows={4}
                        maxLength={2000}
                        className={inputClase}
                        placeholder="Añade observaciones sobre esta asignación..."
                    />
                </div>
            </div>

            {fechasInvalidas && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    La fecha de fin no puede ser anterior a la fecha de inicio.
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                    type="button"
                    onClick={onCancelar}
                    disabled={guardando}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    disabled={guardando || fechasInvalidas}
                    className="rounded-lg bg-[#B45662] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#9F4652] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {guardando
                        ? 'Guardando...'
                        : initialData
                            ? 'Guardar cambios'
                            : 'Crear asignación'}
                </button>
            </div>
        </form>
    )
}

export default AsignacionForm
