
document.addEventListener("DOMContentLoaded", () => {

    const saludo = document.getElementById("saludo");
    const mensaje = document.getElementById("mensaje");
    const contenedorTareas = document.getElementById("contenedor-tareas");
    const botonCerrarSesion = document.getElementById("cerrar-sesion");

    // Recuperar el becario guardado durante el login.
    const becarioGuardado = sessionStorage.getItem("becario");

    if (!becarioGuardado) {
        window.location.href = "index.html";
        return;
    }

    let becario;

    try {
        becario = JSON.parse(becarioGuardado);
    } catch (error) {
        sessionStorage.removeItem("becario");
        window.location.href = "index.html";
        return;
    }

    if (!becario || !becario.id_becario) {
        sessionStorage.removeItem("becario");
        window.location.href = "index.html";
        return;
    }

    saludo.textContent =
        "Bienvenido/a, " + becario.nombre + " " + becario.apellidos;

    // Cargar las tareas asignadas al becario.
    async function cargarTareas() {

        contenedorTareas.textContent = "Cargando tareas...";
        mensaje.textContent = "";

        try {

            const respuesta = await fetch(
                "api/listar_tareas.php?id_becario=" +
                encodeURIComponent(becario.id_becario)
            );

            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.success) {
                throw new Error(
                    datos.mensaje || "No se pudieron cargar las tareas."
                );
            }

            contenedorTareas.replaceChildren();

            if (datos.tareas.length === 0) {

                contenedorTareas.textContent =
                    "No tienes tareas asignadas actualmente.";

                return;
            }

            datos.tareas.forEach(tarea => {
                crearTarjetaTarea(tarea);
            });

        } catch (error) {

            console.error("Error al cargar las tareas:", error);

            contenedorTareas.textContent =
                "No se han podido cargar las tareas.";

        }
    }

    // Crear la tarjeta visual de una tarea.
    function crearTarjetaTarea(tarea) {

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-tarea";

        const titulo = document.createElement("h2");
        titulo.textContent = tarea.nombre || "Tarea sin nombre";

        const descripcion = document.createElement("p");
        descripcion.textContent =
            tarea.descripcion || "Sin descripción";

        const prioridad = document.createElement("p");
        prioridad.textContent =
            "Prioridad: " + (tarea.prioridad || "Sin indicar");

        const categoria = document.createElement("p");
        categoria.textContent =
            "Categoría: " + (tarea.categoria || "Sin indicar");

        const estadoLabel = document.createElement("label");
        estadoLabel.textContent = "Estado: ";

        const campoEstado = document.createElement("input");
        campoEstado.type = "text";
        campoEstado.value = tarea.estado || "";
        campoEstado.placeholder = "Estado de la tarea";

        estadoLabel.appendChild(campoEstado);

        const observacionesLabel = document.createElement("label");
        observacionesLabel.textContent = "Observaciones:";

        const campoObservaciones = document.createElement("textarea");
        campoObservaciones.value = tarea.observaciones || "";
        campoObservaciones.placeholder = "Añade una observación...";

        const botonGuardar = document.createElement("button");
        botonGuardar.type = "button";
        botonGuardar.textContent = "Guardar cambios";

        botonGuardar.addEventListener("click", async () => {

            await actualizarTarea(
                tarea.id_asignacion,
                campoEstado.value.trim(),
                campoObservaciones.value.trim(),
                botonGuardar
            );

        });

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(prioridad);
        tarjeta.appendChild(categoria);
        tarjeta.appendChild(estadoLabel);
        tarjeta.appendChild(observacionesLabel);
        tarjeta.appendChild(campoObservaciones);
        tarjeta.appendChild(botonGuardar);

        contenedorTareas.appendChild(tarjeta);
    }

    // Enviar los cambios al PHP.
    async function actualizarTarea(
        idAsignacion,
        estado,
        observaciones,
        boton
    ) {

        if (estado === "") {
            mensaje.textContent =
                "Debes indicar un estado para la tarea.";

            return;
        }

        boton.disabled = true;
        boton.textContent = "Guardando...";

        try {

            const respuesta = await fetch(
                "api/actualizar_tarea.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        id_asignacion: idAsignacion,
                        estado: estado,
                        observaciones: observaciones
                    })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.success) {
                throw new Error(
                    datos.mensaje || "No se pudieron guardar los cambios."
                );
            }

            mensaje.textContent = datos.mensaje;

        } catch (error) {

            console.error("Error al actualizar la tarea:", error);

            mensaje.textContent =
                "No se han podido guardar los cambios.";

        } finally {

            boton.disabled = false;
            boton.textContent = "Guardar cambios";

        }
    }

    // Cerrar la sesión de prueba.
    botonCerrarSesion.addEventListener("click", () => {

        sessionStorage.removeItem("becario");

        window.location.href = "index.html";

    });

    // Iniciar la carga de tareas.
    cargarTareas();

});
