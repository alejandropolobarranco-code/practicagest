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
                'becario_nombre' => $becario?->getNombre(),
                'becario_apellidos' => $becario?->getApellidos(),
            ];
        }

        return $this->json([
            'success' => true,
            'usuarios' => $resultado,
        ]);
    }

    #[Route('', name: 'api_usuarios_crear', methods: ['POST'])]
    public function crear(
        Request $request,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $datos = json_decode($request->getContent(), true);

        if (!is_array($datos)) {
            return $this->json([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.'
            ], Response::HTTP_BAD_REQUEST);
        }

        $username = trim($datos['username'] ?? '');
        $correo = trim($datos['correo_electronico'] ?? '');
        $password = $datos['password'] ?? '';

        if ($username === '' || $correo === '' || $password === '') {
            return $this->json([
                'success' => false,
                'mensaje' => 'El nombre de usuario, el correo electrónico y la contraseña son obligatorios.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            return $this->json([
                'success' => false,
                'mensaje' => 'El correo electrónico no es válido.'
            ], Response::HTTP_BAD_REQUEST);
        }

        if (
            strlen($password) < 8
            || !preg_match('/[A-Z]/', $password)
            || !preg_match('/[a-z]/', $password)
            || !preg_match('/[0-9]/', $password)
            || !preg_match('/[^A-Za-z0-9]/', $password)
        ) {
            return $this->json([
                'success' => false,
                'mensaje' => 'La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.'
            ], Response::HTTP_BAD_REQUEST);
        }

        $repositorio = $entityManager->getRepository(Usuario::class);

        if ($repositorio->findOneBy(['username' => $username])) {
            return $this->json([
                'success' => false,
                'mensaje' => 'Ya existe un usuario con ese nombre de usuario.'
            ], Response::HTTP_CONFLICT);
        }

        if ($repositorio->findOneBy(['correoElectronico' => $correo])) {
            return $this->json([
                'success' => false,
                'mensaje' => 'Ya existe un usuario con ese correo electrónico.'
            ], Response::HTTP_CONFLICT);
        }

        $usuario = new Usuario();

        $usuario->setUsername($username);
        $usuario->setCorreoElectronico($correo);
        $usuario->setEsAdmin(true);
        $usuario->setActivo(true);
        $usuario->setCambiarPassword(true);

        $usuario->setPassword(
            password_hash($password, PASSWORD_DEFAULT)
        );

        $entityManager->persist($usuario);
        $entityManager->flush();

        return $this->json([
            'success' => true,
            'mensaje' => 'El administrador se ha creado correctamente.',
            'usuario' => [
                'id_usuario' => $usuario->getIdUsuario(),
                'username' => $usuario->getUsername(),
                'correo_electronico' => $usuario->getCorreoElectronico(),
                'es_admin' => $usuario->isEsAdmin(),
                'activo' => $usuario->isActivo(),
            ]
        ], Response::HTTP_CREATED);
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

    #[Route(
        '/{id}/restablecer-password',
        name: 'api_usuarios_restablecer_password',
        requirements: ['id' => '\d+'],
        methods: ['POST']
    )]
    public function restablecerPassword(
        int $id,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        $usuario = $entityManager
            ->getRepository(Usuario::class)
            ->find($id);

        if (!$usuario) {
            return $this->json([
                'success' => false,
                'mensaje' => 'No se ha encontrado el usuario.'
            ], Response::HTTP_NOT_FOUND);
        }

        if (!$usuario->isActivo()) {
            return $this->json([
                'success' => false,
                'mensaje' => 'No se puede restablecer la contraseña de una cuenta deshabilitada.'
            ], Response::HTTP_CONFLICT);
        }

        // Generar una contraseña temporal que cumpla la política de seguridad.
        $caracteres = [
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            'abcdefghijklmnopqrstuvwxyz',
            '0123456789',
            '!@#$%&*+-_'
        ];

        $passwordTemporal = '';

        foreach ($caracteres as $grupo) {
            $passwordTemporal .= $grupo[random_int(0, strlen($grupo) - 1)];
        }

        $todosCaracteres = implode('', $caracteres);

        for ($i = 0; $i < 8; $i++) {
            $passwordTemporal .= $todosCaracteres[
                random_int(0, strlen($todosCaracteres) - 1)
            ];
        }

        // Mezclar los caracteres para evitar un orden predecible.
        $passwordTemporal = str_shuffle($passwordTemporal);

        $usuario->setPassword(
            password_hash($passwordTemporal, PASSWORD_DEFAULT)
        );

        $usuario->setCambiarPassword(true);

        $entityManager->flush();

        return $this->json([
            'success' => true,
            'mensaje' => 'La contraseña se ha restablecido correctamente.',
            'password_temporal' => $passwordTemporal,
            'usuario' => [
                'id_usuario' => $usuario->getIdUsuario(),
                'username' => $usuario->getUsername()
            ]
        ]);
    }

}

