<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'asignaciones')]
class Asignacion
{
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    #[ORM\Column(name: 'id_asignacion', type: 'integer')]
    private ?int $idAsignacion = null;

    #[ORM\ManyToOne(targetEntity: Becario::class, inversedBy: 'asignaciones')]
    #[ORM\JoinColumn(
        name: 'id_becario',
        referencedColumnName: 'id_becario',
        nullable: false, 
        onDelete: 'CASCADE'
    )]
    private ?Becario $becario = null;

    #[ORM\ManyToOne(targetEntity: Tarea::class, inversedBy: 'asignaciones')]
    #[ORM\JoinColumn(
        name: 'id_tarea', 
        referencedColumnName: 'id_tarea', 
        nullable: false, 
        onDelete: 'RESTRICT'
    )]
    private ?Tarea $tarea = null;

    #[ORM\Column(name: 'fecha_asignacion', type: 'date')]
    private ?\DateTimeInterface $fechaAsignacion = null;

    #[ORM\Column(name: 'fecha_inicio', type: 'date', nullable: true)]
    private ?\DateTimeInterface $fechaInicio = null;

    #[ORM\Column(name: 'fecha_fin', type: 'date', nullable: true)]
    private ?\DateTimeInterface $fechaFin = null;

    #[ORM\Column(length: 30)]
    private ?string $estado = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $observaciones = null;

    
    public function getIdAsignacion(): ?int
    {
        return $this->idAsignacion;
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

    public function getTarea(): ?Tarea
    {
        return $this->tarea;
    }

    public function setTarea(?Tarea $tarea): static
    {
        $this->tarea = $tarea;

        return $this;
    }

    public function getFechaAsignacion(): ?\DateTimeInterface
    {
        return $this->fechaAsignacion;
    }

    public function setFechaAsignacion(\DateTimeInterface $fechaAsignacion): static
    {
        $this->fechaAsignacion = $fechaAsignacion;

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

    public function getObservaciones(): ?string
    {
        return $this->observaciones;
    }

    public function setObservaciones(?string $observaciones): static
    {
        $this->observaciones = $observaciones;

        return $this;
    }

}
