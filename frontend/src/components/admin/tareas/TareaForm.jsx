
import { useEffect, useState } from 'react'

const datosIniciales = {
    nombre: '',
    descripcion: '',
    prioridad: 'media',
    categoria: '',
}

function TareaForm({
    initialData = null,
    onGuardar,
    onCancelar,
    guardando = false,
    error = '',
}) {
    const [datos, setDatos] = useState(datosIniciales)

    useEffect(() => {
        if (initialData) {
            setDatos({
                ...datosIniciales,
                ...initialData,
                descripcion: initialData.descripcion || '',
                categoria: initialData.categoria || '',
            })
        } else {
            setDatos(datosIniciales)
        }
    }, [initialData])

    function actualizarCampo(e) {
        const { name, value } = e.target

        setDatos((datosActuales) => ({
            ...datosActuales,
            [name]: value,
        }))
    }

    function gestionarEnvio(e) {
        e.preventDefault()

        onGuardar({
            ...datos,
            nombre: datos.nombre.trim(),
            descripcion: datos.descripcion.trim(),
            categoria: datos.categoria.trim(),
            prioridad: datos.prioridad.toLowerCase(),
        })
    }

    const inputClase =
        'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20'

    const labelClase =
        'mb-1.5 block text-sm font-medium text-gray-600'

    return (
        <form onSubmit={gestionarEnvio} className="space-y-6">

            <div>
                <h3 className="text-lg font-semibold text-[#34465A]">
                    Datos de la tarea
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Introduce la información de la tarea que estará disponible
                    para los becarios.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="sm:col-span-2">
                    <label className={labelClase}>
                        Nombre de la tarea *
                    </label>

                    <input
                        type="text"
                        name="nombre"
                        value={datos.nombre}
                        onChange={actualizarCampo}
                        maxLength={150}
                        required
                        className={inputClase}
                        placeholder="Nombre de la tarea"
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Categoría *
                    </label>

                    <select
                        name="categoria"
                        value={datos.categoria}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="">Selecciona una categoría</option>
                        <option value="Redes">Redes</option>
                        <option value="Sistemas">Sistemas</option>
                        <option value="Bases de datos">Bases de datos</option>
                        <option value="Desarrollo web">Desarrollo web</option>
                        <option value="Soporte técnico">Soporte técnico</option>
                        <option value="Comunicaciones">Comunicaciones</option>
                        <option value="Hardware">Hardware</option>
                    </select>
                </div>

                <div>
                    <label className={labelClase}>
                        Prioridad *
                    </label>

                    <select
                        name="prioridad"
                        value={datos.prioridad}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="alta">Alta</option>
                        <option value="media">Media</option>
                        <option value="baja">Baja</option>
                    </select>
                </div>

                <div className="sm:col-span-2">
                    <label className={labelClase}>
                        Descripción
                    </label>

                    <textarea
                        name="descripcion"
                        value={datos.descripcion}
                        onChange={actualizarCampo}
                        rows={5}
                        className={inputClase}
                        placeholder="Describe las actividades y objetivos de esta tarea..."
                    />
                </div>

            </div>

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
                    disabled={guardando}
                    className="rounded-lg bg-[#B45662] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#9F4652] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {guardando
                        ? 'Guardando...'
                        : initialData
                            ? 'Guardar cambios'
                            : 'Crear tarea'}
                </button>

            </div>

        </form>
    )
}

export default TareaForm
