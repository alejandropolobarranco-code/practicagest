
document.addEventListener("DOMContentLoaded", () => {

    const botonCerrarSesion = document.getElementById("cerrar-sesion");

    const botonBecarios = document.getElementById("btn-becarios");
    const botonTareas = document.getElementById("btn-tareas");
    const botonAsignaciones = document.getElementById("btn-asignaciones");
    const botonCalendario = document.getElementById("btn-calendario");
    const botonInformes = document.getElementById("btn-informes");

    const contenidoAdministracion = document.getElementById(
        "contenido-administracion"
    );

    const tipoUsuario = sessionStorage.getItem("tipo_usuario");

    if (tipoUsuario !== "admin") {
        sessionStorage.removeItem("tipo_usuario");
        sessionStorage.removeItem("becario");

        window.location.href = "index.html";
        return;
    }

    
    // Actualizar las estadísticas del resumen general.
    async function actualizarResumen() {
        try {
            const respuesta = await fetch("api/admin_informes.php");

            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar las estadísticas.");
            }

            const datos = await respuesta.json();

            if (datos.error) {
                throw new Error(datos.error);
            }

            document.getElementById("total-becarios").textContent =
                datos.total_becarios ?? 0;

            document.getElementById("total-tareas").textContent =
                datos.total_tareas ?? 0;

            document.getElementById("total-asignaciones").textContent =
                datos.total_asignaciones ?? 0;

            document.getElementById("total-completadas").textContent =
                datos.asignaciones_completadas ?? 0;

        } catch (error) {
            console.error("Error al actualizar el resumen:", error);
        }
    }

    // Cargar las estadísticas al entrar al panel.
    actualizarResumen();


    // Mostrar una sección provisional.
    function mostrarSeccion(titulo, descripcion) {

        contenidoAdministracion.replaceChildren();

        const encabezado = document.createElement("h2");
        encabezado.textContent = titulo;

        const texto = document.createElement("p");
        texto.textContent = descripcion;

        contenidoAdministracion.appendChild(encabezado);
        contenidoAdministracion.appendChild(texto);
    }

    // Crear un elemento label.
    function crearLabel(texto, campo) {

        const label = document.createElement("label");
        label.textContent = texto;
        label.appendChild(campo);

        return label;
    }

    // Crear un desplegable.
    function crearSelect(opciones, textoInicial) {

        const select = document.createElement("select");

        const opcionInicial = document.createElement("option");
        opcionInicial.value = "";
        opcionInicial.textContent = textoInicial;

        select.appendChild(opcionInicial);

        opciones.forEach(opcion => {

            const elemento = document.createElement("option");

            elemento.value = opcion.id;
            elemento.textContent = opcion.nombre;

            select.appendChild(elemento);
        });

        return select;
    }

    // Mostrar el formulario real de asignaciones.
    async function mostrarAsignaciones() {

        contenidoAdministracion.replaceChildren();

        const encabezado = document.createElement("h2");
        encabezado.textContent = "Gestionar asignaciones";

        const mensaje = document.createElement("p");
        mensaje.textContent = "Cargando datos...";

        contenidoAdministracion.appendChild(encabezado);
        contenidoAdministracion.appendChild(mensaje);

        try {

            const respuesta = await fetch("api/admin_listar.php");
            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.success) {
                throw new Error(
                    datos.mensaje || "No se pudieron cargar los datos."
                );
            }

            contenidoAdministracion.replaceChildren();
            contenidoAdministracion.appendChild(encabezado);

            const formulario = document.createElement("form");

            // Becarios.
            const becarios = datos.becarios.map(becario => ({
                id: becario.id_becario,
                nombre: becario.nombre + " " + becario.apellidos
            }));

            const campoBecario = crearSelect(
                becarios,
                "Selecciona un becario"
            );

            // Tareas.
            const tareas = datos.tareas.map(tarea => ({
                id: tarea.id_tarea,
                nombre: tarea.nombre
            }));

            const campoTarea = crearSelect(
                tareas,
                "Selecciona una tarea"
            );

            // Fechas.
            const campoFechaAsignacion = document.createElement("input");
            campoFechaAsignacion.type = "date";
            campoFechaAsignacion.required = true;

            const campoFechaInicio = document.createElement("input");
            campoFechaInicio.type = "date";
            campoFechaInicio.required = true;

            const campoFechaFin = document.createElement("input");
            campoFechaFin.type = "date";
            campoFechaFin.required = false;

            // Estado.
            const campoEstado = document.createElement("select");

            ["Pendiente", "En progreso", "Completada"].forEach(estado => {

                const opcion = document.createElement("option");
                opcion.value = estado;
                opcion.textContent = estado;

                campoEstado.appendChild(opcion);
            });

            // Observaciones.
            const campoObservaciones = document.createElement("textarea");
            campoObservaciones.placeholder = "Observaciones de la asignación";

            // Mensaje de resultado.
            const mensajeResultado = document.createElement("p");

            // Botón.
            const botonGuardar = document.createElement("button");
            botonGuardar.type = "submit";
            botonGuardar.textContent = "Crear asignación";

            formulario.appendChild(
                crearLabel("Becario: ", campoBecario)
            );

            formulario.appendChild(
                crearLabel("Tarea: ", campoTarea)
            );

            formulario.appendChild(
                crearLabel("Fecha de asignación: ", campoFechaAsignacion)
            );

            formulario.appendChild(
                crearLabel("Fecha de inicio: ", campoFechaInicio)
            );

            formulario.appendChild(
                crearLabel("Fecha de fin: ", campoFechaFin)
            );

            formulario.appendChild(
                crearLabel("Estado: ", campoEstado)
            );

            formulario.appendChild(
                crearLabel("Observaciones: ", campoObservaciones)
            );

            formulario.appendChild(botonGuardar);
            formulario.appendChild(mensajeResultado);

            contenidoAdministracion.appendChild(formulario);

            // Guardar la asignación.
            formulario.addEventListener("submit", async evento => {

                evento.preventDefault();

                if (
                    campoBecario.value === "" ||
                    campoTarea.value === ""
                ) {
                    mensajeResultado.textContent =
                        "Selecciona un becario y una tarea.";

                    return;
                }

                if (
                    campoFechaFin.value !== "" &&
                    campoFechaFin.value < campoFechaInicio.value
                ) {
                    mensajeResultado.textContent =
                        "La fecha de fin no puede ser anterior a la fecha de inicio.";

                    return;
                }

                botonGuardar.disabled = true;
                botonGuardar.textContent = "Guardando...";

                try {

                    const respuestaGuardar = await fetch(
                        "api/admin_crear_asignacion.php",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                id_becario: campoBecario.value,
                                id_tarea: campoTarea.value,
                                fecha_asignacion: campoFechaAsignacion.value,
                                fecha_inicio: campoFechaInicio.value,
                                fecha_fin: campoFechaFin.value,
                                estado: campoEstado.value,
                                observaciones: campoObservaciones.value.trim()
                            })
                        }
                    );

                    const resultado = await respuestaGuardar.json();

                    if (!respuestaGuardar.ok || !resultado.success) {
                        throw new Error(
                            resultado.mensaje ||
                            "No se pudo crear la asignación."
                        );
                    }

                    mensajeResultado.textContent =
                        resultado.mensaje;

                    formulario.reset();

                } catch (error) {

                    console.error(error);

                    mensajeResultado.textContent =
                        error.message ||
                        "No se ha podido crear la asignación.";

                } finally {

                    botonGuardar.disabled = false;
                    botonGuardar.textContent = "Crear asignación";

                }

            });

        } catch (error) {

            console.error("Error al cargar las asignaciones:", error);

            contenidoAdministracion.replaceChildren();

            const encabezadoError = document.createElement("h2");
            encabezadoError.textContent = "Gestionar asignaciones";

            const textoError = document.createElement("p");
            textoError.textContent =
                "No se han podido cargar los becarios y las tareas.";

            contenidoAdministracion.appendChild(encabezadoError);
            contenidoAdministracion.appendChild(textoError);
        }
    }
    
    
    // Mostrar y gestionar las tareas de la base de datos.
    async function mostrarTareas() {

        function crearLabel(texto, campo) {

            const label = document.createElement("label");
            label.textContent = texto;
            label.appendChild(campo);
        
            return label;
        }
        contenidoAdministracion.replaceChildren();

        const encabezado = document.createElement("h2");
        encabezado.textContent = "Gestionar tareas";

        const mensaje = document.createElement("p");
        mensaje.textContent = "Cargando tareas...";

        contenidoAdministracion.appendChild(encabezado);
        contenidoAdministracion.appendChild(mensaje);

        try {

            const respuesta = await fetch("api/admin_tareas.php");
            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.success) {
                throw new Error(
                    datos.mensaje || "No se pudieron cargar las tareas."
                );
            }

            contenidoAdministracion.replaceChildren();
            contenidoAdministracion.appendChild(encabezado);

            // Formulario para crear o modificar una tarea.
            const formulario = document.createElement("form");

            const campoId = document.createElement("input");
            campoId.type = "hidden";

            const campoNombre = document.createElement("input");
            campoNombre.type = "text";
            campoNombre.placeholder = "Nombre de la tarea";
            campoNombre.required = true;

            const campoDescripcion = document.createElement("textarea");
            campoDescripcion.placeholder = "Descripción de la tarea";

            const campoPrioridad = document.createElement("input");
            campoPrioridad.type = "text";
            campoPrioridad.placeholder = "Prioridad";

            const campoCategoria = document.createElement("input");
            campoCategoria.type = "text";
            campoCategoria.placeholder = "Categoría";

            const botonGuardar = document.createElement("button");
            botonGuardar.type = "submit";
            botonGuardar.textContent = "Crear tarea";

            const botonCancelar = document.createElement("button");
            botonCancelar.type = "button";
            botonCancelar.textContent = "Cancelar edición";
            botonCancelar.hidden = true;

            const mensajeFormulario = document.createElement("p");

            formulario.appendChild(
                crearLabel("Nombre: ", campoNombre)
            );

            formulario.appendChild(
                crearLabel("Descripción: ", campoDescripcion)
            );

            formulario.appendChild(
                crearLabel("Prioridad: ", campoPrioridad)
            );

            formulario.appendChild(
                crearLabel("Categoría: ", campoCategoria)
            );

            formulario.appendChild(botonGuardar);
            formulario.appendChild(botonCancelar);
            formulario.appendChild(mensajeFormulario);

            contenidoAdministracion.appendChild(formulario);

            // Lista de tareas existentes.
            const listaTareas = document.createElement("div");

            const tituloLista = document.createElement("h3");
            tituloLista.textContent = "Tareas existentes";

            contenidoAdministracion.appendChild(tituloLista);
            contenidoAdministracion.appendChild(listaTareas);

            function limpiarFormulario() {

                formulario.reset();
                campoId.value = "";

                botonGuardar.textContent = "Crear tarea";
                botonCancelar.hidden = true;

                mensajeFormulario.textContent = "";
            }

            botonCancelar.addEventListener("click", () => {
                limpiarFormulario();
            });

            function mostrarListaTareas() {

                listaTareas.replaceChildren();

                if (datos.tareas.length === 0) {

                    const texto = document.createElement("p");
                    texto.textContent = "Todavía no hay tareas registradas.";

                    listaTareas.appendChild(texto);
                    return;
                }

                datos.tareas.forEach(tarea => {

                    const tarjeta = document.createElement("article");
                    tarjeta.className = "tarjeta-tarea";

                    const titulo = document.createElement("h3");
                    titulo.textContent = tarea.nombre;

                    const descripcion = document.createElement("p");
                    descripcion.textContent =
                        tarea.descripcion || "Sin descripción";

                    const prioridad = document.createElement("p");
                    prioridad.textContent =
                        "Prioridad: " + (tarea.prioridad || "Sin indicar");

                    const categoria = document.createElement("p");
                    categoria.textContent =
                        "Categoría: " + (tarea.categoria || "Sin indicar");

                    const botonEditar = document.createElement("button");
                    botonEditar.type = "button";
                    botonEditar.textContent = "Editar";

                    botonEditar.addEventListener("click", () => {

                        campoId.value = tarea.id_tarea;
                        campoNombre.value = tarea.nombre || "";
                        campoDescripcion.value = tarea.descripcion || "";
                        campoPrioridad.value = tarea.prioridad || "";
                        campoCategoria.value = tarea.categoria || "";

                        botonGuardar.textContent = "Guardar modificaciones";
                        botonCancelar.hidden = false;

                        mensajeFormulario.textContent =
                            "Editando la tarea: " + tarea.nombre;

                        formulario.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });

                    });

                    tarjeta.appendChild(titulo);
                    tarjeta.appendChild(descripcion);
                    tarjeta.appendChild(prioridad);
                    tarjeta.appendChild(categoria);
                    tarjeta.appendChild(botonEditar);

                    listaTareas.appendChild(tarjeta);
                });
            }

            mostrarListaTareas();

            // Guardar tarea nueva o modificación.
            formulario.addEventListener("submit", async evento => {

                evento.preventDefault();

                if (campoNombre.value.trim() === "") {
                    mensajeFormulario.textContent =
                        "El nombre de la tarea es obligatorio.";
                    return;
                }

                botonGuardar.disabled = true;
                botonGuardar.textContent = "Guardando...";

                try {

                    const respuestaGuardar = await fetch(
                        "api/admin_tareas.php",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                id_tarea: campoId.value || null,
                                nombre: campoNombre.value.trim(),
                                descripcion: campoDescripcion.value.trim(),
                                prioridad: campoPrioridad.value.trim(),
                                categoria: campoCategoria.value.trim()
                            })
                        }
                    );

                    const resultado = await respuestaGuardar.json();

                    if (!respuestaGuardar.ok || !resultado.success) {
                        throw new Error(
                            resultado.mensaje ||
                            "No se pudo guardar la tarea."
                        );
                    }

                    mensajeFormulario.textContent = resultado.mensaje;

                    // Recargar la lista para mostrar los datos actualizados.
                    await mostrarTareas();

                } catch (error) {

                    console.error(error);

                    mensajeFormulario.textContent =
                        error.message || "No se pudo guardar la tarea.";

                } finally {

                    botonGuardar.disabled = false;
                    botonGuardar.textContent = "Guardar";

                }

            });

        } catch (error) {

            console.error("Error al cargar las tareas:", error);

            contenidoAdministracion.replaceChildren();

            const tituloError = document.createElement("h2");
            tituloError.textContent = "Gestionar tareas";

            const textoError = document.createElement("p");
            textoError.textContent =
                "No se han podido cargar las tareas.";

            contenidoAdministracion.appendChild(tituloError);
            contenidoAdministracion.appendChild(textoError);
        }
    }

    
    // Mostrar, crear y editar becarios.
    async function mostrarBecarios() {
        contenidoAdministracion.replaceChildren();

        const encabezado = document.createElement("h2");
        encabezado.textContent = "Gestionar becarios";

        const mensaje = document.createElement("p");
        mensaje.textContent = "Cargando becarios...";

        contenidoAdministracion.append(encabezado, mensaje);

        try {
            const respuesta = await fetch("api/admin_becarios.php");
            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.success) {
                throw new Error(
                    datos.mensaje || "No se pudieron cargar los becarios."
                );
            }

            contenidoAdministracion.replaceChildren();
            contenidoAdministracion.appendChild(encabezado);

            const formulario = document.createElement("form");
            const campoId = document.createElement("input");
            campoId.type = "hidden";

            const campos = [
                ["nombre", "Nombre", "text", true],
                ["apellidos", "Apellidos", "text", true],
                ["correo_electronico", "Correo electrónico", "email", true],
                ["telefono", "Teléfono", "tel", false],
                ["especialidad_cursada", "Especialidad cursada", "text", false],
                ["centro_educativo", "Centro educativo", "text", false],
                ["expectativas", "Expectativas", "textarea", false],
                ["fecha_inicio", "Fecha de inicio", "date", false],
                ["fecha_fin", "Fecha de fin", "date", false],
                ["estado", "Estado", "text", false],
                ["responsable", "Responsable", "text", false]
            ];

            const controles = {};

            campos.forEach(([nombre, etiqueta, tipo, obligatorio]) => {
                const campo = tipo === "textarea"
                    ? document.createElement("textarea")
                    : document.createElement("input");

                if (tipo !== "textarea") {
                    campo.type = tipo;
                }

                campo.name = nombre;
                campo.required = obligatorio;

                if (nombre === "estado") {
                    campo.placeholder = "Ej.: Activo";
                }

                controles[nombre] = campo;
                formulario.appendChild(crearLabel(etiqueta + ": ", campo));
            });

            const botonGuardar = document.createElement("button");
            botonGuardar.type = "submit";
            botonGuardar.textContent = "Crear becario";

            const botonCancelar = document.createElement("button");
            botonCancelar.type = "button";
            botonCancelar.textContent = "Cancelar edición";
            botonCancelar.hidden = true;

            const mensajeFormulario = document.createElement("p");

            formulario.append(
                botonGuardar,
                botonCancelar,
                mensajeFormulario
            );

            contenidoAdministracion.appendChild(formulario);

            const tituloLista = document.createElement("h3");
            tituloLista.textContent = "Becarios registrados";

            const lista = document.createElement("div");
            contenidoAdministracion.append(tituloLista, lista);

            function limpiarFormulario() {
                formulario.reset();
                campoId.value = "";
                botonGuardar.textContent = "Crear becario";
                botonCancelar.hidden = true;
                mensajeFormulario.textContent = "";
            }

            botonCancelar.addEventListener("click", limpiarFormulario);

            function mostrarLista() {
                lista.replaceChildren();

                if (datos.becarios.length === 0) {
                    const texto = document.createElement("p");
                    texto.textContent = "Todavía no hay becarios registrados.";
                    lista.appendChild(texto);
                    return;
                }

                datos.becarios.forEach(becario => {
                    const tarjeta = document.createElement("article");
                    tarjeta.className = "tarjeta-becario";

                    const titulo = document.createElement("h3");
                    titulo.textContent =
                        `${becario.nombre} ${becario.apellidos}`;

                    const correo = document.createElement("p");
                    correo.textContent =
                        "Correo: " + (becario.correo_electronico || "No indicado");

                    const especialidad = document.createElement("p");
                    especialidad.textContent =
                        "Especialidad: " +
                        (becario.especialidad_cursada || "No indicada");

                    const estado = document.createElement("p");
                    estado.textContent =
                        "Estado: " + (becario.estado || "No indicado");

                    const botonEditar = document.createElement("button");
                    botonEditar.type = "button";
                    botonEditar.textContent = "Editar";

                    botonEditar.addEventListener("click", () => {
                        campoId.value = becario.id_becario;

                        campos.forEach(([nombre]) => {
                            const valor = becario[nombre] ?? "";

                            // Evitar valores de fecha incompatibles con el input.
                            controles[nombre].value =
                                valor === "0000-00-00" ? "" : valor;
                        });

                        botonGuardar.textContent = "Guardar modificaciones";
                        botonCancelar.hidden = false;
                        mensajeFormulario.textContent =
                            "Editando a " + becario.nombre + " " +
                            becario.apellidos;

                        formulario.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });
                    });

                    tarjeta.append(
                        titulo,
                        correo,
                        especialidad,
                        estado,
                        botonEditar
                    );

                    lista.appendChild(tarjeta);
                });
            }

            mostrarLista();

            formulario.addEventListener("submit", async evento => {
                evento.preventDefault();

                if (
                    controles.fecha_inicio.value &&
                    controles.fecha_fin.value &&
                    controles.fecha_fin.value < controles.fecha_inicio.value
                ) {
                    mensajeFormulario.textContent =
                        "La fecha de fin no puede ser anterior a la de inicio.";
                    return;
                }

                botonGuardar.disabled = true;
                botonGuardar.textContent = "Guardando...";

                const datosEnviar = {
                    id_becario: campoId.value || null
                };

                campos.forEach(([nombre]) => {
                    datosEnviar[nombre] = controles[nombre].value.trim();
                });

                try {
                    const respuestaGuardar = await fetch(
                        "api/admin_becarios.php",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(datosEnviar)
                        }
                    );

                    const resultado = await respuestaGuardar.json();

                    if (!respuestaGuardar.ok || !resultado.success) {
                        throw new Error(
                            resultado.mensaje || "No se pudo guardar el becario."
                        );
                    }

                    await mostrarBecarios();
                } catch (error) {
                    console.error(error);
                    mensajeFormulario.textContent =
                        error.message || "Error al guardar el becario.";
                    botonGuardar.disabled = false;
                    botonGuardar.textContent = campoId.value
                        ? "Guardar modificaciones"
                        : "Crear becario";
                }
            });
        } catch (error) {
            console.error("Error al cargar los becarios:", error);

            contenidoAdministracion.replaceChildren();

            const tituloError = document.createElement("h2");
            tituloError.textContent = "Gestionar becarios";

            const textoError = document.createElement("p");
            textoError.textContent =
                error.message || "No se han podido cargar los becarios.";

            contenidoAdministracion.append(tituloError, textoError);
        }
    }

    // Botón de becarios.
    botonBecarios.addEventListener("click", () => {

        mostrarBecarios();

    });

    // Botón de tareas.
    botonTareas.addEventListener("click", () => {

        mostrarTareas();
    
    });

    // Botón de asignaciones.
    botonAsignaciones.addEventListener("click", () => {

        mostrarAsignaciones();

    });

    // Botón de calendario.
    botonCalendario.addEventListener("click", () => {

        mostrarCalendario();

    });

    
