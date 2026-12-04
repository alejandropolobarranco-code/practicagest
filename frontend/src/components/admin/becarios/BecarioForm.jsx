
import { useEffect, useState } from 'react'

const datosIniciales = {
    nombre: '',
    apellidos: '',
    correo_electronico: '',
    telefono: '',
    especialidad_cursada: '',
    centro_educativo: '',
    expectativas: '',
    responsable: '',
    fecha_inicio: '',
    fecha_fin: '',
    estado: 'pendiente',
}

function BecarioForm({
    initialData = null,
    onGuardar,
    onCancelar,
    guardando = false,
    error = '',
}) {
    const [datos, setDatos] = useState(datosIniciales)
    const [errorFechas, setErrorFechas] = useState('')

    // Cargar los datos existentes cuando estamos editando.
    useEffect(() => {
        if (initialData) {
            setDatos({
                ...datosIniciales,
                ...initialData,
                fecha_inicio: initialData.fecha_inicio || '',
                fecha_fin: initialData.fecha_fin || '',
                correo_electronico: initialData.correo_electronico || '',
                telefono: initialData.telefono || '',
                especialidad_cursada: initialData.especialidad_cursada || '',
                centro_educativo: initialData.centro_educativo || '',
                expectativas: initialData.expectativas || '',
                responsable: initialData.responsable || '',
            })
        } else {
            setDatos(datosIniciales)
        }

        setErrorFechas('')
    }, [initialData])

    function actualizarCampo(e) {
        const { name, value } = e.target

        setDatos((datosActuales) => ({
            ...datosActuales,
            [name]: value,
        }))

        if (name === 'fecha_inicio' || name === 'fecha_fin') {
            setErrorFechas('')
        }
    }

    function gestionarEnvio(e) {
        e.preventDefault()
        setErrorFechas('')

        if (
            datos.fecha_inicio &&
            datos.fecha_fin &&
            datos.fecha_fin < datos.fecha_inicio
        ) {
            setErrorFechas(
                'La fecha de fin no puede ser anterior a la fecha de inicio.'
            )
            return
        }

        onGuardar(datos)
    }

    const inputClase =
        'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20'

    const labelClase =
        'mb-1.5 block text-sm font-medium text-gray-600'

    return (
        <form onSubmit={gestionarEnvio} className="space-y-6">

            <div>
                <h3 className="text-lg font-semibold text-[#34465A]">
                    Datos personales
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Información básica del becario.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClase}>
                        Nombre *
                    </label>
                    <input
                        type="text"
                        name="nombre"
                        value={datos.nombre}
                        onChange={actualizarCampo}
                        maxLength={100}
                        required
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Apellidos *
                    </label>
                    <input
                        type="text"
                        name="apellidos"
                        value={datos.apellidos}
                        onChange={actualizarCampo}
                        maxLength={150}
                        required
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Correo electrónico {!initialData && '*'}
                    </label>
                    <input
                        type="email"
                        name="correo_electronico"
                        value={datos.correo_electronico}
                        onChange={actualizarCampo}
                        maxLength={254}
                        required={!initialData}
                        className={inputClase}
                    />
                    {!initialData && (
                        <p className="mt-1 text-xs text-gray-500">
                            Se utilizará para crear la cuenta de acceso del becario.
                        </p>
                    )}
                </div>

                <div>
                    <label className={labelClase}>
                        Teléfono
                    </label>
                    <input
                        type="tel"
                        name="telefono"
                        value={datos.telefono}
                        onChange={actualizarCampo}
                        maxLength={30}
                        className={inputClase}
                    />
                </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
                <h3 className="text-lg font-semibold text-[#34465A]">
                    Información académica
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Centro educativo y formación.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClase}>
                        Especialidad cursada
                    </label>
                    <input
                        type="text"
                        name="especialidad_cursada"
                        value={datos.especialidad_cursada}
                        onChange={actualizarCampo}
                        maxLength={100}
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Centro educativo
                    </label>
                    <input
                        type="text"
                        name="centro_educativo"
                        value={datos.centro_educativo}
                        onChange={actualizarCampo}
                        maxLength={150}
                        className={inputClase}
                    />
                </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
                <h3 className="text-lg font-semibold text-[#34465A]">
                    Datos de las prácticas
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Periodo, responsable y situación actual.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                        min={datos.fecha_inicio || undefined}
                        onChange={actualizarCampo}
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Responsable
                    </label>
                    <input
                        type="text"
                        name="responsable"
                        value={datos.responsable}
                        onChange={actualizarCampo}
                        maxLength={150}
                        className={inputClase}
                    />
                </div>

                <div>
                    <label className={labelClase}>
                        Estado de las prácticas *
                    </label>
                    <select
                        name="estado"
                        value={datos.estado}
                        onChange={actualizarCampo}
                        required
                        className={inputClase}
                    >
                        <option value="pendiente">Pendiente</option>
                        <option value="activo">Activo</option>
                        <option value="suspendido">Suspendido</option>
                        <option value="finalizado">Finalizado</option>
                        <option value="baja">Baja</option>
                    </select>
                </div>
            </div>

            <div>
                <label className={labelClase}>
                    Expectativas
                </label>
                <textarea
                    name="expectativas"
                    value={datos.expectativas}
                    onChange={actualizarCampo}
                    rows={4}
                    className={inputClase}
                    placeholder="Expectativas y objetivos de las prácticas..."
                />
            </div>

            {(errorFechas || error) && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {errorFechas || error}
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
                    {guardando ? 'Guardando...' : 'Guardar becario'}
                </button>
            </div>
        </form>
    )
}

export default BecarioForm
