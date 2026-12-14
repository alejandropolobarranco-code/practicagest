<?php

namespace App\Security;

use App\Entity\Usuario;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Http\Authenticator\AbstractAuthenticator;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Http\Authenticator\Passport\Credentials\PasswordCredentials;
use Symfony\Component\Security\Http\Authenticator\Passport\Passport;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;

class LoginAuthenticator extends AbstractAuthenticator
{
    public function supports(Request $request): ?bool
    {
        return $request->getPathInfo() === '/api/login'
            && $request->isMethod('POST');
    }

    public function authenticate(Request $request): Passport
    {
        $datos = json_decode($request->getContent(), true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($datos)) {
            throw new BadRequestHttpException('El contenido debe ser un JSON válido.');
        }

        $username = $datos['username'] ?? null;
        $password = $datos['password'] ?? null;

        if (
            !is_string($username)
            || trim($username) === ''
            || !is_string($password)
            || $password === ''
        ) {
            throw new BadRequestHttpException('Debes introducir usuario y contraseña.');
        }

        return new Passport(
            new UserBadge(trim($username)),
            new PasswordCredentials($password)
        );
    }

    public function onAuthenticationSuccess(
        Request $request,
        TokenInterface $token,
        string $firewallName
    ): ?Response {
        $usuario = $token->getUser();

        if (!$usuario instanceof Usuario) {
            return new JsonResponse([
                'success' => false,
                'mensaje' => 'No se ha podido identificar al usuario.'
            ], Response::HTTP_UNAUTHORIZED);
        }

        return new JsonResponse([
            'success' => true,
            'tipo' => $usuario->isEsAdmin() ? 'admin' : 'becario',
            'usuario' => [
                'id_usuario' => $usuario->getIdUsuario(),
                'username' => $usuario->getUserIdentifier(),
                'id_becario' => $usuario->getBecario()?->getIdBecario()
            ],
            'cambiar_password' => $usuario->isCambiarPassword()
        ]);
    }

    public function onAuthenticationFailure(
        Request $request,
        AuthenticationException $exception
    ): Response {
        $mensaje = $exception instanceof CustomUserMessageAuthenticationException
            ? $exception->getMessageKey()
            : 'Usuario o contraseña incorrectos.';
    
        return new JsonResponse([
            'success' => false,
            'mensaje' => $mensaje
        ], Response::HTTP_UNAUTHORIZED);
    }
}
