<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;

#[ORM\Entity]
#[ORM\Table(name: 'usuarios')]
class Usuario implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    #[ORM\Column(name: 'id_usuario', type: 'integer')]
    private ?int $idUsuario = null;

    #[ORM\Column(name: 'username', type: 'string', length: 100, unique: true)]
    private string $username;

    #[ORM\Column(name: 'correo_electronico', type: 'string', length: 254, unique: true, options: ['charset' => 'utf8'])]
    private string $correoElectronico;

    #[ORM\Column(name: 'password', type: 'string', length: 255)]
    private string $password;

    #[ORM\Column(name: 'es_admin', type: 'boolean')]
    private bool $esAdmin = false;

    #[ORM\Column(name: 'cambiar_password', type: 'boolean')]
    private bool $cambiarPassword = false;

    #[ORM\Column(name: 'activo', type: 'boolean')]
    private bool $activo = true;

    #[ORM\OneToOne(targetEntity: Becario::class)]
    #[ORM\JoinColumn(
        name: 'id_becario',
        referencedColumnName: 'id_becario',
        nullable: true,
        onDelete: 'CASCADE'
    )]
    private ?Becario $becario = null;

    public function getIdUsuario(): ?int
    {
        return $this->idUsuario;
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    public function setUsername(string $username): static
    {
        $this->username = $username;
        return $this;
    }

    public function getCorreoElectronico(): string
    {
        return $this->correoElectronico;
    }

    public function setCorreoElectronico(string $correoElectronico): static
    {
        $this->correoElectronico = $correoElectronico;
        return $this;
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;
        return $this;
    }

    public function isEsAdmin(): bool
    {
        return $this->esAdmin;
    }

    public function setEsAdmin(bool $esAdmin): static
    {
        $this->esAdmin = $esAdmin;
        return $this;
    }

    public function isCambiarPassword(): bool
    {
        return $this->cambiarPassword;
    }

    public function setCambiarPassword(bool $cambiarPassword): static
    {
        $this->cambiarPassword = $cambiarPassword;
        return $this;
    }

    public function isActivo(): bool
    {
        return $this->activo;
    }

    public function setActivo(bool $activo): static
    {
        $this->activo = $activo;

        return $this;
    }

    public function getBecario(): ?Becario
    {
        return $this->becario;
    }

    public function setBecario(?Becario $becario): static
    {
        $this->becario = $becario;
        return $this;
    }
    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    public function getRoles(): array
    {
        return $this->esAdmin ? ['ROLE_ADMIN'] : ['ROLE_USER'];
    }

    public function eraseCredentials(): void
    {
    }
}
