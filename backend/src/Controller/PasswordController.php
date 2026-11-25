<?php

namespace App\Controller;

use App\Entity\Usuario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

class PasswordController extends AbstractController
{
    #[Route('/api/cambiar-password', name: 'api_cambiar_password', methods: ['POST'])]
    public function cambiarPassword(
        Request $request,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $usuario = $this->getUser();

        if (!$usuario instanceof Usuario) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Debes iniciar sesión para cambiar la contraseña.'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $datos = json_decode($request->getContent(), true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($datos)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'El contenido debe ser un JSON válido.'
            ], Response::HTTP_BAD_REQUEST);
        }

        $passwordActual = $datos['password_actual'] ?? null;
        $passwordNueva = $datos['password_nueva'] ?? null;
        $confirmacion = $datos['confirmacion'] ?? null;

        if (
            !is_string($passwordActual)
            || $passwordActual === ''
            || !is_string($passwordNueva)
            || !is_string($confirmacion)
            || $passwordNueva === ''
            || $confirmacion === ''
        ) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'Debes introducir la contraseña actual y la nueva contraseña dos veces.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!$passwordHasher->isPasswordValid($usuario, $passwordActual)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La contraseña actual es incorrecta.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (strlen($passwordNueva) < 10) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe tener al menos 10 caracteres.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!preg_match('/[A-Z]/', $passwordNueva)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe contener al menos una letra mayúscula.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!preg_match('/[a-z]/', $passwordNueva)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe contener al menos una letra minúscula.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!preg_match('/[0-9]/', $passwordNueva)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe contener al menos un número.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!preg_match('/[^a-zA-Z0-9]/', $passwordNueva)) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe contener al menos un carácter especial.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if ($passwordNueva !== $confirmacion) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La confirmación no coincide con la nueva contraseña.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if ($passwordActual === $passwordNueva) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'La nueva contraseña debe ser diferente de la actual.'
            ], Response::HTTP_BAD_REQUEST);
        }

        $usuario->setPassword(
            $passwordHasher->hashPassword($usuario, $passwordNueva)
        );

        $usuario->setCambiarPassword(false);

        $entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'La contraseña se ha cambiado correctamente.',
            'cambiar_password' => false
        ]);
    }
}
