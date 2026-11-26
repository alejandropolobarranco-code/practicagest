
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../services/api'
import BecarioForm from '../../../components/admin/becarios/BecarioForm'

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
    
            if (becarioSeleccionado) {
                await api.actualizarBecario(
                    becarioSeleccionado.id_becario,
                    datos
                )
            } else {
                await api.crearBecario(datos)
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

            return coincideBusqueda && coincideEstado
        })
    }, [becarios, busqueda, filtroEstado])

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
                <div className="mb-5 flex flex-col gap-3 md:flex-row">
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
                                {becariosFiltrados.map((becario) => (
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
                 )}
            </div>
            </>
        )}
    </section>
    )
}

export default BecariosSection
