<?php

namespace App\Controller;

use App\Entity\Asignacion;
use App\Entity\Becario;
use App\Entity\Tarea;
use App\Entity\Usuario;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;


class AsignacionController extends AbstractController
{
    private const ESTADOS_VALIDOS = [
        'asignada',
        'en_progreso',
        'completada',
        'cancelada',
    ];
    private function convertirFecha($fecha): ?\DateTime
{
    if (!is_string($fecha) || trim($fecha) === '') {
        return null;
    }

    $fechaConvertida = \DateTime::createFromFormat('!Y-m-d', $fecha);

    $errores = \DateTime::getLastErrors();

    if (
        !$fechaConvertida ||
        ($errores !== false &&
            ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
        $fechaConvertida->format('Y-m-d') !== $fecha
    ) {
        return null;
    }

    return $fechaConvertida;
}

    private function prepararRespuesta(Asignacion $asignacion): array
    {
        return [
            'id_asignacion' => $asignacion->getIdAsignacion(),
            'id_becario' => $asignacion->getBecario()->getIdBecario(),
            'id_tarea' => $asignacion->getTarea()->getIdTarea(),
            'fecha_asignacion' => $asignacion->getFechaAsignacion()?->format('Y-m-d'),
            'fecha_inicio' => $asignacion->getFechaInicio()?->format('Y-m-d'),
            'fecha_fin' => $asignacion->getFechaFin()?->format('Y-m-d'),
            'estado' => $asignacion->getEstado(),
            'observaciones' => $asignacion->getObservaciones(),
        ];
    }

    #[Route('/api/becario/mis-asignaciones', name: 'api_becario_mis_asignaciones', methods: ['GET'])]
    public function listarMisAsignaciones(EntityManagerInterface $entityManager): JsonResponse
    {
        $usuario = $this->getUser();

        // Comprobar que existe un usuario autenticado y que no es administrador.
        if (!$usuario instanceof Usuario || $usuario->isEsAdmin()) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'No tienes permiso para consultar estas asignaciones.',
            ], 403);
        }

        // Obtener el becario asociado a la cuenta autenticada.
        $becario = $usuario->getBecario();

        if (!$becario) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Tu usuario no tiene ningún becario asociado.',
            ], 404);
        }

        // Consultar exclusivamente las asignaciones de este becario.
        $asignaciones = $entityManager
            ->getRepository(Asignacion::class)
            ->findBy(
                ['becario' => $becario],
                ['fechaAsignacion' => 'DESC']
            );

        $resultado = [];

        foreach ($asignaciones as $asignacion) {
            $tarea = $asignacion->getTarea();

            if (!$tarea) {
                continue;
            }

            $resultado[] = [
                'id_asignacion' => $asignacion->getIdAsignacion(),
                'fecha_asignacion' => $asignacion->getFechaAsignacion()?->format('Y-m-d'),
                'fecha_inicio' => $asignacion->getFechaInicio()?->format('Y-m-d'),
                'fecha_fin' => $asignacion->getFechaFin()?->format('Y-m-d'),
                'estado' => $asignacion->getEstado(),
                'observaciones' => $asignacion->getObservaciones(),
                'tarea' => [
                    'id_tarea' => $tarea->getIdTarea(),
                    'nombre' => $tarea->getNombre(),
                    'descripcion' => $tarea->getDescripcion(),
                    'prioridad' => $tarea->getPrioridad(),
                    'categoria' => $tarea->getCategoria(),
                ],
            ];
        }

        return new JsonResponse($resultado);
    }



    #[Route(
        '/api/becario/mis-asignaciones/{id}/estado',
        name: 'api_becario_actualizar_estado',
        methods: ['PATCH']
    )]
    public function actualizarEstadoBecario(
        int $id,
        Request $request,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $usuario = $this->getUser();

        // Solo pueden acceder los becarios autenticados.
        if (!$usuario instanceof Usuario || $usuario->isEsAdmin()) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'No tienes permiso para modificar esta asignación.',
            ], 403);
        }

        $becario = $usuario->getBecario();

        if (!$becario) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Tu usuario no tiene ningún becario asociado.',
            ], 404);
        }

        // Buscar exclusivamente una asignación perteneciente al becario.
        $asignacion = $entityManager
            ->getRepository(Asignacion::class)
            ->findOneBy([
                'idAsignacion' => $id,
                'becario' => $becario,
            ]);

        if (!$asignacion) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Asignación no encontrada.',
            ], 404);
        }

        $datos = json_decode($request->getContent(), true);

        // Solo se admite el campo estado.
        if (
            !is_array($datos) ||
            count($datos) !== 1 ||
            !array_key_exists('estado', $datos) ||
            !is_string($datos['estado'])
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.',
            ], 400);
        }

        $estadoNuevo = strtolower(trim($datos['estado']));
        $estadoActual = $asignacion->getEstado();

        // Definir las transiciones permitidas para el becario.
        $transicionesPermitidas = [
            'asignada' => ['en_progreso', 'completada'],
            'en_progreso' => ['completada'],
        ];

        if (
            !isset($transicionesPermitidas[$estadoActual]) ||
            !in_array($estadoNuevo, $transicionesPermitidas[$estadoActual], true)
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'No puedes realizar ese cambio de estado en esta asignación.',
            ], 403);
        }

        $asignacion->setEstado($estadoNuevo);

        $entityManager->flush();

        $mensajes = [
            'en_progreso' => 'La tarea se ha marcado como iniciada.',
            'completada' => 'La tarea se ha marcado como finalizada.',
        ];

        return new JsonResponse([
            'success' => true,
            'mensaje' => $mensajes[$estadoNuevo],
            'estado' => $estadoNuevo,
        ]);
    }



    #[Route('/api/asignaciones', name: 'api_asignaciones_listar', methods: ['GET'])]
    public function listar(EntityManagerInterface $entityManager): JsonResponse
    {
        $asignaciones = $entityManager->getRepository(Asignacion::class)->findAll();

        $resultado = [];

        foreach ($asignaciones as $asignacion) {
            $resultado[] = $this->prepararRespuesta($asignacion);
        }

        return new JsonResponse($resultado);
    }

    #[Route('/api/asignaciones/{id}', name: 'api_asignaciones_detalle', methods: ['GET'])]
    public function detalle(int $id, EntityManagerInterface $entityManager): JsonResponse
    {
        $asignacion = $entityManager->getRepository(Asignacion::class)->find($id);

        if (!$asignacion) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Asignación no encontrada.',
            ], 404);
        }

        return new JsonResponse($this->prepararRespuesta($asignacion));
    }

    #[Route('/api/asignaciones', name: 'api_asignaciones_crear', methods: ['POST'])]
    public function crear(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.',
            ], 400);
        }

        $idBecario = filter_var($datos['id_becario'] ?? null, FILTER_VALIDATE_INT);
        $idTarea = filter_var($datos['id_tarea'] ?? null, FILTER_VALIDATE_INT);

        $estadoRecibido = $datos['estado'] ?? null;

        if (!is_string($estadoRecibido)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El estado debe ser un texto válido.',
            ], 400);
        }

        $estado = strtolower(trim($estadoRecibido));

        if (!in_array($estado, self::ESTADOS_VALIDOS, true)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El estado indicado no es válido. Utiliza: asignada, en_progreso, completada o cancelada.',
            ], 400);
        }
        $fechaAsignacion = $this->convertirFecha($datos['fecha_asignacion'] ?? null);

        if (
            $idBecario === false || $idBecario <= 0 ||
            $idTarea === false || $idTarea <= 0 ||
            !$fechaAsignacion
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Becario, tarea, fecha de asignación y estado son obligatorios. Comprueba también el formato de la fecha (AAAA-MM-DD).',
            ], 400);
        }

        $becario = $entityManager->getRepository(Becario::class)->find($idBecario);
        $tarea = $entityManager->getRepository(Tarea::class)->find($idTarea);

        if (!$becario || !$tarea) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El becario o la tarea indicada no existen.',
            ], 404);
        }

        $fechaInicio = null;
        if (($datos['fecha_inicio'] ?? null) !== null && $datos['fecha_inicio'] !== '') {
            $fechaInicio = $this->convertirFecha($datos['fecha_inicio']);

            if (!$fechaInicio) {
                return new JsonResponse([
                    'success' => false,
                    'mensaje' => 'La fecha de inicio no es válida. Utiliza AAAA-MM-DD.',
                ], 400);
            }
        }

        $fechaFin = null;
        if (($datos['fecha_fin'] ?? null) !== null && $datos['fecha_fin'] !== '') {
            $fechaFin = $this->convertirFecha($datos['fecha_fin']);

            if (!$fechaFin) {
                return new JsonResponse([
                    'success' => false,
                    'mensaje' => 'La fecha de fin no es válida. Utiliza AAAA-MM-DD.',
                ], 400);
            }
        }

        // Comprobar que la fecha de fin no sea anterior a la de inicio.
        if ($fechaInicio && $fechaFin && $fechaFin < $fechaInicio) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La fecha de fin no puede ser anterior a la fecha de inicio.',
            ], 400);
        }

        // Validar las observaciones.
        $observaciones = $datos['observaciones'] ?? null;

        if ($observaciones !== null && !is_string($observaciones)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Las observaciones deben ser un texto o null.',
            ], 400);
        }

        $asignacion = new Asignacion();

        $asignacion->setBecario($becario);
        $asignacion->setTarea($tarea);
        $asignacion->setFechaAsignacion($fechaAsignacion);
        $asignacion->setFechaInicio($fechaInicio);
        $asignacion->setFechaFin($fechaFin);
        $asignacion->setEstado($estado);
        $asignacion->setObservaciones($observaciones);

        $entityManager->persist($asignacion);
        $entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'Asignación creada correctamente.',
            'id_asignacion' => $asignacion->getIdAsignacion(),
        ], 201);
    }

    #[Route('/api/asignaciones/{id}', name: 'api_asignaciones_actualizar', methods: ['PUT'])]
    public function actualizar(int $id, Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $asignacion = $entityManager->getRepository(Asignacion::class)->find($id);

        if (!$asignacion) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Asignación no encontrada.',
            ], 404);
        }

        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.',
            ], 400);
        }

        $idBecario = filter_var($datos['id_becario'] ?? null, FILTER_VALIDATE_INT);
        $idTarea = filter_var($datos['id_tarea'] ?? null, FILTER_VALIDATE_INT);

        $estadoRecibido = $datos['estado'] ?? null  ;

        if (!is_string($estadoRecibido)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El estado debe ser un texto válido.',
            ], 400);
        }

        $estado = strtolower(trim($estadoRecibido));

        if (!in_array($estado, self::ESTADOS_VALIDOS, true)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El estado indicado no es válido. Utiliza: asignada, en_progreso, completada o cancelada.',
            ], 400);
        }
        $fechaAsignacion = $this->convertirFecha($datos['fecha_asignacion'] ?? null);

        if (
            $idBecario === false || $idBecario <= 0 ||
            $idTarea === false || $idTarea <= 0 ||
            !$fechaAsignacion
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Becario, tarea, fecha de asignación y estado son obligatorios. Comprueba también el formato de la fecha (AAAA-MM-DD).',
            ], 400);
        }

        $becario = $entityManager->getRepository(Becario::class)->find($idBecario);
        $tarea = $entityManager->getRepository(Tarea::class)->find($idTarea);

        if (!$becario || !$tarea) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El becario o la tarea indicada no existen.',
            ], 404);
        }

        $fechaInicio = null;
        if (($datos['fecha_inicio'] ?? null) !== null && $datos['fecha_inicio'] !== '') {
            $fechaInicio = $this->convertirFecha($datos['fecha_inicio']);

            if (!$fechaInicio) {
                return new JsonResponse([
                    'success' => false,
                    'mensaje' => 'La fecha de inicio no es válida. Utiliza AAAA-MM-DD.',
                ], 400);
            }
        }

        $fechaFin = null;
        if (($datos['fecha_fin'] ?? null) !== null && $datos['fecha_fin'] !== '') {
        $fechaFin = $this->convertirFecha($datos['fecha_fin']);

        if (!$fechaFin) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La fecha de fin no es válida. Utiliza AAAA-MM-DD.',
            ], 400);
        }
        }

        // Comprobar que la fecha de fin no sea anterior a la de inicio.
        if ($fechaInicio && $fechaFin && $fechaFin < $fechaInicio) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La fecha de fin no puede ser anterior a la fecha de inicio.',
        ], 400);
        }

        // Validar las observaciones.
        $observaciones = $datos['observaciones'] ?? null;

        if ($observaciones !== null && !is_string($observaciones)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Las observaciones deben ser un texto o null.',
        ], 400);
        }

        $asignacion->setBecario($becario);
        $asignacion->setTarea($tarea);
        $asignacion->setFechaAsignacion($fechaAsignacion);
        $asignacion->setFechaInicio($fechaInicio);
        $asignacion->setFechaFin($fechaFin);
        $asignacion->setEstado($estado);
        $asignacion->setObservaciones($observaciones);

        $entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'Asignación actualizada correctamente.',
            'id_asignacion' => $asignacion->getIdAsignacion(),
        ]);
    }
}
