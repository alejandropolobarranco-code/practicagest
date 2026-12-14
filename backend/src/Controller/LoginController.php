<?php

namespace App\Controller;

use Symfony\Component\Routing\Attribute\Route;

class LoginController
{
    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function login(): void
    {
        // La autenticación la gestiona LoginAuthenticator.
    }
}