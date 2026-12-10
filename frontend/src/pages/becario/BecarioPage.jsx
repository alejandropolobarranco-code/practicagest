
import { useEffect, useState } from 'react'
import { api } from '../../services/api.js'
import BecarioLayout from '../../layouts/BecarioLayout.jsx'
import Paginacion from '../../components/admin/Paginacion.jsx'

function BecarioPage({ usuario, onCerrarSesion, cargando, mensajeError, mensajeExito }) {
    const [asignaciones, setAsignaciones] = useState([])
    const [perfil, setPerfil] = useState(null)

    const [cargandoDatos, setCargandoDatos] = useState(true)
    const [cargandoPerfil, setCargandoPerfil] = useState(true)

    const [errorDatos, setErrorDatos] = useState('')
    const [errorPerfil, setErrorPerfil] = useState('')

    const [seccionActiva, setSeccionActiva] = useState('inicio')
    const [busquedaAsignaciones, setBusquedaAsignaciones] = useState('')
    const [filtroEstadoAsignaciones, setFiltroEstadoAsignaciones] = useState('todos')
    const [paginaAsignaciones, setPaginaAsignaciones] = useState(1)

    // Mes que se está mostrando en el calendario.
    const [mesCalendario, setMesCalendario] = useState(
        () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    )

    // Filtros independientes de la sección Tareas.
    const [busquedaTareas, setBusquedaTareas] = useState('')
    const [filtroEstadoTareas, setFiltroEstadoTareas] = useState('todos')
    const [paginaTareas, setPaginaTareas] = useState(1)

    // Actualización del estado de las tareas.
    const [guardandoEstado, setGuardandoEstado] = useState(null)
    const [errorEstado, setErrorEstado] = useState('')
    const [mensajeEstado, setMensajeEstado] = useState('')

    const asignacionesPorPagina = 5

    useEffect(() => {
      async function cargarDatosBecario() {
          // Cargar las asignaciones.
          try {
              setCargandoDatos(true)
              setErrorDatos('')

              const datosAsignaciones = await api.listarMisAsignaciones()

              setAsignaciones(
                  Array.isArray(datosAsignaciones) ? datosAsignaciones : []
              )
          } catch (error) {
              setErrorDatos(
                  error.message || 'No se han podido cargar tus asignaciones.'
              )
          } finally {
              setCargandoDatos(false)
          }

          // Cargar el perfil personal.
          try {
              setCargandoPerfil(true)
              setErrorPerfil('')

              const datosPerfil = await api.listarMiPerfil()

              setPerfil(datosPerfil)
          } catch (error) {
              setErrorPerfil(
                  error.message || 'No se han podido cargar tus datos personales.'
              )
          } finally {
              setCargandoPerfil(false)
          }
      }

      cargarDatosBecario()
  }, [])

    const pendientes = asignaciones.filter(a => a.estado === 'asignada').length
    const enCurso = asignaciones.filter(a => a.estado === 'en_progreso').length
    const completadas = asignaciones.filter(a => a.estado === 'completada').length
    const periodo = obtenerDatosPeriodo()


    const asignacionesFiltradas = [...asignaciones]
    .filter(asignacion => {
        const busqueda = busquedaAsignaciones.trim().toLowerCase()

        const coincideBusqueda =
            !busqueda ||
            asignacion.tarea?.nombre?.toLowerCase().includes(busqueda) ||
            asignacion.tarea?.categoria?.toLowerCase().includes(busqueda)

        const coincideEstado =
            filtroEstadoAsignaciones === 'todos' ||
            asignacion.estado === filtroEstadoAsignaciones

        return coincideBusqueda && coincideEstado
    })
    .sort((a, b) => {
        const ordenEstados = {
            en_progreso: 1,
            asignada: 2,
            completada: 3,
            cancelada: 4,
        }

        return (ordenEstados[a.estado] || 5) -
            (ordenEstados[b.estado] || 5)
    })

    const totalPaginasAsignaciones = Math.ceil(
    asignacionesFiltradas.length / asignacionesPorPagina
    )

    const asignacionesPaginadas = asignacionesFiltradas.slice(
    (paginaAsignaciones - 1) * asignacionesPorPagina,
    paginaAsignaciones * asignacionesPorPagina
    )


    const tareasFiltradas = [...asignaciones]
    .filter(asignacion => {
        const busqueda = busquedaTareas.trim().toLowerCase()

        const coincideBusqueda =
            !busqueda ||
            asignacion.tarea?.nombre?.toLowerCase().includes(busqueda) ||
            asignacion.tarea?.categoria?.toLowerCase().includes(busqueda)

        const coincideEstado =
            filtroEstadoTareas === 'todos' ||
            asignacion.estado === filtroEstadoTareas

        return coincideBusqueda && coincideEstado
    })
    .sort((a, b) => {
        const ordenEstados = {
            en_progreso: 1,
            asignada: 2,
            completada: 3,
            cancelada: 4,
        }

        return (ordenEstados[a.estado] || 5) -
            (ordenEstados[b.estado] || 5)
    })

    const totalPaginasTareas = Math.ceil(
    tareasFiltradas.length / asignacionesPorPagina
    )

    const tareasPaginadas = tareasFiltradas.slice(
    (paginaTareas - 1) * asignacionesPorPagina,
    paginaTareas * asignacionesPorPagina
    )

    // Datos para construir el calendario mensual.
    const anioCalendario = mesCalendario.getFullYear()
    const numeroMesCalendario = mesCalendario.getMonth()

    const primerDiaMes = new Date(
        anioCalendario,
        numeroMesCalendario,
        1
    )

    const desplazamientoCalendario = (primerDiaMes.getDay() + 6) % 7

    const diasCalendario = Array.from({ length: 42 }, (_, indice) =>
        new Date(
            anioCalendario,
            numeroMesCalendario,
            1 - desplazamientoCalendario + indice
        )
    )

    const tituloMesCalendario = mesCalendario.toLocaleDateString('es-ES', {
        month: 'long',
        year: 'numeric',
    })

    function obtenerClaveFecha(fecha) {
        return [
            fecha.getFullYear(),
            String(fecha.getMonth() + 1).padStart(2, '0'),
            String(fecha.getDate()).padStart(2, '0'),
        ].join('-')
    }

    function obtenerAsignacionesDelDia(fecha) {
        const fechaActual = obtenerClaveFecha(fecha)

        return asignaciones.filter(asignacion => {
            const inicio = asignacion.fecha_inicio
            const fin = asignacion.fecha_fin || inicio

            return inicio && fechaActual >= inicio && fechaActual <= fin
        })
    }


    function formatearFecha(fecha) {
        if (!fecha) return 'Sin fecha'

        const partes = fecha.split('-')
        if (partes.length !== 3) return fecha

        return `${partes[2]}/${partes[1]}/${partes[0]}`
    }

    async function actualizarEstadoAsignacion(asignacion, estadoNuevo) {
        if (!asignacion || guardandoEstado !== null) return

        try {
            setGuardandoEstado(asignacion.id_asignacion)
            setErrorEstado('')
            setMensajeEstado('')

            const respuesta = await api.actualizarEstadoMiAsignacion(
                asignacion.id_asignacion,
                estadoNuevo
            )

            setAsignaciones(asignacionesActuales =>
                asignacionesActuales.map(item =>
                    item.id_asignacion === asignacion.id_asignacion
                        ? {
                            ...item,
                            estado: respuesta.estado || estadoNuevo,
                        }
                        : item
                )
            )

            setMensajeEstado(
                respuesta.mensaje || 'El estado de la tarea se ha actualizado correctamente.'
            )
        } catch (error) {
            setErrorEstado(
                error.message || 'No se ha podido actualizar el estado de la tarea.'
            )
        } finally {
            setGuardandoEstado(null)
        }
    }


function obtenerDatosPeriodo() {
  if (!perfil?.fecha_inicio || !perfil?.fecha_fin) {
      return null
  }

  const inicio = new Date(`${perfil.fecha_inicio}T00:00:00`)
  const fin = new Date(`${perfil.fecha_fin}T00:00:00`)
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)

  const duracion = Math.round((fin - inicio) / 86400000) + 1
  const transcurridos = Math.round((hoy - inicio) / 86400000)

  const progreso = duracion > 0
      ? Math.min(100, Math.max(0, (transcurridos / duracion) * 100))
      : 0

  const diasRestantes = Math.max(
      0,
      Math.ceil((fin - hoy) / 86400000)
  )

  return {
      progreso: Math.round(progreso),
      diasRestantes,
      finalizado: hoy > fin,
  }
}

