
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'
import BecarioForm from '../../../components/admin/becarios/BecarioForm'
import Paginacion from '../../../components/admin/Paginacion'

function BecariosSection() {
    const [becarios, setBecarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [busqueda, setBusqueda] = useState('')
    const [filtroEstado, setFiltroEstado] = useState('todos')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [becarioSeleccionado, setBecarioSeleccionado] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [errorFormulario, setErrorFormulario] = useState('')
    const [credenciales, setCredenciales] = useState(null)
    const [copiado, setCopiado] = useState(false)
    const [incluirSinUsuario, setIncluirSinUsuario] = useState(false)
    const [paginaActual, setPaginaActual] = useState(1)
    const resultadosPorPagina = 10

    useEffect(() => {
        async function cargarBecarios() {
            try {
                setCargando(true)
                setError('')

                const datos = await api.listarBecarios()
                setBecarios(datos)
            } catch (error) {
                setError(error.message || 'No se pudieron cargar los becarios.')
            } finally {
                setCargando(false)
            }
        }

        cargarBecarios()
    }, [])

    async function guardarBecario(datos) {
        try {
            setGuardando(true)
            setErrorFormulario('')
            setCredenciales(null)
            setCopiado(false)
    
            if (becarioSeleccionado) {
                await api.actualizarBecario(
                    becarioSeleccionado.id_becario,
                    datos
                )
            } else {
                const resultado = await api.crearBecario(datos)
    
                if (resultado?.credenciales) {
                    setCredenciales({
                        ...resultado.credenciales,
                        nombre: datos.nombre,
                        apellidos: datos.apellidos
                    })
                }
            }
    
            const datosActualizados = await api.listarBecarios()
            setBecarios(datosActualizados)
    
            setMostrarFormulario(false)
            setBecarioSeleccionado(null)
    
        } catch (error) {
            setErrorFormulario(
                error.message || 'No se pudo guardar el becario.'
            )
        } finally {
            setGuardando(false)
        }
    }

    async function copiarCredenciales() {
        if (!credenciales) return
    
        const texto = [
            `Usuario: ${credenciales.username}`,
            `Correo: ${credenciales.correo_electronico}`,
            `Contraseña temporal: ${credenciales.password_temporal}`
        ].join('\n')
    
        try {
            await navigator.clipboard.writeText(texto)
            setCopiado(true)
        } catch {
            setCopiado(false)
        }
    }
    
    function abrirNuevoBecario() {
        setBecarioSeleccionado(null)
        setErrorFormulario('')
        setMostrarFormulario(true)
    }
    
    function cancelarFormulario() {
        setMostrarFormulario(false)
        setBecarioSeleccionado(null)
        setErrorFormulario('')
    }

    const becariosFiltrados = useMemo(() => {
        return becarios.filter((becario) => {
            const nombreCompleto =
                `${becario.nombre} ${becario.apellidos}`.toLowerCase()
    
            const coincideBusqueda =
                nombreCompleto.includes(busqueda.toLowerCase()) ||
                (becario.correo_electronico || '')
                    .toLowerCase()
                    .includes(busqueda.toLowerCase()) ||
                (becario.centro_educativo || '')
                    .toLowerCase()
                    .includes(busqueda.toLowerCase())
    
            const coincideEstado =
                filtroEstado === 'todos' ||
                becario.estado === filtroEstado
    
            const coincideCuenta =
                incluirSinUsuario ||
                (
                    becario.tiene_usuario === true &&
                    becario.usuario_activo === true
                )
    
            return coincideBusqueda && coincideEstado && coincideCuenta
        })
    }, [becarios, busqueda, filtroEstado, incluirSinUsuario])

        const totalPaginas = Math.max(
            1,
            Math.ceil(becariosFiltrados.length / resultadosPorPagina)
        )
        
        const becariosPaginados = useMemo(() => {
            const inicio = (paginaActual - 1) * resultadosPorPagina
        
            return becariosFiltrados.slice(
                inicio,
                inicio + resultadosPorPagina
            )
        }, [becariosFiltrados, paginaActual])
        
        useEffect(() => {
            setPaginaActual(1)
        }, [busqueda, filtroEstado, incluirSinUsuario])
        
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

    function obtenerColorEstado(estado) {
        const colores = {
            activo: 'bg-green-100 text-green-700',
            finalizado: 'bg-gray-100 text-gray-600',
            pendiente: 'bg-amber-100 text-amber-700',
            suspendido: 'bg-blue-100 text-blue-700',
            baja: 'bg-red-100 text-red-700',
        }

        return colores[estado] || 'bg-gray-100 text-gray-600'
    }

    return (
        <section>
            {mostrarFormulario ? (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
            <h2 className="text-xl font-bold text-[#343238]">
                {becarioSeleccionado ? 'Editar becario' : 'Nuevo becario'}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
                {becarioSeleccionado
                    ? 'Modifica los datos del becario.'
                    : 'Introduce los datos para registrar un nuevo becario.'}
            </p>
        </div>

        <BecarioForm
            key={becarioSeleccionado?.id_becario || 'nuevo'}
            initialData={becarioSeleccionado}
            onGuardar={guardarBecario}
            onCancelar={cancelarFormulario}
            guardando={guardando}
            error={errorFormulario}
        />
    </div>
) : (
    <>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-bold text-[#343238]">
                        Gestión de becarios
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                        Consulta y administra los becarios del Ayuntamiento.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={abrirNuevoBecario}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B45662] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#9F4652]"
                >
                    <span className="text-lg leading-none">+</span>
                    Nuevo becario
                </button>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Total de becarios</p>
                    <p className="mt-1 text-2xl font-bold text-[#34465A]">
                        {becarios.length}
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Resultados actuales</p>
                    <p className="mt-1 text-2xl font-bold text-[#B45662]">
                        {becariosFiltrados.length}
                    </p>
                </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col gap-3">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre, correo o centro..."
                            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/20"
                        />

                        <select
                            value={filtroEstado}
                            onChange={(e) => setFiltroEstado(e.target.value)}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#B45662]"
                        >
                            <option value="todos">Todos los estados</option>
                            <option value="activo">Activos</option>
                            <option value="pendiente">Pendientes</option>
                            <option value="suspendido">Suspendidos</option>
                            <option value="finalizado">Finalizados</option>
                            <option value="baja">Baja</option>
                        </select>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                        <input
                            type="checkbox"
                            checked={incluirSinUsuario}
                            onChange={(e) => setIncluirSinUsuario(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-[#B45662] focus:ring-[#B45662]"
                        />
                        Incluir becarios con cuenta deshabilitada
                    </label>
                </div>

                {cargando && (
                    <div className="py-12 text-center text-sm text-gray-500">
                        Cargando becarios...
                    </div>
                )}

                {!cargando && error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {!cargando && !error && becariosFiltrados.length === 0 && (
                    <div className="py-12 text-center text-sm text-gray-500">
                        No se han encontrado becarios.
                    </div>
                )}

{!cargando && !error && becariosFiltrados.length > 0 && (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                                        <th className="px-4 py-3 font-semibold">Becario</th>
                                        <th className="px-4 py-3 font-semibold">Centro educativo</th>
                                        <th className="px-4 py-3 font-semibold">Inicio</th>
                                        <th className="px-4 py-3 font-semibold">Fin</th>
                                        <th className="px-4 py-3 font-semibold">Estado</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {becariosPaginados.map((becario) => (
                                        <tr
                                            key={becario.id_becario}
                                            onClick={() => {
                                                setBecarioSeleccionado(becario)
                                                setErrorFormulario('')
                                                setMostrarFormulario(true)
                                            }}
                                            className="cursor-pointer border-b border-gray-100 transition hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-4">
                                                <p className="font-semibold text-[#343238]">
                                                    {becario.nombre} {becario.apellidos}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {becario.correo_electronico || 'Sin correo'}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4 text-gray-600">
                                                {becario.centro_educativo || '—'}
                                            </td>

                                            <td className="px-4 py-4 text-gray-600">
                                                {formatearFecha(becario.fecha_inicio)}
                                            </td>

                                            <td className="px-4 py-4 text-gray-600">
                                                {formatearFecha(becario.fecha_fin)}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${obtenerColorEstado(becario.estado)}`}>
                                                    {becario.estado}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <Paginacion
                            paginaActual={paginaActual}
                            totalPaginas={totalPaginas}
                            totalResultados={becariosFiltrados.length}
                            resultadosPorPagina={resultadosPorPagina}
                            onCambiarPagina={setPaginaActual}
                        />
                                        </>
                )}

            </div>
        </>
    )}

{credenciales && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                    <div className="mb-5">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                            <span className="text-2xl">✓</span>
                        </div>

                        <h2 className="text-xl font-bold text-[#34465A]">
                            Cuenta creada correctamente
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Se ha creado la cuenta de acceso de {credenciales.nombre} {credenciales.apellidos}.
                            Guarda estas credenciales y facilítaselas al becario.
                        </p>
                    </div>

                    <div className="space-y-3 rounded-xl border border-gray-200 bg-[#F5F3F3] p-4">
                        <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                                Nombre de usuario
                            </p>
                            <p className="mt-1 break-all font-semibold text-[#343238]">
                                {credenciales.username}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                                Correo electrónico
                            </p>
                            <p className="mt-1 break-all text-sm text-[#343238]">
                                {credenciales.correo_electronico}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                                Contraseña temporal
                            </p>
                            <p className="mt-1 break-all font-mono text-base font-semibold text-[#B45662]">
                                {credenciales.password_temporal}
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                        <p className="text-xs leading-relaxed text-amber-800">
                            Esta contraseña solo se muestra ahora. El becario tendrá que cambiarla al iniciar sesión por primera vez.
                        </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={copiarCredenciales}
                            className="flex-1 rounded-lg bg-[#B45662] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9F4652]"
                        >
                            {copiado ? 'Credenciales copiadas' : 'Copiar credenciales'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setCredenciales(null)
                                setCopiado(false)
                            }}
                            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        )}                                            

        </section>
    )
}

export default BecariosSection
