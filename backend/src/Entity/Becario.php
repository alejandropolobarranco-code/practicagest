<?php

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'becarios')]
class Becario
{
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    #[ORM\Column(name: 'id_becario', type: 'integer')]
    private ?int $idBecario = null;

    #[ORM\Column(length: 100)]
    private ?string $nombre = null;

    #[ORM\Column(length: 150)]
    private ?string $apellidos = null;

    #[ORM\Column(name: 'correo_electronico', length: 254, nullable: true)]
    private ?string $correoElectronico = null;

    #[ORM\Column(length: 30, nullable: true)]
    private ?string $telefono = null;

    #[ORM\Column(name: 'especialidad_cursada', length: 100, nullable: true)]
    private ?string $especialidadCursada = null;

    #[ORM\Column(name: 'centro_educativo', length: 150, nullable: true)]
    private ?string $centroEducativo = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $expectativas = null;

    #[ORM\Column(name: 'fecha_inicio', type: 'date', nullable: true)]
    private ?\DateTimeInterface $fechaInicio = null;

    #[ORM\Column(name: 'fecha_fin', type: 'date', nullable: true)]
    private ?\DateTimeInterface $fechaFin = null;

    #[ORM\Column(length: 30)]
    private ?string $estado = null;

    #[ORM\Column(length: 150, nullable: true)]
    private ?string $responsable = null;

    #[ORM\OneToMany(mappedBy: 'becario', targetEntity: Asignacion::class)]
    private Collection $asignaciones;

    public function __construct()
    {
        $this->asignaciones = new ArrayCollection();
    }

    public function getIdBecario(): ?int
    {
        return $this->idBecario;
    }

    public function getNombre(): ?string
    {
        return $this->nombre;
    }

    public function setNombre(string $nombre): static
    {
        $this->nombre = $nombre;

        return $this;
    }

    public function getApellidos(): ?string
    {
        return $this->apellidos;
    }

    public function setApellidos(string $apellidos): static
    {
        $this->apellidos = $apellidos;

        return $this;
    }

    public function getCorreoElectronico(): ?string
    {
        return $this->correoElectronico;
    }

    public function setCorreoElectronico(?string $correoElectronico): static
    {
        $this->correoElectronico = $correoElectronico;

        return $this;
    }

    public function getTelefono(): ?string
    {
        return $this->telefono;
    }

    public function setTelefono(?string $telefono): static
    {
        $this->telefono = $telefono;

        return $this;
    }

    public function getEspecialidadCursada(): ?string
    {
        return $this->especialidadCursada;
    }

    public function setEspecialidadCursada(?string $especialidadCursada): static
    {
        $this->especialidadCursada = $especialidadCursada;

        return $this;
    }

    public function getCentroEducativo(): ?string
    {
        return $this->centroEducativo;
    }

    public function setCentroEducativo(?string $centroEducativo): static
    {
        $this->centroEducativo = $centroEducativo;

        return $this;
    }

    public function getExpectativas(): ?string
    {
        return $this->expectativas;
    }

    public function setExpectativas(?string $expectativas): static
    {
        $this->expectativas = $expectativas;

        return $this;
    }

    public function getFechaInicio(): ?\DateTimeInterface
    {
        return $this->fechaInicio;
    }

    public function setFechaInicio(?\DateTimeInterface $fechaInicio): static
    {
        $this->fechaInicio = $fechaInicio;

        return $this;
    }

    public function getFechaFin(): ?\DateTimeInterface
    {
        return $this->fechaFin;
    }

    public function setFechaFin(?\DateTimeInterface $fechaFin): static
    {
        $this->fechaFin = $fechaFin;

        return $this;
    }

    public function getEstado(): ?string
    {
        return $this->estado;
    }

    public function setEstado(string $estado): static
    {
        $this->estado = $estado;

        return $this;
    }

    public function getResponsable(): ?string
    {
        return $this->responsable;
    }

    public function setResponsable(?string $responsable): static
    {
        $this->responsable = $responsable;

        return $this;
    }

    /**
     * @return Collection<int, Asignacion>
     */
    public function getAsignaciones(): Collection
    {
        return $this->asignaciones;
    }

    public function addAsignacion(Asignacion $asignacion): static
    {
        if (!$this->asignaciones->contains($asignacion)) {
            $this->asignaciones->add($asignacion);
            $asignacion->setBecario($this);
        }

        return $this;
    }

    public function removeAsignacion(Asignacion $asignacion): static
    {
        $this->asignaciones->removeElement($asignacion);

        return $this;
    }
}