let fechaCalendario = new Date();
fechaCalendario.setDate(1);

async function mostrarCalendario() {
    const contenido = document.getElementById("contenido-administracion");

    contenido.innerHTML = `
        <h2>Calendario de asignaciones</h2>

        <div class="controles-calendario">
            <button type="button" id="mes-anterior">◀ Anterior</button>
            <h3 id="titulo-mes"></h3>
            <button type="button" id="mes-siguiente">Siguiente ▶</button>
        </div>

        <div id="calendario-mensaje">Cargando asignaciones...</div>
        <div id="rejilla-calendario" class="rejilla-calendario"></div>

        <div id="detalle-asignacion"></div>
    `;

    let asignaciones = [];

    try {
        const respuesta = await fetch("api/admin_calendario.php");

        if (!respuesta.ok) {
            throw new Error("Error al consultar el calendario.");
        }

        asignaciones = await respuesta.json();

        if (!Array.isArray(asignaciones)) {
            throw new Error(
                asignaciones.error || "Los datos recibidos no son válidos."
            );
        }
    } catch (error) {
        document.getElementById("calendario-mensaje").textContent =
            "No se pudieron cargar las asignaciones. Comprueba la conexión.";
        console.error(error);
        return;
    }

    document.getElementById("calendario-mensaje").textContent =
        asignaciones.length === 0
            ? "Todavía no hay asignaciones registradas."
            : "Selecciona una asignación para consultar sus detalles.";

    const nombresDias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

    function convertirFecha(fecha) {
        if (!fecha) return null;

        const partes = String(fecha).substring(0, 10).split("-");

        if (partes.length !== 3) return null;

        const fechaConvertida = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        return Number.isNaN(fechaConvertida.getTime())
            ? null
            : fechaConvertida;
    }

    function fechaClave(fecha) {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function mostrarFecha(fecha) {
        if (!fecha) return "Sin fecha";

        return fecha.toLocaleDateString("es-ES");
    }

    function dibujarCalendario() {
        const anio = fechaCalendario.getFullYear();
        const mes = fechaCalendario.getMonth();

        document.getElementById("titulo-mes").textContent =
            fechaCalendario.toLocaleDateString("es-ES", {
                month: "long",
                year: "numeric"
            });

        const rejilla = document.getElementById("rejilla-calendario");
        rejilla.innerHTML = "";

        // Encabezados de los días.
        nombresDias.forEach(nombre => {
            const encabezado = document.createElement("div");
            encabezado.className = "dia-encabezado";
            encabezado.textContent = nombre;
            rejilla.appendChild(encabezado);
        });

        const primerDia = new Date(anio, mes, 1);
        const ultimoDia = new Date(anio, mes + 1, 0);

        // La semana empieza en lunes.
        const espaciosIniciales = (primerDia.getDay() + 6) % 7;
        const totalCeldas = Math.ceil(
            (espaciosIniciales + ultimoDia.getDate()) / 7
        ) * 7;

        for (let i = 0; i < totalCeldas; i++) {
            const numeroDia = i - espaciosIniciales + 1;
            const celda = document.createElement("div");
            celda.className = "dia-calendario";

            if (numeroDia < 1 || numeroDia > ultimoDia.getDate()) {
                celda.classList.add("dia-vacio");
                rejilla.appendChild(celda);
                continue;
            }

            const fechaActual = new Date(anio, mes, numeroDia);
            const claveActual = fechaClave(fechaActual);

            const numero = document.createElement("strong");
            numero.textContent = numeroDia;
            celda.appendChild(numero);

            const tareasDelDia = asignaciones.filter(asignacion => {
                const inicio = convertirFecha(asignacion.fecha_inicio);
                const fin = convertirFecha(asignacion.fecha_fin);

                // Si faltan las fechas del periodo, mostramos
                // la asignación únicamente en su fecha de inicio.
                if (!inicio && !fin) {
                    return (
                        asignacion.fecha_asignacion === claveActual
                    );
                }

                const desde = inicio || fin;
                const hasta = fin || inicio;

                return (
                    claveActual >= fechaClave(desde) &&
                    claveActual <= fechaClave(hasta)
                );
            });

            tareasDelDia.forEach(asignacion => {
                const tarea = document.createElement("button");
                tarea.type = "button";
                tarea.className = "evento-calendario";

                const estado = String(asignacion.estado || "")
                    .toLowerCase();

                if (estado.includes("complet")) {
                    tarea.classList.add("evento-completado");
                } else if (
                    estado.includes("curso") ||
                    estado.includes("progreso")
                ) {
                    tarea.classList.add("evento-en-curso");
                } else {
                    tarea.classList.add("evento-pendiente");
                }

                tarea.textContent =
                    asignacion.nombre_tarea || "Tarea sin nombre";

                tarea.title =
                    `${asignacion.nombre_becario || ""} ` +
                    `${asignacion.apellidos_becario || ""}`;

                tarea.addEventListener("click", () => {
                    const detalle =
                        document.getElementById("detalle-asignacion");

                    detalle.innerHTML = "";

                    const titulo = document.createElement("h3");
                    titulo.textContent = "Detalle de la asignación";

                    const datos = [
                        ["Becario",
                            `${asignacion.nombre_becario || ""} ` +
                            `${asignacion.apellidos_becario || ""}`],
                        ["Tarea", asignacion.nombre_tarea],
                        ["Estado", asignacion.estado],
                        ["Prioridad", asignacion.prioridad_tarea],
                        ["Fecha de asignación",
                            mostrarFecha(convertirFecha(
                                asignacion.fecha_asignacion
                            ))],
                        ["Fecha de inicio",
                            mostrarFecha(convertirFecha(
                                asignacion.fecha_inicio
                            ))],
                        ["Fecha de fin",
                            mostrarFecha(convertirFecha(
                                asignacion.fecha_fin
                            ))],
                        ["Observaciones", asignacion.observaciones]
                    ];

                    detalle.appendChild(titulo);

                    datos.forEach(([etiqueta, valor]) => {
                        const parrafo = document.createElement("p");
                        const negrita = document.createElement("strong");

                        negrita.textContent = `${etiqueta}: `;
                        parrafo.appendChild(negrita);
                        parrafo.appendChild(
                            document.createTextNode(valor || "Sin datos")
                        );

                        detalle.appendChild(parrafo);
                    });
                });

                celda.appendChild(tarea);
            });

            rejilla.appendChild(celda);
        }
    }

    document.getElementById("mes-anterior").addEventListener("click", () => {
        fechaCalendario.setMonth(fechaCalendario.getMonth() - 1);
        dibujarCalendario();
    });

    document.getElementById("mes-siguiente").addEventListener("click", () => {
        fechaCalendario.setMonth(fechaCalendario.getMonth() + 1);
        dibujarCalendario();
    });

    dibujarCalendario();
}


    // Botón de informes.
    botonInformes.addEventListener("click", () => {

        mostrarInformes();

    });

    
async function mostrarInformes() {
    contenidoAdministracion.innerHTML = `
        <h2>Informes y estadísticas</h2>
        <p>Cargando información...</p>
    `;

    try {
        const respuesta = await fetch("api/admin_informes.php");

        if (!respuesta.ok) {
            throw new Error("Error al cargar los informes.");
        }

        const datos = await respuesta.json();

        if (datos.error) {
            throw new Error(datos.error);
        }

        const tarjetas = [
            ["Total de becarios", datos.total_becarios],
            ["Becarios activos", datos.becarios_activos],
            ["Becarios finalizados", datos.becarios_finalizados],
            ["Total de tareas", datos.total_tareas],
            ["Total de asignaciones", datos.total_asignaciones],
            ["Pendientes", datos.asignaciones_pendientes],
            ["En curso", datos.asignaciones_en_curso],
            ["Completadas", datos.asignaciones_completadas]
        ];

        contenidoAdministracion.innerHTML = `
            <h2>Informes y estadísticas</h2>

            <div class="rejilla-informes">
                ${tarjetas.map(([titulo, valor]) => `
                    <div class="tarjeta-informe">
                        <h3>${titulo}</h3>
                        <p>${valor ?? 0}</p>
                    </div>
                `).join("")}
            </div>

            <h2>Detalle de asignaciones</h2>

            <button id="exportar-informes" type="button">
                Exportar a CSV
            </button>

            <div class="tabla-informes-contenedor">
                <table class="tabla-informes">
                    <thead>
                        <tr>
                            <th>Becario</th>
                            <th>Tarea</th>
                            <th>Fecha de asignación</th>
                            <th>Inicio</th>
                            <th>Fin</th>
                            <th>Estado</th>
                            <th>Observaciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            datos.detalle_asignaciones.length
                                ? datos.detalle_asignaciones.map(a => `
                                    <tr>
                                        <td>${escaparHTML(
                                            (a.nombre_becario || "") +
                                            " " +
                                            (a.apellidos_becario || "")
                                        )}</td>
                                        <td>${escaparHTML(a.nombre_tarea || "")}</td>
                                        <td>${escaparHTML(a.fecha_asignacion || "")}</td>
                                        <td>${escaparHTML(a.fecha_inicio || "")}</td>
                                        <td>${escaparHTML(a.fecha_fin || "")}</td>
                                        <td>${escaparHTML(a.estado || "")}</td>
                                        <td>${escaparHTML(a.observaciones || "")}</td>
                                    </tr>
                                `).join("")
                                : `<tr>
                                    <td colspan="7">No hay asignaciones registradas.</td>
                                   </tr>`
                        }
                    </tbody>
                </table>
            </div>
        `;

        document
            .getElementById("exportar-informes")
            .addEventListener("click", () => exportarInformesCSV(datos));

    } catch (error) {
        console.error("Error en informes:", error);

        contenidoAdministracion.innerHTML = `
            <h2>Informes y estadísticas</h2>
            <p>No se pudieron cargar los informes. Comprueba la conexión con la base de datos.</p>
        `;
    }
}

function escaparHTML(valor) {
    return String(valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function exportarInformesCSV(datos) {
    const columnas = [
        ["Becario", a => `${a.nombre_becario || ""} ${a.apellidos_becario || ""}`],
        ["Tarea", a => a.nombre_tarea || ""],
        ["Fecha de asignación", a => a.fecha_asignacion || ""],
        ["Fecha de inicio", a => a.fecha_inicio || ""],
        ["Fecha de fin", a => a.fecha_fin || ""],
        ["Estado", a => a.estado || ""],
        ["Observaciones", a => a.observaciones || ""]
    ];

    const escaparCSV = valor =>
        `"${String(valor ?? "").replace(/"/g, '""')}"`;

    const filas = [
        columnas.map(c => escaparCSV(c[0])).join(";"),
        ...datos.detalle_asignaciones.map(a =>
            columnas.map(c => escaparCSV(c[1](a))).join(";")
        )
    ];

    const archivo = new Blob(
        ["\uFEFF" + filas.join("\r\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = "informe_asignaciones.csv";
    enlace.click();

    URL.revokeObjectURL(url);
}


    // Cerrar sesión.
    botonCerrarSesion.addEventListener("click", () => {

        sessionStorage.removeItem("tipo_usuario");
        sessionStorage.removeItem("becario");

        window.location.href = "index.html";

    });

});
