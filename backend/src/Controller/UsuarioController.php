<?php

namespace App\Controller;

use App\Entity\Usuario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

#[Route('/api/usuarios')]
#[IsGranted('ROLE_ADMIN')]
class UsuarioController extends AbstractController
{
    #[Route('', name: 'api_usuarios_listar', methods: ['GET'])]
    public function listar(EntityManagerInterface $entityManager): JsonResponse
    {
        $usuarios = $entityManager
            ->getRepository(Usuario::class)
            ->findBy([], ['idUsuario' => 'ASC']);

        $resultado = [];

        foreach ($usuarios as $usuario) {
            $becario = $usuario->getBecario();

            $resultado[] = [
                'id_usuario' => $usuario->getIdUsuario(),
                'username' => $usuario->getUsername(),
                'correo_electronico' => $usuario->getCorreoElectronico(),
                'es_admin' => $usuario->isEsAdmin(),
                'activo' => $usuario->isActivo(),
                'id_becario' => $becario?->getIdBecario(),
            ];
        }

        return $this->json([
            'success' => true,
            'usuarios' => $resultado,
        ]);
    }


    #[Route(
        '/{id}/estado',
        name: 'api_usuarios_cambiar_estado',
        requirements: ['id' => '\d+'],
        methods: ['PATCH']
    )]
    public function cambiarEstado(
        int $id,
        Request $request,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos) || !isset($datos['activo']) || !is_bool($datos['activo'])) {
            return $this->json([
                'success' => false,
                'mensaje' => 'Debes indicar si la cuenta estará activa o deshabilitada.'
            ], Response::HTTP_BAD_REQUEST);
        }

        $usuario = $entityManager
            ->getRepository(Usuario::class)
            ->find($id);

        if (!$usuario) {
            return $this->json([
                'success' => false,
                'mensaje' => 'No se ha encontrado el usuario.'
            ], Response::HTTP_NOT_FOUND);
        }

        $nuevoEstado = $datos['activo'];

        // Impedir que el administrador desactive su propia cuenta.
        $usuarioActual = $this->getUser();

        if (
            !$nuevoEstado
            && $usuarioActual instanceof Usuario
            && $usuarioActual->getIdUsuario() === $usuario->getIdUsuario()
        ) {
            return $this->json([
                'success' => false,
                'mensaje' => 'No puedes desactivar tu propia cuenta.'
            ], Response::HTTP_CONFLICT);
        }

        // Impedir que se desactive el último administrador activo.
        if (!$nuevoEstado && $usuario->isEsAdmin() && $usuario->isActivo()) {
            $administradoresActivos = $entityManager
                ->getRepository(Usuario::class)
                ->count([
                    'esAdmin' => true,
                    'activo' => true
                ]);

            if ($administradoresActivos <= 1) {
                return $this->json([
                    'success' => false,
                    'mensaje' => 'No puedes desactivar al último administrador activo.'
                ], Response::HTTP_CONFLICT);
            }
        }

        $usuario->setActivo($nuevoEstado);

        $entityManager->flush();

        return $this->json([
            'success' => true,
            'mensaje' => $nuevoEstado
                ? 'La cuenta se ha activado correctamente.'
                : 'La cuenta se ha desactivado correctamente.',
            'usuario' => [
                'id_usuario' => $usuario->getIdUsuario(),
                'username' => $usuario->getUsername(),
                'activo' => $usuario->isActivo()
            ]
        ]);
    }

}
