
const API_BASE = '/api'

/**
 * Realiza peticiones al backend Symfony.
 */
async function solicitar(endpoint, opciones = {}) {
    const respuesta = await fetch(`${API_BASE}${endpoint}`, {
        ...opciones,
        credentials: 'same-origin',
        headers: {
            ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
            ...opciones.headers,
        },
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        throw new Error(datos.error || datos.mensaje || 'Ha ocurrido un error en la petición.')
    }

    return datos
}

export const api = {
    login: (datos) => solicitar('/login', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),

    cambiarPassword: (datos) => solicitar('/cambiar-password', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),

    logout: () => solicitar('/logout', {
        method: 'POST',
    }),

    listarBecarios: () => solicitar('/becarios'),

    crearBecario: (datos) => solicitar('/becarios', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),
    
    actualizarBecario: (id, datos) => solicitar(`/becarios/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos),
    }),

    listarTareas: () => solicitar('/tareas'),

    crearTarea: (datos) => solicitar('/tareas', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),

    actualizarTarea: (id, datos) => solicitar(`/tareas/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos),
    }),

    listarAsignaciones: () => solicitar('/asignaciones'),

    listarMisAsignaciones: () => solicitar('/becario/mis-asignaciones'),


    actualizarEstadoMiAsignacion: (id, estado) => solicitar(
        `/becario/mis-asignaciones/${id}/estado`,
        {
            method: 'PATCH',
            body: JSON.stringify({ estado }),
        }
    ),


    listarMiPerfil: () => solicitar('/becario/mi-perfil'),

    crearAsignacion: (datos) => solicitar('/asignaciones', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),

    actualizarAsignacion: (id, datos) => solicitar(`/asignaciones/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos),
    }),

    listarUsuarios: () => solicitar('/usuarios'),

    crearUsuario: (datos) => solicitar('/usuarios', {
        method: 'POST',
        body: JSON.stringify(datos),
    }),

    cambiarEstadoUsuario: (id, activo) => solicitar(`/usuarios/${id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ activo }),
    }),
    restablecerPasswordUsuario: (id) => solicitar(`/usuarios/${id}/restablecer-password`, {
        method: 'POST',
    }),
}
