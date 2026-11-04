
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
// Acepta tanto JSON como datos de formulario.
$datos = json_decode(file_get_contents("php://input"), true);

if (!is_array($datos)) {
    $datos = $_POST;
}

$nombre = trim($datos["nombre"] ?? "");
$correo = trim($datos["correo_electronico"] ?? "");

// Comprobar que se han recibido los datos.
if ($nombre === "" || $correo === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "mensaje" => "Debes introducir el nombre y el correo electrónico."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

/*
|--------------------------------------------------------------------------
| 1. COMPROBAR SI ES EL ADMINISTRADOR
|--------------------------------------------------------------------------
*/

if ($nombre === "admin" && $correo === "admin@gmail.com") {

    echo json_encode([
        "success" => true,
        "tipo" => "admin",
        "mensaje" => "Acceso de administrador correcto."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

/*
|--------------------------------------------------------------------------
| 2. SI NO ES ADMIN, BUSCAR AL BECARIO EN LA BASE DE DATOS
|--------------------------------------------------------------------------
*/

$sql = "SELECT id_becario, nombre, apellidos, correo_electronico
        FROM BECARIOS
        WHERE nombre = ? AND correo_electronico = ?";

$stmt = $conexion->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al preparar la consulta."
    ], JSON_UNESCAPED_UNICODE);

    $conexion->close();
    exit;
}

$stmt->bind_param("ss", $nombre, $correo);
$stmt->execute();

$resultado = $stmt->get_result();

if ($becario = $resultado->fetch_assoc()) {

    echo json_encode([
        "success" => true,
        "tipo" => "becario",
        "mensaje" => "Becario encontrado.",
        "becario" => $becario
    ], JSON_UNESCAPED_UNICODE);

} else {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "mensaje" => "No se ha encontrado ningún usuario con esos datos."
    ], JSON_UNESCAPED_UNICODE);

}

$stmt->close();
$conexion->close();

?>
