<?php

namespace App\Controller;

use App\Entity\Becario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use App\Entity\Usuario;

class BecarioController
{
    
#[Route('/api/becarios', name: 'api_becarios_listar', methods: ['GET'])]
public function listar(EntityManagerInterface $entityManager): JsonResponse
{
    $becarios = $entityManager
        ->getRepository(Becario::class)
        ->findAll();

    // Obtener las cuentas vinculadas a becarios.
    $usuarios = $entityManager
        ->getRepository(Usuario::class)
        ->findBy(['esAdmin' => false]);

    // Relacionar cada becario con el estado de su cuenta.
    $cuentasPorBecario = [];

    foreach ($usuarios as $usuario) {
        $becarioVinculado = $usuario->getBecario();

        if ($becarioVinculado !== null) {
            $cuentasPorBecario[$becarioVinculado->getIdBecario()] =
                $usuario->isActivo();
        }
    }

    $resultado = [];

    foreach ($becarios as $becario) {
        $idBecario = $becario->getIdBecario();

        $tieneUsuario = array_key_exists(
            $idBecario,
            $cuentasPorBecario
        );

        $resultado[] = [
            'id_becario' => $idBecario,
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
            'responsable' => $becario->getResponsable(),
            'tiene_usuario' => $tieneUsuario,
            'usuario_activo' => $tieneUsuario
                ? $cuentasPorBecario[$idBecario]
                : null,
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
    EntityManagerInterface $entityManager,
    UserPasswordHasherInterface $passwordHasher
): JsonResponse {

    $datos = json_decode($request->getContent(), true);

    if (!is_array($datos)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Los datos enviados no son válidos.'
        ], 400);
    }

    // Comprobar los campos obligatorios.
    $nombre = is_string($datos['nombre'] ?? null)
        ? trim($datos['nombre'])
        : '';

    $apellidos = is_string($datos['apellidos'] ?? null)
        ? trim($datos['apellidos'])
        : '';

    $estado = is_string($datos['estado'] ?? null)
        ? strtolower(trim($datos['estado']))
        : '';

    if ($nombre === '' || $apellidos === '' || $estado === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Nombre, apellidos y estado son obligatorios.'
        ], 400);
    }

    $estadosValidos = [
        'activo',
        'finalizado',
        'pendiente',
        'baja',
        'suspendido'
    ];

    if (!in_array($estado, $estadosValidos, true)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El estado debe ser activo, finalizado, pendiente, suspendido o baja.'
        ], 400);
    }

    // Validar los campos de texto.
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

    // El correo es obligatorio porque se utilizará para crear la cuenta.
    $correo = is_string($datos['correo_electronico'] ?? null)
        ? trim($datos['correo_electronico'])
        : '';

    if ($correo === '') {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El correo electrónico es obligatorio para crear la cuenta del becario.'
        ], 400);
    }

    if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El correo electrónico no tiene un formato válido.'
        ], 400);
    }

    // Comprobar que el correo no pertenece ya a otra cuenta.
    $usuarioExistente = $entityManager
        ->getRepository(Usuario::class)
        ->findOneBy(['correoElectronico' => $correo]);

    if ($usuarioExistente !== null) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Ya existe una cuenta registrada con ese correo electrónico.'
        ], 409);
    }

    // Crear el becario.
    $becario = new Becario();

    $becario->setNombre($nombre);
    $becario->setApellidos($apellidos);
    $becario->setEstado($estado);
    $becario->setCorreoElectronico($correo);
    $becario->setTelefono($datos['telefono'] ?? null);
    $becario->setEspecialidadCursada($datos['especialidad_cursada'] ?? null);
    $becario->setCentroEducativo($datos['centro_educativo'] ?? null);
    $becario->setExpectativas($datos['expectativas'] ?? null);
    $becario->setResponsable($datos['responsable'] ?? null);

    // Validar y convertir las fechas.
    try {
        $fechaInicioTexto = $datos['fecha_inicio'] ?? null;
        $fechaFinTexto = $datos['fecha_fin'] ?? null;

        if ($fechaInicioTexto !== null && $fechaInicioTexto !== '') {
            if (!is_string($fechaInicioTexto)) {
                throw new \Exception();
            }

            $fechaInicio = \DateTime::createFromFormat('!Y-m-d', $fechaInicioTexto);
            $errores = \DateTime::getLastErrors();

            if (
                !$fechaInicio ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fechaInicio->format('Y-m-d') !== $fechaInicioTexto
            ) {
                throw new \Exception();
            }
        } else {
            $fechaInicio = null;
        }

        if ($fechaFinTexto !== null && $fechaFinTexto !== '') {
            if (!is_string($fechaFinTexto)) {
                throw new \Exception();
            }

            $fechaFin = \DateTime::createFromFormat('!Y-m-d', $fechaFinTexto);
            $errores = \DateTime::getLastErrors();

            if (
                !$fechaFin ||
                ($errores !== false &&
                    ($errores['warning_count'] > 0 || $errores['error_count'] > 0)) ||
                $fechaFin->format('Y-m-d') !== $fechaFinTexto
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

        $becario->setFechaInicio($fechaInicio);
        $becario->setFechaFin($fechaFin);

    } catch (\Exception $e) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'El formato de las fechas no es válido. Utiliza AAAA-MM-DD.'
        ], 400);
    }

    // Crear el becario y su cuenta dentro de una única transacción.
    $conexion = $entityManager->getConnection();

    try {
        $conexion->beginTransaction();

        // Guardar primero el becario para obtener su identificador.
        $entityManager->persist($becario);
        $entityManager->flush();

        // Generar las credenciales de acceso.
        $username = $this->generarUsername(
            $nombre,
            $apellidos,
            $entityManager
        );

        $passwordTemporal = $this->generarPasswordTemporal();

        // Crear la cuenta vinculada al becario.
        $usuario = new Usuario();

        $usuario->setUsername($username);
        $usuario->setCorreoElectronico($correo);
        $usuario->setPassword(
            $passwordHasher->hashPassword($usuario, $passwordTemporal)
        );
        $usuario->setEsAdmin(false);
        $usuario->setActivo(true);
        $usuario->setCambiarPassword(true);
        $usuario->setBecario($becario);

        $entityManager->persist($usuario);
        $entityManager->flush();

        // Confirmar ambas altas.
        $conexion->commit();

        return new JsonResponse([
            'success' => true,
            'mensaje' => 'Becario y cuenta de acceso creados correctamente.',
            'id_becario' => $becario->getIdBecario(),
            'credenciales' => [
                'username' => $username,
                'correo_electronico' => $correo,
                'password_temporal' => $passwordTemporal
            ]
        ], 201);

    } catch (UniqueConstraintViolationException $e) {
        if ($conexion->isTransactionActive()) {
            $conexion->rollBack();
        }

        return new JsonResponse([
            'success' => false,
            'mensaje' => 'No se pudo crear la cuenta porque el correo o el nombre de usuario ya está registrado.'
        ], 409);

    } catch (\Throwable $e) {
        if ($conexion->isTransactionActive()) {
            $conexion->rollBack();
        }

        return new JsonResponse([
            'success' => false,
            'mensaje' => 'No se pudo crear el becario y su cuenta de acceso. No se han guardado los cambios.'
        ], 500);
    }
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
#[Route('/api/becario/mi-perfil', name: 'api_becario_mi_perfil', methods: ['GET'])]
public function miPerfil(Security $security): JsonResponse
{
    // Obtener el usuario autenticado.
    $usuario = $security->getUser();

    // Comprobar que sea un becario y no un administrador.
    if (!$usuario instanceof Usuario || $usuario->isEsAdmin()) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'No tienes permiso para consultar este perfil.',
        ], 403);
    }

    // Obtener el becario asociado a la cuenta.
    $becario = $usuario->getBecario();

    if (!$becario) {
        return new JsonResponse([
            'success' => false,
            'mensaje' => 'Tu usuario no tiene ningún becario asociado.',
        ], 404);
    }

    // Devolver exclusivamente los datos del becario autenticado.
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
        'responsable' => $becario->getResponsable(),
    ]);
}
private function generarUsername(
    string $nombre,
    string $apellidos,
    EntityManagerInterface $entityManager
): string {

    // Obtener las tres primeras letras del nombre.
    $nombreNormalizado = $this->normalizarTexto($nombre);
    $baseNombre = substr($nombreNormalizado, 0, 3);

    // Obtener la inicial del primer y último apellido.
    $partesApellidos = preg_split('/\s+/', trim($apellidos));

    $iniciales = '';

    if (!empty($partesApellidos)) {
        $primerApellido = $this->normalizarTexto($partesApellidos[0]);
        $iniciales .= substr($primerApellido, 0, 1);

        if (count($partesApellidos) > 1) {
            $ultimoApellido = $this->normalizarTexto(
                $partesApellidos[array_key_last($partesApellidos)]
            );

            $iniciales .= substr($ultimoApellido, 0, 1);
        }
    }

    $base = $baseNombre . $iniciales;

    if ($base === '') {
        $base = 'becario';
    }

    // Evitar nombres de usuario duplicados.
    $username = $base;
    $contador = 1;

    $repositorio = $entityManager->getRepository(Usuario::class);

    while ($repositorio->findOneBy(['username' => $username]) !== null) {
        $username = $base . $contador;
        $contador++;
    }

    return $username;
}

