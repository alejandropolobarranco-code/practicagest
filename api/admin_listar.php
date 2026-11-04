
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "mensaje" => "Método no permitido."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Obtener los becarios.
$sqlBecarios = "SELECT
                    id_becario,
                    nombre,
                    apellidos
                FROM BECARIOS
                ORDER BY apellidos, nombre";

$resultadoBecarios = $conexion->query($sqlBecarios);

if (!$resultadoBecarios) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "No se pudieron consultar los becarios."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

$becarios = [];

while ($fila = $resultadoBecarios->fetch_assoc()) {
    $becarios[] = $fila;
}

// Obtener las tareas.
$sqlTareas = "SELECT
                  id_tarea,
                  nombre,
                  descripcion,
                  prioridad,
                  categoria
              FROM TAREAS
              ORDER BY nombre";

$resultadoTareas = $conexion->query($sqlTareas);

if (!$resultadoTareas) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "No se pudieron consultar las tareas."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

$tareas = [];

while ($fila = $resultadoTareas->fetch_assoc()) {
    $tareas[] = $fila;
}

echo json_encode([
    "success" => true,
    "becarios" => $becarios,
    "tareas" => $tareas
], JSON_UNESCAPED_UNICODE);

$conexion->close();

?>
