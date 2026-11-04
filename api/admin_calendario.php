
<?php

header("Content-Type: application/json; charset=utf-8");

require_once "conexion.php";

$sql = "
    SELECT
        A.id_asignacion,
        A.id_becario,
        A.id_tarea,
        A.fecha_asignacion,
        A.fecha_inicio,
        A.fecha_fin,
        A.estado,
        A.observaciones,
        B.nombre AS nombre_becario,
        B.apellidos AS apellidos_becario,
        T.nombre AS nombre_tarea,
        T.prioridad AS prioridad_tarea
    FROM asignaciones A
    INNER JOIN becarios B
        ON A.id_becario = B.id_becario
    INNER JOIN tareas T
        ON A.id_tarea = T.id_tarea
    ORDER BY A.fecha_inicio ASC
";

$resultado = $conexion->query($sql);

if (!$resultado) {
    error_log("Error al consultar el calendario: " . $conexion->error);
    http_response_code(500);

    echo json_encode([
        "error" => "No se pudieron cargar las asignaciones."
    ]);

    $conexion->close();
    exit;
}

$asignaciones = [];

while ($fila = $resultado->fetch_assoc()) {
    $asignaciones[] = $fila;
}

echo json_encode(
    $asignaciones,
    JSON_UNESCAPED_UNICODE
);

$conexion->close();
?>
