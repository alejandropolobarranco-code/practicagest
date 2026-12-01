
import { useState } from 'react'

function UsuarioForm({ onCancelar, onGuardar }) {
    const [formulario, setFormulario] = useState({
        username: '',
        correo_electronico: '',
        password: '',
        password_confirmacion: '',
    })

    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    function actualizarCampo(e) {
        const { name, value } = e.target

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }))

        setError('')
    }

    function validarFormulario() {
        if (
            !formulario.username.trim() ||
            !formulario.correo_electronico.trim() ||
            !formulario.password ||
            !formulario.password_confirmacion
        ) {
            return 'Todos los campos son obligatorios.'
        }

        const patronPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

        if (!patronPassword.test(formulario.password)) {
            return 'La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.'
        }

        if (formulario.password !== formulario.password_confirmacion) {
            return 'Las contraseñas no coinciden.'
        }

        return ''
    }

    async function gestionarEnvio(e) {
        e.preventDefault()
    
        if (enviando) return
    
        const mensajeError = validarFormulario()
    
        if (mensajeError) {
            setError(mensajeError)
            return
        }
    
        try {
            setEnviando(true)
            setError('')
    
            await onGuardar({
                username: formulario.username.trim(),
                correo_electronico: formulario.correo_electronico.trim(),
                password: formulario.password,
            })
        } catch (error) {
            setError(error.message || 'No se pudo crear el administrador.')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h3 className="text-lg font-bold text-[#343238]">
                    Nuevo administrador
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Crea una nueva cuenta de administrador para acceder a la aplicación.
                </p>
            </div>

            <form onSubmit={gestionarEnvio}>
                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                            Nombre de usuario
                        </label>

                        <input
                            type="text"
                            name="username"
                            value={formulario.username}
                            onChange={actualizarCampo}
                            placeholder="Ej. admin2"
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                            Correo electrónico
                        </label>

                        <input
                            type="email"
                            name="correo_electronico"
                            value={formulario.correo_electronico}
                            onChange={actualizarCampo}
                            placeholder="Ej. admin@ayuntamiento.es"
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                            Contraseña inicial
                        </label>

                        <input
                            type="password"
                            name="password"
                            value={formulario.password}
                            onChange={actualizarCampo}
                            placeholder="Introduce una contraseña"
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                            Confirmar contraseña
                        </label>

                        <input
                            type="password"
                            name="password_confirmacion"
                            value={formulario.password_confirmacion}
                            onChange={actualizarCampo}
                            placeholder="Repite la contraseña"
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />
                    </div>
                </div>

                <div className="mt-6 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                    El administrador tendrá que cambiar esta contraseña en su primer acceso.
                </div>

                {error && (
                    <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        disabled={enviando}
                        type="button"
                        onClick={onCancelar}
                        className="rounded-lg bg-[#34465A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#29394A]"
                    >
                        Cancelar
                    </button>

                    <button
                        disabled={enviando}
                        type="submit"
                        className="rounded-lg bg-[#B45662] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9F4652]"
                    >
                        {enviando ? 'Creando...' : 'Crear administrador'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default UsuarioForm
