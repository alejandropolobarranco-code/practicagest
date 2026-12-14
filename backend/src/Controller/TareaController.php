<?php

namespace App\Controller;

use App\Entity\Tarea;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

class TareaController
{
    #[Route('/api/tareas', name: 'api_tareas_listar', methods: ['GET'])]
    public function listar(EntityManagerInterface $entityManager): JsonResponse
    {
        $tareas = $entityManager->getRepository(Tarea::class)->findAll();

        $resultado = [];

        foreach ($tareas as $tarea) {
            $resultado[] = [
                'id_tarea' => $tarea->getIdTarea(),
                'nombre' => $tarea->getNombre(),
                'descripcion' => $tarea->getDescripcion(),
                'prioridad' => $tarea->getPrioridad(),
                'categoria' => $tarea->getCategoria(),
            ];
        }

        return new JsonResponse($resultado);
    }

    #[Route('/api/tareas/{id}', name: 'api_tareas_detalle', methods: ['GET'])]
    public function detalle(int $id, EntityManagerInterface $entityManager): JsonResponse
    {
        $tarea = $entityManager->getRepository(Tarea::class)->find($id);

        if (!$tarea) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Tarea no encontrada.',
            ], 404);
        }

        return new JsonResponse([
            'id_tarea' => $tarea->getIdTarea(),
            'nombre' => $tarea->getNombre(),
            'descripcion' => $tarea->getDescripcion(),
            'prioridad' => $tarea->getPrioridad(),
            'categoria' => $tarea->getCategoria(),
        ]);
    }

    #[Route('/api/tareas', name: 'api_tareas_crear', methods: ['POST'])]
    public function crear(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.',
            ], 400);
        }

        $nombre = is_string($datos['nombre'] ?? null)
    ? trim($datos['nombre'])
    : '';

    $prioridad = is_string($datos['prioridad'] ?? null)
        ? strtolower(trim($datos['prioridad']))
        : '';

    if ($nombre === '' || $prioridad === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El nombre y la prioridad son obligatorios.',
        ], 400);
    }

    // Validar longitud del nombre.
    if (mb_strlen($nombre) > 150) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El nombre no puede superar los 150 caracteres.',
        ], 400);
    }

    // Validar prioridad.
    $prioridadesValidas = ['alta', 'media', 'baja'];

    if (!in_array($prioridad, $prioridadesValidas, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La prioridad debe ser alta, media o baja.',
        ], 400);
    }

    // Validar descripción.
    if (
        isset($datos['descripcion']) &&
        !is_string($datos['descripcion'])
    ) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La descripción debe ser texto o null.',
        ], 400);
    }

            // Validar categoría.
        $categoria = is_string($datos['categoria'] ?? null)
        ? trim($datos['categoria'])
        : '';

        $categoriasValidas = [
        'Redes',
        'Sistemas',
        'Bases de datos',
        'Desarrollo web',
        'Soporte técnico',
        'Comunicaciones',
        'Hardware',
        ];

        if ($categoria === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La categoría es obligatoria.',
        ], 400);
        }

        if (!in_array($categoria, $categoriasValidas, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La categoría seleccionada no es válida.',
        ], 400);
    }

        $tarea = new Tarea();

        $tarea->setNombre($nombre);
        $tarea->setDescripcion($datos['descripcion'] ?? null);
        $tarea->setPrioridad($prioridad);
        $tarea->setCategoria($categoria);

        $entityManager->persist($tarea);
        $entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'Tarea creada correctamente.',
            'id_tarea' => $tarea->getIdTarea(),
        ], 201);
    }

    #[Route('/api/tareas/{id}', name: 'api_tareas_actualizar', methods: ['PUT'])]
    public function actualizar(int $id, Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $tarea = $entityManager->getRepository(Tarea::class)->find($id);

        if (!$tarea) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Tarea no encontrada.',
            ], 404);
        }

        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.',
            ], 400);
        }

        $nombre = is_string($datos['nombre'] ?? null)
    ? trim($datos['nombre'])
    : '';

    $prioridad = is_string($datos['prioridad'] ?? null)
        ? strtolower(trim($datos['prioridad']))
        : '';

    if ($nombre === '' || $prioridad === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El nombre y la prioridad son obligatorios.',
        ], 400);
    }

    // Validar longitud del nombre.
    if (mb_strlen($nombre) > 150) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El nombre no puede superar los 150 caracteres.',
        ], 400);
    }

    // Validar prioridad.
    $prioridadesValidas = ['alta', 'media', 'baja'];

    if (!in_array($prioridad, $prioridadesValidas, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La prioridad debe ser alta, media o baja.',
        ], 400);
    }

    // Validar descripción.
    if (
        isset($datos['descripcion']) &&
        !is_string($datos['descripcion'])
    ) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La descripción debe ser texto o null.',
        ], 400);
    }

    // Validar categoría.
        $categoria = is_string($datos['categoria'] ?? null)
        ? trim($datos['categoria'])
        : '';

        $categoriasValidas = [
        'Redes',
        'Sistemas',
        'Bases de datos',
        'Desarrollo web',
        'Soporte técnico',
        'Comunicaciones',
        'Hardware',
        ];

        if ($categoria === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La categoría es obligatoria.',
        ], 400);
        }

        if (!in_array($categoria, $categoriasValidas, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'La categoría seleccionada no es válida.',
        ], 400);
        }

        $tarea->setNombre($nombre);
        $tarea->setDescripcion($datos['descripcion'] ?? null);
        $tarea->setPrioridad($prioridad);
        $tarea->setCategoria($categoria);

        $entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'Tarea actualizada correctamente.',
            'id_tarea' => $tarea->getIdTarea(),
        ]);
    }
}
