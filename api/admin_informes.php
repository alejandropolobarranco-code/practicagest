
<?php

header("Content-Type: application/json; charset=utf-8");

require_once "conexion.php";

function obtenerTotal($conexion, $sql) {
    $resultado = $conexion->query($sql);

    if (!$resultado) {
        throw new Exception($conexion->error);
    }

    $fila = $resultado->fetch_assoc();

    return (int) $fila["total"];
}

try {
    $informes = [];

    // Total de becarios.
    $informes["total_becarios"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total FROM becarios"
    );

    // Becarios activos.
    $informes["becarios_activos"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total
         FROM becarios
         WHERE LOWER(estado) = 'activo'"
    );

    // Becarios finalizados.
    $informes["becarios_finalizados"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total
         FROM becarios
         WHERE LOWER(estado) = 'finalizado'"
    );

    // Total de tareas disponibles.
    $informes["total_tareas"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total FROM tareas"
    );

    // Total de asignaciones.
    $informes["total_asignaciones"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total FROM asignaciones"
    );

    // Asignaciones pendientes.
    $informes["asignaciones_pendientes"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total
         FROM asignaciones
         WHERE LOWER(estado) LIKE '%pendiente%'"
    );

    // Asignaciones en curso.
    $informes["asignaciones_en_curso"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total
         FROM asignaciones
         WHERE LOWER(estado) LIKE '%curso%'
            OR LOWER(estado) LIKE '%progreso%'"
    );

    // Asignaciones completadas.
    $informes["asignaciones_completadas"] = obtenerTotal(
        $conexion,
        "SELECT COUNT(*) AS total
         FROM asignaciones
         WHERE LOWER(estado) LIKE '%complet%'"
    );

    // Listado detallado de todas las asignaciones.
    $sql = "
        SELECT
            A.id_asignacion,
            B.nombre AS nombre_becario,
            B.apellidos AS apellidos_becario,
            T.nombre AS nombre_tarea,
            A.fecha_asignacion,
            A.fecha_inicio,
            A.fecha_fin,
            A.estado,
            A.observaciones
        FROM asignaciones A
        INNER JOIN becarios B
            ON A.id_becario = B.id_becario
        INNER JOIN tareas T
            ON A.id_tarea = T.id_tarea
        ORDER BY B.apellidos ASC, B.nombre ASC
    ";

    $resultado = $conexion->query($sql);

    if (!$resultado) {
        throw new Exception($conexion->error);
    }

    $informes["detalle_asignaciones"] = [];

    while ($fila = $resultado->fetch_assoc()) {
        $informes["detalle_asignaciones"][] = $fila;
    }

    echo json_encode(
        $informes,
        JSON_UNESCAPED_UNICODE
    );

} catch (Throwable $error) {
    error_log("Error en informes: " . $error->getMessage());

    http_response_code(500);

    echo json_encode([
        "error" => "No se pudieron generar los informes."
    ], JSON_UNESCAPED_UNICODE);
}

$conexion->close();
?>
