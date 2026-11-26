<?php

namespace App\Controller;

use App\Entity\Becario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class BecarioController
{
    #[Route('/api/becarios', name: 'api_becarios_listar', methods: ['GET'])]
    public function listar(EntityManagerInterface $entityManager): JsonResponse
    {
        $becarios = $entityManager
            ->getRepository(Becario::class)
            ->findAll();

        $resultado = [];

        foreach ($becarios as $becario) {
            $resultado[] = [
                'id_becario' => $becario->getIdBecario(),
                'nombre' => $becario->getNombre(),
                'apellidos' => $becario->getApellidos(),
                'correo_electronico' => $becario->getCorreoElectronico(),
                'telefono' => $becario->getTelefono(),
                'especialidad_cursada' => $becario->getEspecialidadCursada(),
                'centro_educativo' => $becario->getCentroEducativo(),
                'expectativas' => $becario->getExpectativas(),
                'fecha_inicio' => $becario->getFechaInicio()?->format('Y-m-d'),
                'fecha_fin' => $becario->getFechaFin()?->format('Y-m-d'),
                'estado' => $becario->getEstado(),
                'responsable' => $becario->getResponsable()
            ];
        }

        return new JsonResponse($resultado);
    }

    #[Route('/api/becarios/{id}', name: 'api_becarios_detalle', methods: ['GET'])]
public function detalle(
    int $id,
    EntityManagerInterface $entityManager
): JsonResponse {
    $becario = $entityManager
        ->getRepository(Becario::class)
        ->find($id);

    if (!$becario) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Becario no encontrado.'
        ], 404);
    }

    return new JsonResponse([
        'id_becario' => $becario->getIdBecario(),
        'nombre' => $becario->getNombre(),
        'apellidos' => $becario->getApellidos(),
        'correo_electronico' => $becario->getCorreoElectronico(),
        'telefono' => $becario->getTelefono(),
        'especialidad_cursada' => $becario->getEspecialidadCursada(),
        'centro_educativo' => $becario->getCentroEducativo(),
        'expectativas' => $becario->getExpectativas(),
        'fecha_inicio' => $becario->getFechaInicio()?->format('Y-m-d'),
        'fecha_fin' => $becario->getFechaFin()?->format('Y-m-d'),
        'estado' => $becario->getEstado(),
        'responsable' => $becario->getResponsable()
    ]);
}

