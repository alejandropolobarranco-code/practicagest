
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "conexion.php";

// Este endpoint solo permite peticiones POST.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "mensaje" => "Método no permitido. Utiliza POST."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Recibir los datos enviados por JavaScript.
$datos = json_decode(file_get_contents("php://input"), true);

if (!is_array($datos)) {
    $datos = $_POST;
}

$id_asignacion = $datos["id_asignacion"] ?? null;
$estado = trim($datos["estado"] ?? "");
$observaciones = trim($datos["observaciones"] ?? "");

// Comprobar que se han recibido los datos obligatorios.
if (
    !is_numeric($id_asignacion) ||
    (int)$id_asignacion <= 0 ||
    $estado === ""
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "Debes indicar una asignación válida y su estado."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Actualizar el estado y la observación de la asignación.
$sql = "UPDATE ASIGNACIONES
        SET estado = ?, observaciones = ?
        WHERE id_asignacion = ?";

$stmt = $conexion->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al preparar la consulta."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$id_asignacion = (int)$id_asignacion;

$stmt->bind_param(
    "ssi",
    $estado,
    $observaciones,
    $id_asignacion
);

if (!$stmt->execute()) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "No se ha podido actualizar la asignación."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if ($stmt->affected_rows > 0) {

    echo json_encode([
        "success" => true,
        "mensaje" => "Asignación actualizada correctamente."
    ], JSON_UNESCAPED_UNICODE);

} else {

    // Puede que la asignación no exista o que los datos ya fueran iguales.
    echo json_encode([
        "success" => true,
        "mensaje" => "La asignación existe o ya tenía esos datos."
    ], JSON_UNESCAPED_UNICODE);

}

$stmt->close();
$conexion->close();

?>
