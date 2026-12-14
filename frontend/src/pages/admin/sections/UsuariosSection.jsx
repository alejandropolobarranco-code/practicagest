
import { useEffect,useMemo, useState } from 'react'
import { api } from '../../../services/api'
import UsuarioForm from '../../../components/admin/usuarios/UsuarioForm'
import Paginacion from '../../../components/admin/Paginacion'

function UsuariosSection() {
    const [usuarios, setUsuarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [actualizandoId, setActualizandoId] = useState(null)
    const [errorAccion, setErrorAccion] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')
    const [usuarioPendiente, setUsuarioPendiente] = useState(null)
    const [busqueda, setBusqueda] = useState('')
    const [filtroTipo, setFiltroTipo] = useState('todos')
    const [filtroEstado, setFiltroEstado] = useState('todos')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [restableciendoId, setRestableciendoId] = useState(null)
    const [passwordTemporal, setPasswordTemporal] = useState('')
    const [usuarioPassword, setUsuarioPassword] = useState(null)
    const [paginaActual, setPaginaActual] = useState(1)
    const resultadosPorPagina = 10

    useEffect(() => {
        async function cargarUsuarios() {
            try {
                setCargando(true)
                setError('')

                const respuesta = await api.listarUsuarios()
                setUsuarios(respuesta.usuarios || [])
            } catch (error) {
                setError(error.message || 'No se pudieron cargar los usuarios.')
            } finally {
                setCargando(false)
            }
        }

        
        cargarUsuarios()
      }, [])

      async function aplicarCambioEstado(usuario, nuevoEstado) {
        try {
            setActualizandoId(usuario.id_usuario)
            setErrorAccion('')
            setMensajeExito('')
    
            await api.cambiarEstadoUsuario(usuario.id_usuario, nuevoEstado)
    
            setUsuarios((usuariosActuales) =>
                usuariosActuales.map((item) =>
                    item.id_usuario === usuario.id_usuario
                        ? { ...item, activo: nuevoEstado }
                        : item
                )
            )
        } catch (error) {
            setErrorAccion(error.message || 'No se pudo cambiar el estado del usuario.')
        } finally {
            setActualizandoId(null)
        }
    }
    
    function solicitarRestablecimiento(usuario) {
        setErrorAccion('')
        setMensajeExito('')
        setUsuarioPendiente({
            ...usuario,
            accion: 'restablecer'
        })
    }

    function cambiarEstado(usuario) {
        const nuevoEstado = !usuario.activo
    
        if (!nuevoEstado) {
            setUsuarioPendiente(usuario)
            return
        }
    
        aplicarCambioEstado(usuario, nuevoEstado)
    }
    
    async function confirmarDeshabilitacion() {
        if (!usuarioPendiente) return
    
        const usuario = usuarioPendiente
        setUsuarioPendiente(null)
    
        await aplicarCambioEstado(usuario, false)
    }

    async function confirmarRestablecimiento() {
        if (!usuarioPendiente) return
    
        const usuario = usuarioPendiente
        setUsuarioPendiente(null)
    
        try {
            setRestableciendoId(usuario.id_usuario)
            setErrorAccion('')
            setMensajeExito('')
    
            const respuesta = await api.restablecerPasswordUsuario(usuario.id_usuario)
    
            setPasswordTemporal(respuesta.password_temporal)
            setUsuarioPassword(usuario)
        } catch (error) {
            setErrorAccion(
                error.message || 'No se pudo restablecer la contraseña.'
            )
        } finally {
            setRestableciendoId(null)
        }
    }

    async function crearAdministrador(datos) {
        try {
            setErrorAccion('')
            setMensajeExito('')
    
            await api.crearUsuario(datos)
    
            setMostrarFormulario(false)
            setMensajeExito('El administrador se ha creado correctamente.')
    
            try {
                const respuesta = await api.listarUsuarios()
                setUsuarios(respuesta.usuarios || [])
            } catch {
                setErrorAccion(
                    'El administrador se ha creado, pero no se pudo actualizar el listado. Recarga la sección.'
                )
            }
        } catch (error) {
            throw error
        }
    }

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const termino = busqueda.toLowerCase().trim()
    
        const coincideBusqueda =
            usuario.username.toLowerCase().includes(termino) ||
            usuario.correo_electronico.toLowerCase().includes(termino)
    
        const coincideTipo =
            filtroTipo === 'todos' ||
            (filtroTipo === 'administradores' && usuario.es_admin) ||
            (filtroTipo === 'becarios' && !usuario.es_admin)
    
        const coincideEstado =
            filtroEstado === 'todos' ||
            (filtroEstado === 'habilitados' && usuario.activo) ||
            (filtroEstado === 'deshabilitados' && !usuario.activo)
    
        return coincideBusqueda && coincideTipo && coincideEstado
    })

    const totalPaginas = Math.max(
        1,
        Math.ceil(usuariosFiltrados.length / resultadosPorPagina)
    )
    
    const usuariosPaginados = useMemo(() => {
        const inicio = (paginaActual - 1) * resultadosPorPagina
    
        return usuariosFiltrados.slice(
            inicio,
            inicio + resultadosPorPagina
        )
    }, [usuariosFiltrados, paginaActual])
    
    useEffect(() => {
        setPaginaActual(1)
    }, [busqueda, filtroTipo, filtroEstado])
    
    useEffect(() => {
        if (paginaActual > totalPaginas) {
            setPaginaActual(totalPaginas)
        }
    }, [paginaActual, totalPaginas])

    return (
        <section>
            {mostrarFormulario ? (
                <UsuarioForm
                    onCancelar={() => setMostrarFormulario(false)}
                    onGuardar={crearAdministrador}
                />
            ) : (
                <>
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-[#343238]">
                        Gestión de usuarios
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Consulta las cuentas de acceso y su información.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setMostrarFormulario(true)}
                    className="rounded-lg bg-[#B45662] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9F4652]"
                >
                    + Nuevo administrador
                </button>
            </div>
            {usuarioPendiente && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div
                        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
                        role="alertdialog"
                        aria-modal="true"
                    >
                        <div className="mb-5">
                            <h3 className="text-lg font-bold text-[#343238]">
                                {usuarioPendiente.accion === 'restablecer'
                                    ? 'Restablecer contraseña'
                                    : 'Deshabilitar usuario'}
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                {usuarioPendiente.accion === 'restablecer'
                                    ? `¿Quieres generar una nueva contraseña temporal para ${usuarioPendiente.username}? La contraseña actual dejará de funcionar.`
                                    : `¿Estás seguro de que quieres deshabilitar la cuenta de ${usuarioPendiente.username}? Este usuario dejará de poder acceder a la aplicación.`}
                            </p>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setUsuarioPendiente(null)}
                                className="rounded-lg bg-[#34465A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#29394A]"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={usuarioPendiente.accion === 'restablecer'
                                    ? confirmarRestablecimiento
                                    : confirmarDeshabilitacion}
                                className="rounded-lg bg-[#B45662] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#9F4652]"
                            >
                                {usuarioPendiente.accion === 'restablecer'
                                    ? 'Restablecer'
                                    : 'Sí, deshabilitar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {usuarioPassword && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div
                        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-password"
                    >
                        <div className="mb-5">
                            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
                                ✓
                            </div>

                            <h3
                                id="titulo-password"
                                className="text-lg font-bold text-[#343238]"
                            >
                                Contraseña restablecida
                            </h3>

                            <p className="mt-2 text-sm text-gray-600">
                                Se ha generado una nueva contraseña temporal para
                                <span className="font-semibold text-[#343238]">
                                    {' '}{usuarioPassword.username}
                                </span>.
                            </p>
                        </div>

                        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <p className="mb-2 text-xs font-medium uppercase text-gray-500">
                                Contraseña temporal
                            </p>

                            <div className="flex items-center gap-2">
                                <code className="min-w-0 flex-1 break-all text-base font-semibold text-[#343238]">
                                    {passwordTemporal}
                                </code>

                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText(passwordTemporal)
                                    }}
                                    className="shrink-0 rounded-lg bg-[#34465A] px-3 py-2 text-xs font-medium text-white hover:bg-[#29394A]"
                                >
                                    Copiar
                                </button>
                            </div>
                        </div>

                        <p className="mb-5 text-sm leading-relaxed text-gray-600">
                            Comunica esta contraseña al usuario por un medio seguro.
                            Tendrá que cambiarla obligatoriamente cuando inicie sesión.
                        </p>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setUsuarioPassword(null)
                                    setPasswordTemporal('')
                                }}
                                className="rounded-lg bg-[#B45662] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#9F4652]"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {mensajeExito && (
                <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                    {mensajeExito}
                </div>
            )}

            {errorAccion && (
                <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorAccion}
                </div>
            )}

            <div className="mb-4 flex flex-col gap-3 md:flex-row">
                <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por usuario o correo electrónico..."
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                />

                <select
                    value={filtroTipo}
                    onChange={(e) => setFiltroTipo(e.target.value)}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                >
                    <option value="todos">Todos los usuarios</option>
                    <option value="administradores">Administradores</option>
                    <option value="becarios">Becarios</option>
                </select>
                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                >
                    <option value="todos">Todos los estados</option>
                    <option value="habilitados">Habilitados</option>
                    <option value="deshabilitados">Deshabilitados</option>
                </select>
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                {cargando ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                        Cargando usuarios...
                    </div>
                ) : error ? (
                    <div className="p-8 text-center text-sm text-red-600">
                        {error}
                    </div>
                ) : usuarios.length === 0 ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                        {busqueda.trim()
                          ? 'No se encontraron usuarios con esa búsqueda.'
                          : 'No hay usuarios registrados.'}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">Usuario</th>
                                    <th className="px-5 py-4">Correo electrónico</th>
                                    <th className="px-5 py-4">Becario asociado</th>
                                    <th className="px-5 py-4">Tipo</th>
                                    <th className="px-5 py-4">Estado</th>
                                    <th className="px-5 py-4">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {usuariosPaginados.map((usuario) => (
                                    <tr key={usuario.id_usuario} className="hover:bg-gray-50">
                                        <td className="px-5 py-4 font-medium text-[#343238]">
                                            {usuario.username}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {usuario.correo_electronico}
                                        </td>
                                    
                                        <td className="px-5 py-4 text-gray-600">
                                            {usuario.becario_nombre
                                                ? `${usuario.becario_nombre} ${usuario.becario_apellidos || ''}`.trim()
                                                : '—'}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {usuario.es_admin ? 'Administrador' : 'Becario'}
                                        </td>

                                        <td className="px-5 py-4">
                                          <div className="flex items-center gap-3">
                                              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                  usuario.activo
                                                      ? 'bg-green-100 text-green-700'
                                                      : 'bg-gray-100 text-gray-600'
                                              }`}>
                                                  {usuario.activo ? 'Habilitado' : 'Deshabilitado'}
                                              </span>

                                              <button
                                                  type="button"
                                                  onClick={() => cambiarEstado(usuario)}
                                                  disabled={actualizandoId !== null}
                                                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:cursor-wait disabled:opacity-50 ${
                                                      usuario.activo ? 'bg-[#B45662]' : 'bg-gray-300'
                                                  }`}
                                                  role="switch"
                                                  aria-checked={Boolean(usuario.activo)}
                                                  aria-label={`Cambiar estado de ${usuario.username}`}
                                              >
                                                  <span
                                                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                          usuario.activo ? 'translate-x-6' : 'translate-x-1'
                                                      }`}
                                                  />
                                              </button>
                                              </div>
                                      </td>

                                      <td className="px-5 py-4">
                                          <button
                                              type="button"
                                              onClick={() => solicitarRestablecimiento(usuario)}
                                              disabled={!usuario.activo || restableciendoId !== null}
                                              className="rounded-lg bg-[#34465A] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#29394A] disabled:cursor-not-allowed disabled:opacity-50"
                                          >
                                              {restableciendoId === usuario.id_usuario
                                                  ? 'Restableciendo...'
                                                  : 'Restablecer contraseña'}
                                          </button>
                                      </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                )}

                {!cargando && !error && usuariosFiltrados.length > 0 && (
                    <Paginacion
                        paginaActual={paginaActual}
                        totalPaginas={totalPaginas}
                        totalResultados={usuariosFiltrados.length}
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

export default UsuariosSection