function obtenerTextoPeriodo(datos) {
  if (!datos) return 'Periodo no disponible'
  if (datos.finalizado) return 'Periodo finalizado'
  if (datos.diasRestantes === 0) return 'Último día de prácticas'

  return `Quedan ${datos.diasRestantes} días`
}


    function obtenerEstado(estado) {
        const estados = {
            asignada: 'Pendiente',
            en_progreso: 'En curso',
            completada: 'Completada',
            cancelada: 'Cancelada',
        }

        return estados[estado] || estado
    }

    function colorEstado(estado) {
        const colores = {
            asignada: 'bg-amber-50 text-amber-700',
            en_progreso: 'bg-blue-50 text-blue-700',
            completada: 'bg-green-50 text-green-700',
            cancelada: 'bg-gray-100 text-gray-600',
        }

        return colores[estado] || 'bg-gray-100 text-gray-600'
    }


  function renderizarAsignaciones(lista, permitirEdicion = false) {
  if (cargandoDatos) {
      return (
          <p className="py-8 text-center text-sm text-gray-500">
              Cargando tus asignaciones...
          </p>
      )
  }

  if (lista.length === 0) {
      return (
          <div className="rounded-xl border border-dashed border-gray-300 bg-[#F5F3F3] px-4 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#B45662]">
                  ✓
              </div>
              <p className="mt-4 font-semibold text-[#343238]">
                  Todavía no tienes asignaciones
              </p>
              <p className="mt-2 text-sm text-gray-500">
                  Cuando Administración te asigne tareas, aparecerán aquí.
              </p>
          </div>
      )
  }

  const ordenEstados = {
      en_progreso: 1,
      asignada: 2,
      completada: 3,
      cancelada: 4,
  }

  const asignacionesOrdenadas = [...lista].sort((a, b) => {
      return (ordenEstados[a.estado] || 5) - (ordenEstados[b.estado] || 5)
  })

  const coloresPrioridad = {
      alta: 'bg-red-50 text-red-700 border-red-100',
      media: 'bg-amber-50 text-amber-700 border-amber-100',
      baja: 'bg-green-50 text-green-700 border-green-100',
  }

  return (
      <div className="space-y-4">
          {asignacionesOrdenadas.map(asignacion => {
              const prioridad = asignacion.tarea?.prioridad
              const prioridadNormalizada = prioridad?.toLowerCase()

              const hoy = new Date()
              const fechaHoy = [
                  hoy.getFullYear(),
                  String(hoy.getMonth() + 1).padStart(2, '0'),
                  String(hoy.getDate()).padStart(2, '0'),
              ].join('-')

                const fueraDePlazo =
                    ['asignada', 'en_progreso'].includes(asignacion.estado) &&
                    asignacion.fecha_fin &&
                    asignacion.fecha_fin < fechaHoy

              return (
                  <article
                      key={asignacion.id_asignacion}
                      className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:border-[#B45662]/40 hover:shadow-md"
                  >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B45662]/10 font-semibold text-[#B45662]">
                                  {asignacion.tarea?.nombre?.charAt(0)?.toUpperCase() || 'T'}
                              </div>

                              <div className="min-w-0">
                                  <h3 className="truncate font-semibold text-[#343238]">
                                      {asignacion.tarea?.nombre || 'Tarea sin nombre'}
                                  </h3>
                                  <p className="mt-0.5 text-xs text-gray-500">
                                      {asignacion.tarea?.categoria || 'Sin categoría'}
                                  </p>
                              </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colorEstado(asignacion.estado)}`}>
                                {obtenerEstado(asignacion.estado)}
                            </span>

                            {fueraDePlazo && (
                                <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                    Fuera de plazo
                                </span>
                            )}
                        </div>
                      </div>

                      <div className="p-5">
                          <div className="flex flex-wrap items-center gap-2">
                              {prioridad && (
                                  <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                                      coloresPrioridad[prioridadNormalizada] ||
                                      'border-gray-200 bg-gray-50 text-gray-600'
                                  }`}>
                                      Prioridad {prioridad}
                                  </span>
                              )}
                          </div>

                          {asignacion.tarea?.descripcion && (
                              <p className="mt-4 text-sm leading-6 text-gray-600">
                                  {asignacion.tarea.descripcion}
                              </p>
                          )}

                          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                              {[
                                  {
                                      titulo: 'Asignación',
                                      fecha: asignacion.fecha_asignacion,
                                  },
                                  {
                                      titulo: 'Inicio',
                                      fecha: asignacion.fecha_inicio,
                                  },
                                  {
                                      titulo: 'Finalización',
                                      fecha: asignacion.fecha_fin,
                                  },
                              ].map((item, indice) => (
                                  <div key={item.titulo} className="flex items-start gap-3">
                                      <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                                          indice === 2 ? 'bg-[#B45662]' : 'bg-[#34465A]'
                                      }`} />

                                      <div>
                                          <p className="text-xs font-medium text-gray-400">
                                              {item.titulo}
                                          </p>
                                          <p className="mt-1 text-sm font-semibold text-[#343238]">
                                              {formatearFecha(item.fecha)}
                                          </p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          {permitirEdicion && (
                                <div className="mt-5 flex flex-wrap justify-end gap-3">
                                    {asignacion.estado === 'asignada' && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                actualizarEstadoAsignacion(asignacion, 'en_progreso')
                                            }
                                            disabled={guardandoEstado !== null}
                                            className="rounded-lg border border-[#34465A] px-4 py-2 text-sm font-semibold text-[#34465A] transition hover:bg-[#34465A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {guardandoEstado === asignacion.id_asignacion
                                                ? 'Actualizando...'
                                                : 'Iniciar tarea'}
                                        </button>
                                    )}

                                    {['asignada', 'en_progreso'].includes(asignacion.estado) && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                actualizarEstadoAsignacion(asignacion, 'completada')
                                            }
                                            disabled={guardandoEstado !== null}
                                            className="rounded-lg bg-[#B45662] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#9F4652] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {guardandoEstado === asignacion.id_asignacion
                                                ? 'Actualizando...'
                                                : 'Marcar como finalizada'}
                                        </button>
                                    )}
                                </div>
                            )}
                          {asignacion.observaciones && (
                              <div className="mt-5 rounded-lg border-l-4 border-[#B45662] bg-[#F5F3F3] p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                      Observaciones
                                  </p>
                                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#343238]">
                                      {asignacion.observaciones}
                                  </p>
                              </div>
                          )}
                      </div>
                  </article>
              )
          })}
      </div>
  )
}


    const tituloSeccion = {
        inicio: 'Mi espacio de prácticas',
        tareas: 'Mis tareas',
        calendario: 'Mi calendario',
        perfil: 'Mi perfil',
    }

    return (
        <BecarioLayout
            usuario={usuario}
            onCerrarSesion={onCerrarSesion}
            cargando={cargando}
            seccionActiva={seccionActiva}
            onCambiarSeccion={setSeccionActiva}
        >

{seccionActiva === 'inicio' ? (
    <div className="mb-7 overflow-hidden rounded-2xl bg-[#34465A] shadow-sm">
        <div className="relative p-7 sm:p-9">
            <div className="absolute right-0 top-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full border-[24px] border-white/5" />

            <div className="relative z-10 max-w-2xl">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                    Ayuntamiento · Área de prácticas
                </p>

                <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    ¡Bienvenido, {perfil?.nombre || usuario?.username}!
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
                    Este es tu espacio personal. Aquí puedes consultar tus
                    tareas, seguir el desarrollo de tus prácticas y revisar
                    toda tu información.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white">
                        <span className="h-2 w-2 rounded-full bg-green-400" />
                        {perfil?.estado === 'activo' ? 'Prácticas activas' : perfil?.estado || 'Estado no disponible'}
                    </span>

                    {perfil?.fecha_fin && (
                        <span className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">
                            Finalización: {formatearFecha(perfil.fecha_fin)}
                        </span>
                    )}
                </div>
            </div>

            <div className="absolute bottom-0 right-0 h-1.5 w-32 bg-[#B45662] sm:w-48" />
        </div>
    </div>
) : (
    <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#343238]">
            {tituloSeccion[seccionActiva]}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
            Bienvenido, {perfil?.nombre || usuario?.username}.
        </p>
    </div>
)}


            {mensajeExito && (
                <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {mensajeExito}
                </p>
            )}

            {mensajeError && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {mensajeError}
                </p>
            )}

            {errorDatos && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {errorDatos}
                </p>
            )}

            {seccionActiva === 'inicio' && (
                <>

          {/* Periodo de prácticas */}
          <section className="mb-7 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-5">

                  <div className="bg-[#34465A] p-6 text-white lg:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
                          Mi estancia
                      </p>

                      <h2 className="mt-3 text-xl font-bold">
                          Periodo de prácticas
                      </h2>

                      {cargandoPerfil ? (
                          <p className="mt-5 text-sm text-white/70">
                              Cargando periodo...
                          </p>
                      ) : errorPerfil ? (
                          <p className="mt-5 text-sm text-red-200">
                              No se ha podido cargar el periodo.
                          </p>
                      ) : periodo ? (
                          <>
                              <p className="mt-5 text-3xl font-bold">
                                  {periodo.progreso}%
                              </p>
                              <p className="mt-1 text-sm text-white/70">
                                  {obtenerTextoPeriodo(periodo)}
                              </p>

                              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                                  <div
                                      className="h-full rounded-full bg-[#D58A92] transition-all duration-700"
                                      style={{ width: `${periodo.progreso}%` }}
                                  />
                              </div>
                          </>
                      ) : (
                          <p className="mt-5 text-sm text-white/70">
                              No hay fechas de prácticas disponibles.
                          </p>
                      )}
                  </div>

                  <div className="p-6 lg:col-span-3">
                      <div className="grid h-full grid-cols-1 content-center gap-6 sm:grid-cols-2">

                          <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                  Fecha de inicio
                              </p>
                              <p className="mt-2 text-lg font-semibold text-[#343238]">
                                  {cargandoPerfil ? '...' : formatearFecha(perfil?.fecha_inicio)}
                              </p>
                          </div>

                          <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                  Fecha de finalización
                              </p>
                              <p className="mt-2 text-lg font-semibold text-[#343238]">
                                  {cargandoPerfil ? '...' : formatearFecha(perfil?.fecha_fin)}
                              </p>
                          </div>

                          <div className="sm:col-span-2">
                              <div className="border-t border-gray-100 pt-5">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                      Responsable de prácticas
                                  </p>
                                  <p className="mt-2 font-semibold text-[#343238]">
                                      {cargandoPerfil ? 'Cargando...' : perfil?.responsable || 'No asignado'}
                                  </p>
                              </div>
                          </div>

                      </div>
                  </div>
              </div>
          </section>

          {/* Resumen de asignaciones */}
          <section className="mb-7">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                  <div>
                      <h2 className="text-lg font-bold text-[#343238]">
                          Mi actividad
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                          Estado actual de tus tareas y asignaciones.
                      </p>
                  </div>

                  <span className="text-sm text-gray-400">
                      {cargandoDatos ? '...' : `${asignaciones.length} asignaciones en total`}
                  </span>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

                  <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-500">Total</p>
                          <span className="h-2.5 w-2.5 rounded-full bg-[#B45662]" />
                      </div>
                      <p className="mt-3 text-3xl font-bold text-[#343238]">
                          {cargandoDatos ? '—' : asignaciones.length}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">Asignaciones recibidas</p>
                  </article>

                  <article className="rounded-xl border border-amber-100 bg-amber-50/60 p-5">
                      <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-amber-800">Pendientes</p>
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      </div>
                      <p className="mt-3 text-3xl font-bold text-amber-900">
                          {cargandoDatos ? '—' : pendientes}
                      </p>
                      <p className="mt-1 text-xs text-amber-700/70">Por comenzar</p>
                  </article>

                  <article className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
                      <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-blue-800">En curso</p>
                          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                      </div>
                      <p className="mt-3 text-3xl font-bold text-blue-900">
                          {cargandoDatos ? '—' : enCurso}
                      </p>
                      <p className="mt-1 text-xs text-blue-700/70">Actualmente activas</p>
                  </article>

                  <article className="rounded-xl border border-green-100 bg-green-50/60 p-5">
                      <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-green-800">Completadas</p>
                          <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                      </div>
                      <p className="mt-3 text-3xl font-bold text-green-900">
                          {cargandoDatos ? '—' : completadas}
                      </p>
                      <p className="mt-1 text-xs text-green-700/70">Trabajo finalizado</p>
                  </article>

              </div>
          </section>


          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="p-6">
                  <div className="mb-5">
                      <h2 className="text-lg font-bold text-[#343238]">
                          Mis asignaciones
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                          Consulta y organiza las tareas que tienes asignadas.
                      </p>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="relative">
                          <label
                              htmlFor="buscar-asignaciones"
                              className="mb-2 block text-sm font-medium text-gray-600"
                          >
                              Buscar tarea
                          </label>

                          <div className="relative">
                              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
                                  <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-4 w-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                  >
                                      <circle cx="11" cy="11" r="7" />
                                      <path strokeLinecap="round" d="m16 16 4 4" />
                                  </svg>
                              </span>

                              <input
                                  id="buscar-asignaciones"
                                  type="search"
                                  value={busquedaAsignaciones}
                                  onChange={evento => {
                                      setBusquedaAsignaciones(evento.target.value)
                                      setPaginaAsignaciones(1)
                                  }}
                                  placeholder="Nombre o categoría..."
                                  className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/10"
                              />
                          </div>
                      </div>

                      <div>
                          <label
                              htmlFor="filtro-estado-asignaciones"
                              className="mb-2 block text-sm font-medium text-gray-600"
                          >
                              Filtrar por estado
                          </label>

                          <select
                              id="filtro-estado-asignaciones"
                              value={filtroEstadoAsignaciones}
                              onChange={evento => {
                                  setFiltroEstadoAsignaciones(evento.target.value)
                                  setPaginaAsignaciones(1)
                              }}
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/10"
                          >
                              <option value="todos">Todos los estados</option>
                              <option value="asignada">Pendientes</option>
                              <option value="en_progreso">En curso</option>
                              <option value="completada">Completadas</option>
                              <option value="cancelada">Canceladas</option>
                          </select>
                      </div>
                  </div>

                  {renderizarAsignaciones(asignacionesPaginadas)}
              </div>

              {!cargandoDatos && !errorDatos && (
                  <Paginacion
                      paginaActual={paginaAsignaciones}
                      totalPaginas={totalPaginasAsignaciones}
                      totalResultados={asignacionesFiltradas.length}
                      resultadosPorPagina={asignacionesPorPagina}
                      onCambiarPagina={setPaginaAsignaciones}
                  />
              )}
          </section>

                </>
            )}


            {seccionActiva === 'tareas' && (
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-[#343238]">
                            Mis tareas asignadas
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Consulta tus tareas, revisa su estado y actualiza la fecha de finalización cuando sea necesario.
                        </p>
                    </div>

                    {/* Resumen de tareas */}
                    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-lg bg-[#F5F3F3] p-4">
                            <p className="text-xs text-gray-500">Total</p>
                            <p className="mt-1 text-2xl font-bold text-[#343238]">
                                {asignaciones.length}
                            </p>
                        </div>

                        <div className="rounded-lg bg-amber-50 p-4">
                            <p className="text-xs text-amber-700">Pendientes</p>
                            <p className="mt-1 text-2xl font-bold text-amber-800">
                                {pendientes}
                            </p>
                        </div>

                        <div className="rounded-lg bg-blue-50 p-4">
                            <p className="text-xs text-blue-700">En curso</p>
                            <p className="mt-1 text-2xl font-bold text-blue-800">
                                {enCurso}
                            </p>
                        </div>

                        <div className="rounded-lg bg-green-50 p-4">
                            <p className="text-xs text-green-700">Completadas</p>
                            <p className="mt-1 text-2xl font-bold text-green-800">
                                {completadas}
                            </p>
                        </div>
                    </div>

                    {/* Mensaje de actualización */}
                    {(mensajeEstado || errorEstado) && (
                        <div
                            role={errorEstado ? 'alert' : 'status'}
                            className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
                                errorEstado
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : 'border-green-200 bg-green-50 text-green-700'
                            }`}
                        >
                            {errorEstado || mensajeEstado}
                        </div>
                    )}

                    {/* Buscador y filtros */}
                    <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2">

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                                Buscar tarea
                            </label>

                            <input
                                type="text"
                                value={busquedaTareas}
                                onChange={evento => {
                                    setBusquedaTareas(evento.target.value)
                                    setPaginaTareas(1)
                                    setMensajeEstado('')
                                    setErrorEstado('')
                                }}
                                placeholder="Nombre o categoría..."
                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/10"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-[#343238]">
                                Filtrar por estado
                            </label>

                            <select
                                value={filtroEstadoTareas}
                                onChange={evento => {
                                    setFiltroEstadoTareas(evento.target.value)
                                    setPaginaTareas(1)
                                    setMensajeEstado('')
                                    setErrorEstado('')
                                }}
                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-[#343238] outline-none transition focus:border-[#B45662] focus:ring-2 focus:ring-[#B45662]/10"
                            >
                                <option value="todos">Todos los estados</option>
                                <option value="asignada">Pendientes</option>
                                <option value="en_progreso">En curso</option>
                                <option value="completada">Completadas</option>
                                <option value="cancelada">Canceladas</option>
                            </select>
                        </div>
                    </div>

                    {/* Resultados */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#343238]">
                            Tus tareas
                        </p>

                        <span className="text-xs text-gray-500">
                            {tareasFiltradas.length} resultado(s)
                        </span>
                    </div>

                    {renderizarAsignaciones(tareasPaginadas, true)}

                    {!cargandoDatos && !errorDatos && (
                        <div className="mt-5">
                            <Paginacion
                                paginaActual={paginaTareas}
                                totalPaginas={totalPaginasTareas}
                                totalResultados={tareasFiltradas.length}
                                resultadosPorPagina={asignacionesPorPagina}
                                onCambiarPagina={setPaginaTareas}
                            />
                        </div>
                    )}

                </section>
            )}



{seccionActiva === 'calendario' && (
    <section className="space-y-5">

        {/* Cabecera del calendario */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold capitalize text-[#343238]">
                        {tituloMesCalendario}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Consulta los periodos de tus tareas asignadas.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setMesCalendario(
                            new Date(anioCalendario, numeroMesCalendario - 1, 1)
                        )}
                        aria-label="Mes anterior"
                        className="rounded-lg border border-gray-200 px-3 py-2 text-[#34465A] transition hover:bg-gray-50"
                    >
                        ←
                    </button>

                    <button
                        type="button"
                        onClick={() => setMesCalendario(
                            new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                        )}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-[#34465A] transition hover:bg-gray-50"
                    >
                        Hoy
                    </button>

                    <button
                        type="button"
                        onClick={() => setMesCalendario(
                            new Date(anioCalendario, numeroMesCalendario + 1, 1)
                        )}
                        aria-label="Mes siguiente"
                        className="rounded-lg border border-gray-200 px-3 py-2 text-[#34465A] transition hover:bg-gray-50"
                    >
                        →
                    </button>
                </div>
            </div>
        </div>

        {/* Leyenda */}
        <div className="flex flex-wrap gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
            {[
                { estado: 'asignada', nombre: 'Pendiente', color: 'bg-amber-400' },
                { estado: 'en_progreso', nombre: 'En curso', color: 'bg-blue-500' },
                { estado: 'completada', nombre: 'Completada', color: 'bg-green-500' },
                { estado: 'cancelada', nombre: 'Cancelada', color: 'bg-gray-400' },
            ].map(item => (
                <div key={item.estado} className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    <span className="text-xs text-gray-600">{item.nombre}</span>
                </div>
            ))}
        </div>

        {/* Cuadrícula mensual */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="grid grid-cols-7 border-b border-gray-200 bg-[#F5F3F3]">
                {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(dia => (
                    <div
                        key={dia}
                        className="py-3 text-center text-xs font-semibold text-[#34465A]"
                    >
                        {dia}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7">
                {diasCalendario.map((fecha, indice) => {
                    const esMesActual =
                        fecha.getMonth() === numeroMesCalendario

                    const hoy = obtenerClaveFecha(new Date()) === obtenerClaveFecha(fecha)

                    const tareasDia = obtenerAsignacionesDelDia(fecha)

                    return (
                        <div
                            key={obtenerClaveFecha(fecha)}
                            className={`min-h-28 border-b border-r border-gray-100 p-1.5 sm:min-h-32 sm:p-2 ${
                                esMesActual ? 'bg-white' : 'bg-gray-50'
                            }`}
                        >
                            <div className="mb-1 flex justify-center sm:justify-start">
                                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                                    hoy
                                        ? 'bg-[#B45662] text-white'
                                        : esMesActual
                                            ? 'text-[#343238]'
                                            : 'text-gray-300'
                                }`}>
                                    {fecha.getDate()}
                                </span>
                            </div>

                            <div className="space-y-1">
                                {tareasDia.map(asignacion => {
                                    const colores = {
                                        asignada: 'bg-amber-50 text-amber-800 border-amber-200',
                                        en_progreso: 'bg-blue-50 text-blue-800 border-blue-200',
                                        completada: 'bg-green-50 text-green-800 border-green-200',
                                        cancelada: 'bg-gray-100 text-gray-600 border-gray-200',
                                    }

                                    return (
                                        <div
                                            key={asignacion.id_asignacion}
                                            title={`${asignacion.tarea?.nombre || 'Tarea'} · ${obtenerEstado(asignacion.estado)}`}
                                            className={`truncate rounded border px-1 py-1 text-[9px] font-medium sm:px-1.5 sm:text-[11px] ${
                                                colores[asignacion.estado] || 'bg-gray-50 text-gray-600 border-gray-200'
                                            }`}
                                        >
                                            {asignacion.tarea?.nombre || 'Tarea'}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>

        {asignaciones.length === 0 && !cargandoDatos && (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
                <p className="text-sm text-gray-500">
                    Todavía no tienes tareas asignadas para mostrar en el calendario.
                </p>
            </div>
        )}

    </section>
)}



{seccionActiva === 'perfil' && (
    <div className="space-y-5">

        {cargandoPerfil ? (
            <section className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <p className="text-sm text-gray-500">
                    Cargando tus datos personales...
                </p>
            </section>
        ) : errorPerfil ? (
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <p role="alert" className="text-sm text-red-600">
                    {errorPerfil}
                </p>
            </section>
        ) : perfil ? (
            <>
                {/* Cabecera del perfil */}
                <section className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-10 -translate-y-10 rounded-full bg-[#B45662]/5" />

                    <div className="relative flex flex-wrap items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#B45662]/10 text-xl font-bold text-[#B45662]">
                            {`${perfil.nombre?.charAt(0) || ''}${perfil.apellidos?.charAt(0) || ''}`.toUpperCase() || 'B'}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#B45662]">
                                Mi perfil
                            </p>

                            <h2 className="text-xl font-bold text-[#343238]">
                                {[perfil.nombre, perfil.apellidos].filter(Boolean).join(' ') || 'Becario'}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Información personal y datos de tus prácticas.
                            </p>
                        </div>

                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            perfil.estado === 'activo'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                        }`}>
                            {perfil.estado || 'Estado no disponible'}
                        </span>
                    </div>
                </section>

                {/* Datos personales */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B45662]/10 text-sm font-bold text-[#B45662]">
                            01
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#343238]">
                                Datos personales
                            </h2>
                            <p className="text-sm text-gray-500">
                                Información personal de tu cuenta.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Teléfono</p>
                            <p className="mt-1 break-words font-semibold text-[#343238]">
                                {perfil.telefono || 'No disponible'}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Correo electrónico</p>
                            <p className="mt-1 break-words font-semibold text-[#343238]">
                                {perfil.correo_electronico || 'No disponible'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Formación */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34465A]/10 text-sm font-bold text-[#34465A]">
                            02
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#343238]">
                                Formación
                            </h2>
                            <p className="text-sm text-gray-500">
                                Estudios y centro educativo.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Especialidad cursada</p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {perfil.especialidad_cursada || 'No especificada'}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Centro educativo</p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {perfil.centro_educativo || 'No especificado'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Información de las prácticas */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B45662]/10 text-sm font-bold text-[#B45662]">
                            03
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#343238]">
                                Información de las prácticas
                            </h2>
                            <p className="text-sm text-gray-500">
                                Periodo y seguimiento de tu estancia.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Fecha de inicio</p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {formatearFecha(perfil.fecha_inicio)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Fecha de finalización</p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {formatearFecha(perfil.fecha_fin)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Estado</p>
                            <p className="mt-2">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    perfil.estado === 'activo'
                                        ? 'bg-green-50 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                }`}>
                                    {perfil.estado || 'No disponible'}
                                </span>
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#F8F7F7] p-4">
                            <p className="text-xs font-medium text-gray-500">Responsable</p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {perfil.responsable || 'No asignado'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Expectativas */}
                {perfil.expectativas && (
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34465A]/10 text-sm font-bold text-[#34465A]">
                                04
                            </div>
                            <div>
                                <h2 className="font-semibold text-[#343238]">
                                    Mis expectativas
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Objetivos y expectativas de tus prácticas.
                                </p>
                            </div>
                        </div>

                        <p className="whitespace-pre-line rounded-lg bg-[#F8F7F7] p-4 text-sm leading-6 text-gray-600">
                            {perfil.expectativas}
                        </p>
                    </section>
                )}

                {/* Datos de acceso */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-4">
                        <h2 className="font-semibold text-[#343238]">
                            Datos de acceso
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Identificador de tu cuenta en la aplicación.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg bg-[#F5F3F3] p-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#34465A]/10 text-[#34465A]">
                            <span className="font-bold">@</span>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Nombre de usuario
                            </p>
                            <p className="mt-1 font-semibold text-[#343238]">
                                {usuario?.username || 'No disponible'}
                            </p>
                        </div>
                    </div>
                </section>
            </>
        ) : null}
    </div>
)}

        </BecarioLayout>
    )
}

export default BecarioPage
