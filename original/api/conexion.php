<?php

$host = "localhost";
$usuario = "root";
$password = "";
$base_datos = "gestion_practicas";

$conexion = new mysqli(
    $host,
    $usuario,
    $password,
    $base_datos
);

if ($conexion->connect_error) {
    error_log("Error de conexión: " . $conexion->connect_error);
    http_response_code(500);
    exit("Error al conectar con la base de datos.");
}

$conexion->set_charset("utf8mb4");

?>