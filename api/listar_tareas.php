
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

$id_becario = $_GET["id_becario"] ?? null;

if (!is_numeric($id_becario) || (int)$id_becario <= 0) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "Debes indicar un becario válido."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$id_becario = (int)$id_becario;

$sql = "SELECT
            A.id_asignacion,
            A.id_becario,
            A.id_tarea,
            T.nombre,
            T.descripcion,
            T.prioridad,
            T.categoria,
            A.fecha_asignacion,
            A.fecha_inicio,
            A.fecha_fin,
            A.estado,
            A.observaciones
        FROM ASIGNACIONES A
        INNER JOIN TAREAS T
            ON A.id_tarea = T.id_tarea
        WHERE A.id_becario = ?
        ORDER BY A.fecha_asignacion DESC";

$stmt = $conexion->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al preparar la consulta.",
        "detalle" => $conexion->error
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$stmt->bind_param("i", $id_becario);
$stmt->execute();

$resultado = $stmt->get_result();

$tareas = [];

while ($fila = $resultado->fetch_assoc()) {
    $tareas[] = $fila;
}

echo json_encode([
    "success" => true,
    "tareas" => $tareas
], JSON_UNESCAPED_UNICODE);

$stmt->close();
$conexion->close();

?>
