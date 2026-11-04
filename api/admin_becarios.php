
<?php
header('Content-Type: application/json; charset=utf-8');

require_once 'conexion.php';

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $sql = "SELECT
                id_becario,
                nombre,
                apellidos,
                correo_electronico,
                telefono,
                especialidad_cursada,
                centro_educativo,
                expectativas,
                fecha_inicio,
                fecha_fin,
                estado,
                responsable
            FROM becarios
            ORDER BY id_becario DESC";

    $resultado = $conexion->query($sql);

    if (!$resultado) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'mensaje' => 'Error al consultar los becarios.'
        ]);
        exit;
    }

    $becarios = [];

    while ($fila = $resultado->fetch_assoc()) {
        $becarios[] = $fila;
    }

    echo json_encode([
        'success' => true,
        'becarios' => $becarios
    ]);
    exit;
}

if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);

    if (!is_array($datos)) {
        $datos = $_POST;
    }

    $id = isset($datos['id_becario']) && $datos['id_becario'] !== ''
        ? (int) $datos['id_becario']
        : 0;

    $nombre = trim($datos['nombre'] ?? '');
    $apellidos = trim($datos['apellidos'] ?? '');
    $correo = trim($datos['correo_electronico'] ?? '');
    $telefono = trim($datos['telefono'] ?? '');
    $especialidad = trim($datos['especialidad_cursada'] ?? '');
    $centro = trim($datos['centro_educativo'] ?? '');
    $expectativas = trim($datos['expectativas'] ?? '');
    $fechaInicio = $datos['fecha_inicio'] ?? '';
    $fechaFin = $datos['fecha_fin'] ?? '';
    $estado = trim($datos['estado'] ?? '');
    $responsable = trim($datos['responsable'] ?? '');

    if ($nombre === '' || $apellidos === '' || $correo === '') {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'mensaje' => 'El nombre, los apellidos y el correo son obligatorios.'
        ]);
        exit;
    }

    $fechaInicio = $fechaInicio !== '' ? $fechaInicio : null;
    $fechaFin = $fechaFin !== '' ? $fechaFin : null;

    if ($fechaInicio !== null && $fechaFin !== null
        && $fechaFin < $fechaInicio) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'mensaje' => 'La fecha de fin no puede ser anterior a la de inicio.'
        ]);
        exit;
    }

    if ($id > 0) {
        $sql = "UPDATE becarios SET
                    nombre = ?,
                    apellidos = ?,
                    correo_electronico = ?,
                    telefono = ?,
                    especialidad_cursada = ?,
                    centro_educativo = ?,
                    expectativas = ?,
                    fecha_inicio = ?,
                    fecha_fin = ?,
                    estado = ?,
                    responsable = ?
                WHERE id_becario = ?";

        $stmt = $conexion->prepare($sql);

        $stmt->bind_param(
            'sssssssssssi',
            $nombre,
            $apellidos,
            $correo,
            $telefono,
            $especialidad,
            $centro,
            $expectativas,
            $fechaInicio,
            $fechaFin,
            $estado,
            $responsable,
            $id
        );
    } else {
        $sql = "INSERT INTO becarios (
                    nombre,
                    apellidos,
                    correo_electronico,
                    telefono,
                    especialidad_cursada,
                    centro_educativo,
                    expectativas,
                    fecha_inicio,
                    fecha_fin,
                    estado,
                    responsable
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        $stmt = $conexion->prepare($sql);

        $stmt->bind_param(
            'sssssssssss',
            $nombre,
            $apellidos,
            $correo,
            $telefono,
            $especialidad,
            $centro,
            $expectativas,
            $fechaInicio,
            $fechaFin,
            $estado,
            $responsable
        );
    }

    if (!$stmt) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'mensaje' => 'No se pudo preparar la consulta.'
        ]);
        exit;
    }

    if (!$stmt->execute()) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'mensaje' => 'No se pudo guardar el becario.',
            'error' => $stmt->error
        ]);
        exit;
    }

    echo json_encode([
        'success' => true,
        'mensaje' => $id > 0
            ? 'Becario actualizado correctamente.'
            : 'Becario creado correctamente.',
        'id_becario' => $id > 0 ? $id : $stmt->insert_id
    ]);
    exit;
}

http_response_code(405);
echo json_encode([
    'success' => false,
    'mensaje' => 'Método no permitido.'
]);
