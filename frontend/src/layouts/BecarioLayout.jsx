
import BecarioHeader from '../components/becario/BecarioHeader.jsx'

function BecarioLayout({
    usuario,
    onCerrarSesion,
    cargando,
    seccionActiva,
    onCambiarSeccion,
    children,
}) {
    return (
        <div className="min-h-screen bg-[#F5F3F3]">
            <BecarioHeader
                usuario={usuario}
                onCerrarSesion={onCerrarSesion}
                cargando={cargando}
                seccionActiva={seccionActiva}
                onCambiarSeccion={onCambiarSeccion}
            />

            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {children}
            </main>
        </div>
    )
}

export default BecarioLayout
