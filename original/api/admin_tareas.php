
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "conexion.php";

$metodo = $_SERVER["REQUEST_METHOD"];

// CONSULTAR TAREAS
if ($metodo === "GET") {

    $sql = "SELECT id_tarea, nombre, descripcion, prioridad, categoria
            FROM TAREAS
            ORDER BY nombre";

    $resultado = $conexion->query($sql);

    if (!$resultado) {
        http_response_code(500);

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudieron consultar las tareas."
        ], JSON_UNESCAPED_UNICODE);

        $conexion->close();
        exit;
    }

    $tareas = [];

    while ($fila = $resultado->fetch_assoc()) {
        $tareas[] = $fila;
    }

    echo json_encode([
        "success" => true,
        "tareas" => $tareas
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

// CREAR O MODIFICAR TAREAS
if ($metodo === "POST") {

    $datos = json_decode(file_get_contents("php://input"), true);

    if (!is_array($datos)) {
        $datos = $_POST;
    }

    $idTarea = $datos["id_tarea"] ?? null;
    $nombre = trim($datos["nombre"] ?? "");
    $descripcion = trim($datos["descripcion"] ?? "");
    $prioridad = trim($datos["prioridad"] ?? "");
    $categoria = trim($datos["categoria"] ?? "");

    if ($nombre === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "mensaje" => "El nombre de la tarea es obligatorio."
        ], JSON_UNESCAPED_UNICODE);

        $conexion->close();
        exit;
    }

    // MODIFICAR UNA TAREA EXISTENTE
    if ($idTarea !== null && $idTarea !== "") {

        if (!is_numeric($idTarea) || (int)$idTarea <= 0) {
            http_response_code(400);

            echo json_encode([
                "success" => false,
                "mensaje" => "El identificador de la tarea no es válido."
            ], JSON_UNESCAPED_UNICODE);

            $conexion->close();
            exit;
        }

        $sql = "UPDATE TAREAS
                SET nombre = ?,
                    descripcion = ?,
                    prioridad = ?,
                    categoria = ?
                WHERE id_tarea = ?";

        $stmt = $conexion->prepare($sql);

        if (!$stmt) {
            http_response_code(500);

            echo json_encode([
                "success" => false,
                "mensaje" => "No se pudo preparar la modificación."
            ], JSON_UNESCAPED_UNICODE);

            $conexion->close();
            exit;
        }

        $idTarea = (int)$idTarea;

        $stmt->bind_param(
            "ssssi",
            $nombre,
            $descripcion,
            $prioridad,
            $categoria,
            $idTarea
        );

        $mensajeExito = "Tarea modificada correctamente.";

    } else {

        // CREAR UNA TAREA NUEVA
        $sql = "INSERT INTO TAREAS (
                    nombre,
                    descripcion,
                    prioridad,
                    categoria
                )
                VALUES (?, ?, ?, ?)";

        $stmt = $conexion->prepare($sql);

        if (!$stmt) {
            http_response_code(500);

            echo json_encode([
                "success" => false,
                "mensaje" => "No se pudo preparar la creación."
            ], JSON_UNESCAPED_UNICODE);

            $conexion->close();
            exit;
        }

        $stmt->bind_param(
            "ssss",
            $nombre,
            $descripcion,
            $prioridad,
            $categoria
        );

        $mensajeExito = "Tarea creada correctamente.";
    }

    if ($stmt->execute()) {

        echo json_encode([
            "success" => true,
            "mensaje" => $mensajeExito,
            "id_tarea" => $idTarea ?? $stmt->insert_id
        ], JSON_UNESCAPED_UNICODE);

    } else {

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "mensaje" => "No se pudo guardar la tarea."
        ], JSON_UNESCAPED_UNICODE);

    }

    $stmt->close();
    $conexion->close();
    exit;
}

// MÉTODO NO PERMITIDO
http_response_code(405);

echo json_encode([
    "success" => false,
    "mensaje" => "Método no permitido."
], JSON_UNESCAPED_UNICODE);

$conexion->close();

?>
