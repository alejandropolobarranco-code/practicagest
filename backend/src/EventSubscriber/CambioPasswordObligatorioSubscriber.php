<?php

namespace App\EventSubscriber;

use App\Entity\Usuario;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ControllerEvent;
use Symfony\Component\HttpKernel\KernelEvents;

class CambioPasswordObligatorioSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private Security $security
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::CONTROLLER => 'comprobarCambioPassword',
        ];
    }

    public function comprobarCambioPassword(ControllerEvent $event): void
    {
        $request = $event->getRequest();
        $ruta = $request->getPathInfo();

        if (!str_starts_with($ruta, '/api/')) {
            return;
        }

        $usuario = $this->security->getUser();

        if (!$usuario instanceof Usuario || !$usuario->isCambiarPassword()) {
            return;
        }

        if (in_array($ruta, ['/api/cambiar-password', '/api/logout'], true)) {
            return;
        }

        $event->setController(
            static fn (): JsonResponse => new JsonResponse([
                'success' => false,
                'mensaje' => 'Debes cambiar tu contraseÃƒÂ±a antes de continuar.',
                'cambiar_password' => true,
            ], 403)
        );
    }
}