#[Route('/api/becarios', name: 'api_becarios_crear', methods: ['POST'])]
public function crear(
    Request $request,
    EntityManagerInterface $entityManager
): JsonResponse {

    $datos = json_decode($request->getContent(), true);

    // Comprobar que el JSON recibido es válido.
    if (!is_array($datos)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Los datos enviados no son válidos.'
        ], 400);
    }

    // Comprobar los campos obligatorios.
    $nombre = is_string($datos['nombre'] ?? null) ? trim($datos['nombre']) : '';
    $apellidos = is_string($datos['apellidos'] ?? null) ? trim($datos['apellidos']) : '';
    $estado = is_string($datos['estado'] ?? null) ? strtolower(trim($datos['estado'])) : '';

    if ($nombre === '' || $apellidos === '' || $estado === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Nombre, apellidos y estado son obligatorios.'
        ], 400);
    }

    $estadosValidos = ['activo', 'finalizado', 'pendiente', 'baja', 'suspendido'];

    if (!in_array($estado, $estadosValidos, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El estado debe ser activo, finalizado, pendiente, suspendido o baja.'
        ], 400);
    }

    // Crear el nuevo becario.
        $becario = new Becario();

        $becario->setNombre($nombre);
        $becario->setApellidos($apellidos);
        $becario->setEstado($estado);

      

    // Validar los campos opcionales.
    $camposTexto = [
        'correo_electronico',
        'telefono',
        'especialidad_cursada',
        'centro_educativo',
        'expectativas',
        'responsable'
    ];

    $longitudesMaximas = [
        'correo_electronico' => 254,
        'telefono' => 30,
        'especialidad_cursada' => 100,
        'centro_educativo' => 150,
        'responsable' => 150
    ];
    
    foreach ($camposTexto as $campo) {
        if (
            isset($datos[$campo]) &&
            !is_string($datos[$campo])
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => "El campo $campo debe ser texto o null."
            ], 400);
        }
    
        if (
            isset($datos[$campo]) &&
            isset($longitudesMaximas[$campo]) &&
            mb_strlen($datos[$campo]) > $longitudesMaximas[$campo]
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => "El campo $campo supera la longitud máxima permitida de {$longitudesMaximas[$campo]} caracteres."
            ], 400);
        }
    }

    // Validar el formato del correo electrónico.
    $correo = trim($datos['correo_electronico'] ?? '');

    if ($correo !== '' && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El correo electrónico no tiene un formato válido.'
        ], 400);
    }

    // Actualizar los campos opcionales.
    $becario->setCorreoElectronico($correo !== '' ? $correo : null);
    $becario->setTelefono($datos['telefono'] ?? null);
    $becario->setEspecialidadCursada($datos['especialidad_cursada'] ?? null);
    $becario->setCentroEducativo($datos['centro_educativo'] ?? null);
    $becario->setExpectativas($datos['expectativas'] ?? null);
    $becario->setResponsable($datos['responsable'] ?? null);

       // Validar y convertir las fechas recibidas.
       try {
        $fechaInicio = $datos['fecha_inicio'] ?? null;
        $fechaFin = $datos['fecha_fin'] ?? null;

        if ($fechaInicio !== null && $fechaInicio !== '') {
            if (!is_string($fechaInicio)) {
                throw new \Exception();
            }

            $fecha = \DateTime::createFromFormat('!Y-m-d', $fechaInicio);
            $errores = \DateTime::getLastErrors();

            if (
                !$fecha ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fecha->format('Y-m-d') !== $fechaInicio
            ) {
                throw new \Exception();
            }

            $becario->setFechaInicio($fecha);
        } else {
            $becario->setFechaInicio(null);
        }

        if ($fechaFin !== null && $fechaFin !== '') {
            if (!is_string($fechaFin)) {
                throw new \Exception();
            }

            $fecha = \DateTime::createFromFormat('!Y-m-d', $fechaFin);
            $errores = \DateTime::getLastErrors();

            if (
                !$fecha ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fecha->format('Y-m-d') !== $fechaFin
            ) {
                throw new \Exception();
            }

            $becario->setFechaFin($fecha);
        } else {
            $becario->setFechaFin(null);
        }
        if (
            $fechaInicio !== null &&
            $fechaFin !== null &&
            $fechaFin < $fechaInicio
        ) {
            throw new \Exception();
        }
    } catch (\Exception $e) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El formato de las fechas no es válido. Utiliza AAAA-MM-DD.'
        ], 400);
    }

    // Guardar en la base de datos.
    $entityManager->persist($becario);
    $entityManager->flush();

    return new JsonResponse([
        'success' => true,
        'mensaje' => 'Becario creado correctamente.',
        'id_becario' => $becario->getIdBecario()
    ], 201);
}

#[Route('/api/becarios/{id}', name: 'api_becarios_actualizar', methods: ['PUT'])]
public function actualizar(
    int $id,
    Request $request,
    EntityManagerInterface $entityManager
): JsonResponse {

    // Buscar el becario.
    $becario = $entityManager
        ->getRepository(Becario::class)
        ->find($id);

    if (!$becario) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Becario no encontrado.'
        ], 404);
    }

    // Leer los datos recibidos.
    $datos = json_decode($request->getContent(), true);

    if (!is_array($datos)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Los datos enviados no son válidos.'
        ], 400);
    }

    // Comprobar los campos obligatorios.
    $nombre = is_string($datos['nombre'] ?? null) ? trim($datos['nombre']) : '';
    $apellidos = is_string($datos['apellidos'] ?? null) ? trim($datos['apellidos']) : '';
    $estado = is_string($datos['estado'] ?? null) ? strtolower(trim($datos['estado'])) : '';

    if ($nombre === '' || $apellidos === '' || $estado === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Nombre, apellidos y estado son obligatorios.'
        ], 400);
    }

    $estadosValidos = ['activo', 'finalizado', 'pendiente', 'baja', 'suspendido'];

    if (!in_array($estado, $estadosValidos, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El estado debe ser activo, finalizado, pendiente, suspendido o baja.'
        ], 400);
    }
    // Validar los campos opcionales.
