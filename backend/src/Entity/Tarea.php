<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;

#[ORM\Entity]
#[ORM\Table(name: 'tareas')]
class Tarea
{
    #[ORM\Id]
    #[ORM\GeneratedValue(strategy: 'IDENTITY')]
    #[ORM\Column(name: 'id_tarea', type: 'integer')]
    private ?int $idTarea = null;

    #[ORM\Column(length: 150)]
    private ?string $nombre = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $descripcion = null;

    #[ORM\Column(length: 20)]
    private ?string $prioridad = null;

    #[ORM\Column(length: 50, nullable: true)]
    private ?string $categoria = null;

    #[ORM\OneToMany(mappedBy: 'tarea', targetEntity: Asignacion::class)]
    private Collection $asignaciones;

    public function __construct()
    {
        $this->asignaciones = new ArrayCollection();
    }

    public function getIdTarea(): ?int
    {
        return $this->idTarea;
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

    public function getDescripcion(): ?string
    {
        return $this->descripcion;
    }

    public function setDescripcion(?string $descripcion): static
    {
        $this->descripcion = $descripcion;

        return $this;
    }

    public function getPrioridad(): ?string
    {
        return $this->prioridad;
    }

    public function setPrioridad(string $prioridad): static
    {
        $this->prioridad = $prioridad;

        return $this;
    }

    public function getCategoria(): ?string
    {
        return $this->categoria;
    }

    public function setCategoria(?string $categoria): static
    {
        $this->categoria = $categoria;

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
            $asignacion->setTarea($this);
        }

        return $this;
    }

    public function removeAsignacion(Asignacion $asignacion): static
    {
        if ($this->asignaciones->removeElement($asignacion)) {
            if ($asignacion->getTarea() === $this) {
                $asignacion->setTarea(null);
            }
        }

        return $this;
    }
}
