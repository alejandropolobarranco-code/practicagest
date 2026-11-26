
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

    listarUsuarios: () => solicitar('/usuarios'),

    cambiarEstadoUsuario: (id, activo) => solicitar(`/usuarios/${id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ activo }),
    }),
}