$camposTexto = [
    'correo_electronico',
    'telefono',
    'especialidad_cursada',
    'centro_educativo',
    'expectativas',
    'responsable'
];

$longitudesMaximas = [
    'correo_electronico' => 254,
    'telefono' => 30,
    'especialidad_cursada' => 100,
    'centro_educativo' => 150,
    'responsable' => 150
];

foreach ($camposTexto as $campo) {
    if (
        isset($datos[$campo]) &&
        !is_string($datos[$campo])
    ) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => "El campo $campo debe ser texto o null."
        ], 400);
    }

    if (
        isset($datos[$campo]) &&
        isset($longitudesMaximas[$campo]) &&
        mb_strlen($datos[$campo]) > $longitudesMaximas[$campo]
    ) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => "El campo $campo supera la longitud máxima permitida de {$longitudesMaximas[$campo]} caracteres."
        ], 400);
    }
}

// Validar el correo electrónico.
$correo = trim($datos['correo_electronico'] ?? '');

if ($correo !== '' && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    return new JsonResponse([
        'success' => false,
        'mensaje' => 'El correo electrónico no tiene un formato válido.'
    ], 400);
}
     // Validar las fechas.
     try {
        $fechaInicio = $datos['fecha_inicio'] ?? null;
        $fechaFin = $datos['fecha_fin'] ?? null;

        if ($fechaInicio !== null && $fechaInicio !== '') {
            if (!is_string($fechaInicio)) {
                throw new \Exception();
            }

            $fechaInicio = \DateTime::createFromFormat('!Y-m-d', $fechaInicio);
            $errores = \DateTime::getLastErrors();

            if (
                !$fechaInicio ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fechaInicio->format('Y-m-d') !== $datos['fecha_inicio']
            ) {
                throw new \Exception();
            }
        } else {
            $fechaInicio = null;
        }

        if ($fechaFin !== null && $fechaFin !== '') {
            if (!is_string($fechaFin)) {
                throw new \Exception();
            }

            $fechaFin = \DateTime::createFromFormat('!Y-m-d', $fechaFin);
            $errores = \DateTime::getLastErrors();

            if (
                !$fechaFin ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fechaFin->format('Y-m-d') !== $datos['fecha_fin']
            ) {
                throw new \Exception();
            }
        } else {
            $fechaFin = null;
        }
        if (
            $fechaInicio !== null &&
            $fechaFin !== null &&
            $fechaFin < $fechaInicio
        ) {
            throw new \Exception();
        }
    } catch (\Exception $e) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El formato de las fechas no es válido. Utiliza AAAA-MM-DD.'
        ], 400);
    }

    // Actualizar los datos.
    $becario->setNombre($nombre);
    $becario->setApellidos($apellidos);
    $becario->setEstado($estado);

    // Actualizar los campos opcionales.
    $becario->setCorreoElectronico($correo !== '' ? $correo : null);
    $becario->setTelefono($datos['telefono'] ?? null);
    $becario->setEspecialidadCursada($datos['especialidad_cursada'] ?? null);
    $becario->setCentroEducativo($datos['centro_educativo'] ?? null);
    $becario->setExpectativas($datos['expectativas'] ?? null);
    $becario->setResponsable($datos['responsable'] ?? null);

    $becario->setFechaInicio($fechaInicio);
    $becario->setFechaFin($fechaFin);

    // Guardar los cambios.
    $entityManager->flush();

    return new JsonResponse([
        'success' => true,
        'mensaje' => 'Becario actualizado correctamente.',
        'id_becario' => $becario->getIdBecario()
    ]);
}
}