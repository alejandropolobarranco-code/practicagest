
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "mensaje" => "Método no permitido. Utiliza POST."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$datos = json_decode(file_get_contents("php://input"), true);

if (!is_array($datos)) {
    $datos = $_POST;
}

$idBecario = $datos["id_becario"] ?? null;
$idTarea = $datos["id_tarea"] ?? null;

$fechaAsignacion = trim($datos["fecha_asignacion"] ?? "");
$fechaInicio = trim($datos["fecha_inicio"] ?? "");
$fechaFin = trim($datos["fecha_fin"] ?? "");

$estado = trim($datos["estado"] ?? "Pendiente");
$observaciones = trim($datos["observaciones"] ?? "");

// Validar los identificadores.
if (
    !is_numeric($idBecario) ||
    (int)$idBecario <= 0 ||
    !is_numeric($idTarea) ||
    (int)$idTarea <= 0
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "Debes seleccionar un becario y una tarea válidos."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

// Comprobar que una fecha tiene el formato correcto.
function fechaValida($fecha) {

    $formato = DateTime::createFromFormat("!Y-m-d", $fecha);

    return $formato && $formato->format("Y-m-d") === $fecha;
}

// La fecha de asignación y la fecha de inicio son obligatorias.
if (
    !fechaValida($fechaAsignacion) ||
    !fechaValida($fechaInicio)
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "La fecha de asignación y la fecha de inicio son obligatorias y deben ser válidas."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

// La fecha de fin es opcional.
if ($fechaFin !== "" && !fechaValida($fechaFin)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "La fecha de fin introducida no es válida."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

// Si hay fecha de fin, no puede ser anterior a la fecha de inicio.
if ($fechaFin !== "" && $fechaFin < $fechaInicio) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "La fecha de fin no puede ser anterior a la fecha de inicio."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

// Convertir la fecha vacía en NULL para MySQL.
if ($fechaFin === "") {
    $fechaFin = null;
}

if ($estado === "") {
    $estado = "Pendiente";
}

// Crear la asignación.
$sql = "INSERT INTO ASIGNACIONES (
            id_becario,
            id_tarea,
            fecha_asignacion,
            fecha_inicio,
            fecha_fin,
            estado,
            observaciones
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = $conexion->prepare($sql);

if (!$stmt) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al preparar la creación de la asignación."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

$idBecario = (int)$idBecario;
$idTarea = (int)$idTarea;

$stmt->bind_param(
    "iisssss",
    $idBecario,
    $idTarea,
    $fechaAsignacion,
    $fechaInicio,
    $fechaFin,
    $estado,
    $observaciones
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "mensaje" => "Asignación creada correctamente.",
        "id_asignacion" => $stmt->insert_id
    ], JSON_UNESCAPED_UNICODE);

} else {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "No se ha podido crear la asignación."
    ], JSON_UNESCAPED_UNICODE);

}

$stmt->close();
$conexion->close();

?>