private function normalizarTexto(string $texto): string
{
    $textoNormalizado = iconv(
        'UTF-8',
        'ASCII//TRANSLIT//IGNORE',
        $texto
    );

    if ($textoNormalizado === false) {
        return '';
    }

    return strtolower(
        preg_replace('/[^a-zA-Z0-9]/', '', $textoNormalizado)
    );
}

private function generarPasswordTemporal(): string
{
    $grupos = [
        'ABCDEFGHJKLMNPQRSTUVWXYZ',
        'abcdefghijkmnopqrstuvwxyz',
        '23456789',
        '!@#$%&*+-_'
    ];

    $password = [];

    // Garantizar al menos un carácter de cada grupo.
    foreach ($grupos as $grupo) {
        $password[] = $grupo[random_int(0, strlen($grupo) - 1)];
    }

    // Añadir ocho caracteres aleatorios.
    $todosCaracteres = implode('', $grupos);

    for ($i = 0; $i < 8; $i++) {
        $password[] = $todosCaracteres[
            random_int(0, strlen($todosCaracteres) - 1)
        ];
    }

    // Mezclar los caracteres de forma segura.
    for ($i = count($password) - 1; $i > 0; $i--) {
        $j = random_int(0, $i);

        [$password[$i], $password[$j]] = [
            $password[$j],
            $password[$i]
        ];
    }

    return implode('', $password);
}
}