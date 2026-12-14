<?php

namespace App\Command;

use App\Entity\Usuario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Question\Question;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:reset-user-password',
    description: 'Restablece temporalmente la contraseña de un usuario.'
)]
class ResetUserPasswordCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserPasswordHasherInterface $passwordHasher
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addArgument('username', InputArgument::REQUIRED);
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $username = $input->getArgument('username');

        if ($username !== 'prucam') {
            $output->writeln('<error>Este comando solo permite modificar prucam.</error>');
            return Command::FAILURE;
        }

        $usuario = $this->entityManager
            ->getRepository(Usuario::class)
            ->findOneBy(['username' => $username]);

        if (!$usuario) {
            $output->writeln('<error>No se ha encontrado el usuario.</error>');
            return Command::FAILURE;
        }

        $helper = $this->getHelper('question');

        $pregunta1 = new Question('Introduce la nueva contraseña temporal: ');
        $pregunta1->setHidden(true);
        $pregunta1->setHiddenFallback(false);

        $pregunta2 = new Question('Repite la nueva contraseña: ');
        $pregunta2->setHidden(true);
        $pregunta2->setHiddenFallback(false);

        $password = $helper->ask($input, $output, $pregunta1);
        $confirmacion = $helper->ask($input, $output, $pregunta2);

        if (!is_string($password) || strlen($password) < 10) {
            $output->writeln('<error>La contraseña debe tener al menos 10 caracteres.</error>');
            return Command::FAILURE;
        }

        if (!is_string($confirmacion) || !hash_equals($password, $confirmacion)) {
            $output->writeln('<error>Las contraseñas no coinciden.</error>');
            return Command::FAILURE;
        }

        $usuario->setPassword(
            $this->passwordHasher->hashPassword($usuario, $password)
        );
        $usuario->setCambiarPassword(true);

        $this->entityManager->flush();

        $output->writeln('<info>Contraseña actualizada. Se exigirá cambiarla al iniciar sesión.</info>');

        return Command::SUCCESS;
    }
}