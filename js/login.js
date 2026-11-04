
document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("form-login");
    const campoNombre = document.getElementById("nombre");
    const campoCorreo = document.getElementById("correo_electronico");
    const mensaje = document.getElementById("mensaje");

    // Comprobar que los elementos existen en el HTML.
    if (!formulario || !campoNombre || !campoCorreo || !mensaje) {
        console.error(
            "No se han encontrado los elementos del formulario de login."
        );
        return;
    }

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        const nombre = campoNombre.value.trim();
        const correo = campoCorreo.value.trim();

        mensaje.textContent = "";

        if (nombre === "" || correo === "") {
            mensaje.textContent =
                "Introduce tu nombre y correo electrónico.";

            return;
        }

        try {

            const respuesta = await fetch("api/login.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nombre: nombre,
                    correo_electronico: correo
                })
            });

            const datos = await respuesta.json();

            if (datos.success) {

                // Limpiar los datos de una sesión anterior.
                sessionStorage.removeItem("becario");
                sessionStorage.removeItem("tipo_usuario");

                // Guardar el tipo de usuario.
                sessionStorage.setItem(
                    "tipo_usuario",
                    datos.tipo
                );

                /*
                |--------------------------------------------------------------------------
                | ADMINISTRADOR
                |--------------------------------------------------------------------------
                */

                if (datos.tipo === "admin") {

                    mensaje.textContent =
                        "Acceso de administrador correcto. Entrando...";

                    window.location.href = "admin.html";

                    return;
                }

                /*
                |--------------------------------------------------------------------------
                | BECARIO
                |--------------------------------------------------------------------------
                */

                if (datos.tipo === "becario") {

                    sessionStorage.setItem(
                        "becario",
                        JSON.stringify(datos.becario)
                    );

                    mensaje.textContent =
                        "Acceso correcto. Entrando...";

                    window.location.href = "tareas.html";

                    return;
                }

                // Por si el servidor devuelve un tipo desconocido.
                mensaje.textContent =
                    "No se ha reconocido el tipo de usuario.";

            } else {

                mensaje.textContent = datos.mensaje;

            }

        } catch (error) {

            console.error("Error al conectar con la API:", error);

            mensaje.textContent =
                "No se ha podido conectar con el servidor.";

        }

    });

});
