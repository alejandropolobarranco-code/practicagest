
import { useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AdminPage from './pages/admin/AdminPage.jsx'
import BecarioPage from './pages/becario/BecarioPage.jsx'
import { api } from './services/api.js'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [mostrarPassword, setMostrarPassword] = useState(false)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [usuario, setUsuario] = useState(null)
  const [tipoUsuario, setTipoUsuario] = useState(null)

  const [passwordActual, setPasswordActual] = useState('')
  const [passwordNueva, setPasswordNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')

  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')
  const [cargando, setCargando] = useState(false)

  async function obtenerRespuesta(respuesta) {
    return await respuesta.json().catch(() => ({
      success: false,
      mensaje: 'El servidor ha devuelto una respuesta no válida.'
    }))
  }

  async function iniciarSesion(evento) {
    evento.preventDefault()

    setMensajeError('')
    setMensajeExito('')
    setCargando(true)

    try {
      const respuesta = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          username: username.trim(),
          password
        })
      })

      const datos = await obtenerRespuesta(respuesta)

      if (!respuesta.ok || !datos.success) {
        setMensajeError(datos.mensaje || 'No se ha podido iniciar sesión.')
        return
      }

      setUsuario(datos.usuario)
      setTipoUsuario(datos.tipo)

      if (datos.cambiar_password) {
        navigate('/cambiar-password')
      } else {
        navigate(datos.tipo === 'admin' ? '/admin' : '/becario')
      }

      setPassword('')
    } catch (error) {
      setMensajeError(
        error instanceof TypeError
          ? 'No se ha podido conectar con el servidor. Comprueba que Symfony está funcionando.'
          : error.message || 'No se ha podido iniciar sesión.'
      )
    } finally {
      setCargando(false)
    }
  }

  async function cambiarPassword(evento) {
    evento.preventDefault()

    setMensajeError('')
    setMensajeExito('')

    if (passwordNueva.length < 8) {
      setMensajeError('La nueva contraseña debe tener al menos 8 caracteres.')
      return
    }

    if (passwordNueva !== confirmacion) {
      setMensajeError('La confirmación no coincide con la nueva contraseña.')
      return
    }

    setCargando(true)

    try {
      const datos = await api.cambiarPassword({
        password_actual: passwordActual,
        password_nueva: passwordNueva,
        confirmacion
      })
      
      if (!datos.success) {
        setMensajeError(datos.mensaje || 'No se ha podido cambiar la contraseña.')
        return
      }

      setPasswordActual('')
      setPasswordNueva('')
      setConfirmacion('')
      setMensajeExito(datos.mensaje || 'Contraseña cambiada correctamente.')
      navigate(tipoUsuario === 'admin' ? '/admin' : '/becario')
    } catch (error) {
      setMensajeError(
        error instanceof TypeError
          ? 'No se ha podido conectar con el servidor.'
          : error.message || 'No se ha podido cambiar la contraseña.'
      )
    } finally {
      setCargando(false)
    }
  }


  async function cerrarSesion() {
    setMensajeError('')
    setCargando(true)
  
    try {
      const datos = await api.logout()
  
      if (!datos.success) {
        setMensajeError(datos.mensaje || 'No se ha podido cerrar la sesión.')
        return
      }
  
      setUsuario(null)
      setTipoUsuario(null)
      setUsername('')
      setPassword('')
      setMensajeError('')
      setMensajeExito('')
      navigate('/login')
    } catch (error) {
      setMensajeError(
        error instanceof TypeError
          ? 'No se ha podido conectar con el servidor.'
          : error.message || 'No se ha podido cerrar la sesión.'
      )
    } finally {
      setCargando(false)
    }
  }
  
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          usuario && tipoUsuario === 'admin' ? (
            <AdminPage
              usuario={usuario}
              onCerrarSesion={cerrarSesion}
              cargando={cargando}
              mensajeError={mensajeError}
              mensajeExito={mensajeExito}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/becario"
        element={
          usuario && tipoUsuario === 'becario' ? (
            <BecarioPage
              usuario={usuario}
              onCerrarSesion={cerrarSesion}
              cargando={cargando}
              mensajeError={mensajeError}
              mensajeExito={mensajeExito}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="*"
        element={

    <main className="min-h-screen bg-[#F5F3F3] flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-[440px]">

        {/* Cabecera */}
        <header className="text-center mb-8">
          <div className="mx-auto mb-5 flex  items-center justify-center rounded-2xl ">
          <img src="/images/logo-ayuntamiento.svg" alt="Logo del Ayuntamiento" className="w-28 h-auto object-contain"/>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#343238]">
            Gestión de becarios
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sistema de gestión municipal
          </p>
        </header>

        {/* Inicio de sesión */}
        {location.pathname === '/login' && (
          <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-lg sm:p-9">
            <div className="mb-7">
              <h2 className="text-xl font-semibold text-[#343238]">
                Iniciar sesión
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Introduce tus credenciales para acceder al sistema.
              </p>
            </div>

            <form onSubmit={iniciarSesion} className="space-y-5">
              <div>
                <label htmlFor="usuario" className="mb-2 block text-sm font-medium text-gray-700">
                  Usuario
                </label>

                <input
                  id="usuario"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Introduce tu usuario"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={cargando}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-[#B45662] focus:ring-4 focus:ring-[#B45662]/10"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-700">
                  Contraseña
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={mostrarPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Introduce tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={cargando}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-20 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-[#B45662] focus:ring-4 focus:ring-[#B45662]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={mostrarPassword}
                    className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-[#B45662] hover:text-[#913F4A]"
                  >
                    {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              {mensajeError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {mensajeError}
                </p>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="w-full rounded-lg bg-[#B45662] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9E4753] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargando ? 'Comprobando...' : 'Acceder al sistema'}
              </button>
            </form>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-xs leading-relaxed text-gray-500">
                Acceso exclusivo para personal autorizado. Mantén tus credenciales protegidas.
              </p>
            </div>
          </div>
        )}

        {/* Cambio obligatorio de contraseña */}
        {location.pathname === '/cambiar-password' && (
          <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-lg sm:p-9">
            <h2 className="text-xl font-semibold text-[#343238]">
              Cambiar contraseña
            </h2>

            <p className="mt-2 mb-6 text-sm text-gray-500">
              Antes de continuar, debes establecer una nueva contraseña.
            </p>

            <form onSubmit={cambiarPassword} className="space-y-5">
              <div>
                <label htmlFor="password-actual" className="mb-2 block text-sm font-medium text-gray-700">
                  Contraseña actual
                </label>
                <input
                  id="password-actual"
                  type="password"
                  autoComplete="current-password"
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                  required
                  disabled={cargando}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#B45662] focus:ring-4 focus:ring-[#B45662]/10"
                />
              </div>

              <div>
                <label htmlFor="password-nueva" className="mb-2 block text-sm font-medium text-gray-700">
                  Nueva contraseña
                </label>
                <input
                  id="password-nueva"
                  type="password"
                  autoComplete="new-password"
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
                  required
                  disabled={cargando}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#B45662] focus:ring-4 focus:ring-[#B45662]/10"
                />
                <p className="mt-1 text-xs text-gray-500">
                Debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.
                </p>
              </div>

              <div>
                <label htmlFor="confirmacion" className="mb-2 block text-sm font-medium text-gray-700">
                  Repetir nueva contraseña
                </label>
                <input
                  id="confirmacion"
                  type="password"
                  autoComplete="new-password"
                  value={confirmacion}
                  onChange={(e) => setConfirmacion(e.target.value)}
                  required
                  disabled={cargando}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#B45662] focus:ring-4 focus:ring-[#B45662]/10"
                />
              </div>

              {mensajeError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {mensajeError}
                </p>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="w-full rounded-lg bg-[#B45662] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#9E4753] disabled:opacity-60"
              >
                {cargando ? 'Guardando...' : 'Guardar nueva contraseña'}
              </button>
            </form>
          </div>
        )}


        <footer className="mt-7 text-center text-xs text-gray-400">
          Sistema de gestión municipal
        </footer>
      </section>
    </main>
        }
      />
    </Routes>
  )
}

export default App

