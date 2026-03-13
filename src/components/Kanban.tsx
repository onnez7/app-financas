"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Step {
  id: string;
  name: string;
  order: number;
  status: "pending" | "doing" | "done";
  assignedUserId: string | null;
  assignedUser: {
    id: string;
    name: string;
    email: string;
  } | null;
}

interface KanbanProps {
  projectId: string;
}

const statusColors = {
  pending: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
  doing: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
  done: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
};

const columnColors = {
  pending: "bg-zinc-50 dark:bg-zinc-900/50",
  doing: "bg-yellow-50 dark:bg-yellow-900/10",
  done: "bg-green-50 dark:bg-green-900/10",
};

type StatusType = "pending" | "doing" | "done";

function SortableCard({
  step,
  isDragging,
}: {
  step: Step;
  isDragging?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`rounded-lg border p-3 bg-white dark:bg-zinc-800 cursor-grab active:cursor-grabbing ${statusColors[step.status]
        } ${isDragging ? "shadow-lg ring-2 ring-zinc-400" : ""}`}
    >
      <h4 className="text-sm font-medium">{step.name}</h4>
      {step.assignedUser && (
        <p className="text-xs text-zinc-600 mt-1 dark:text-zinc-400">
          👤 {step.assignedUser.name}
        </p>
      )}
    </div>
  );
}

function StepCard({ step }: { step: Step }) {
  return (
    <div
      className={`rounded-lg border p-3 shadow-lg ${statusColors[step.status]}`}
    >
      <h4 className="text-sm font-medium">{step.name}</h4>
      {step.assignedUser && (
        <p className="text-xs text-zinc-600 mt-1 dark:text-zinc-400">
          👤 {step.assignedUser.name}
        </p>
      )}
    </div>
  );
}

function DroppableColumn({
  status,
  title,
  steps,
  children,
}: {
  status: StatusType;
  title: string;
  steps: Step[];
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
        <span className="text-xs text-zinc-500 bg-zinc-100 px-2 py-1 rounded dark:bg-zinc-800 dark:text-zinc-400">
          {steps.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`space-y-2 min-h-[200px] rounded-lg p-2 transition-colors ${columnColors[status]
          } ${isOver ? "ring-2 ring-zinc-400 ring-inset" : ""}`}
      >
        <SortableContext
          items={steps.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          {children}
        </SortableContext>
        {steps.length === 0 && (
          <div className="text-xs text-zinc-400 text-center py-8 border-2 border-dashed border-zinc-200 rounded-lg dark:border-zinc-700 dark:text-zinc-500">
            Arraste uma etapa para cá
          </div>
        )}
      </div>
    </div>
  );
}

export function Kanban({ projectId }: KanbanProps) {
  const { token } = useAuth();
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState<Step | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    if (!token) return;
    fetchSteps();
  }, [token, projectId]);

  async function fetchSteps() {
    try {
      const response = await fetch(`/api/projects/${projectId}/steps`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao buscar etapas");
      }

      const data = await response.json();
      setSteps(data.steps || []);
    } catch (error) {
      console.error("Erro ao buscar etapas:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStepStatus(stepId: string, newStatus: StatusType) {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/steps/${stepId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (!response.ok) {
        throw new Error("Erro ao atualizar etapa");
      }
    } catch (error) {
      console.error("Erro ao atualizar etapa:", error);
      fetchSteps();
    }
  }

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const step = steps.find((s) => s.id === active.id);
    setActiveStep(step || null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveStep(null);

    if (!over) return;

    const activeStepId = active.id as string;
    const overId = over.id as string;

    // Encontrar o step arrastado
    const draggedStep = steps.find((s) => s.id === activeStepId);
    if (!draggedStep) return;

    // Determinar a coluna destino
    let targetStatus: StatusType | null = null;

    // Se soltou sobre outro step, pegar o status desse step
    const overStep = steps.find((s) => s.id === overId);
    if (overStep) {
      targetStatus = overStep.status;
    }

    // Se soltou em uma área vazia (a coluna), o overId pode ser o status
    if (!targetStatus && ["pending", "doing", "done"].includes(overId)) {
      targetStatus = overId as StatusType;
    }

    // Se encontramos um status destino diferente, atualizar
    if (targetStatus && targetStatus !== draggedStep.status) {
      // Atualizar localmente primeiro para feedback imediato
      setSteps((prev) =>
        prev.map((s) =>
          s.id === activeStepId ? { ...s, status: targetStatus! } : s,
        ),
      );
      // Salvar no servidor
      updateStepStatus(activeStepId, targetStatus);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-sm text-zinc-500">Carregando etapas...</p>
      </div>
    );
  }

  if (steps.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-white/60 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-500">
        Nenhuma etapa cadastrada ainda.
      </div>
    );
  }

  const columns: { status: StatusType; title: string }[] = [
    { status: "pending", title: "Pendente" },
    { status: "doing", title: "Em andamento" },
    { status: "done", title: "Concluído" },
  ];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map((column) => {
          const columnSteps = steps
            .filter((step) => step.status === column.status)
            .sort((a, b) => a.order - b.order);

          return (
            <DroppableColumn
              key={column.status}
              status={column.status}
              title={column.title}
              steps={columnSteps}
            >
              {columnSteps.map((step) => (
                <SortableCard key={step.id} step={step} />
              ))}
            </DroppableColumn>
          );
        })}
      </div>

      <DragOverlay>
        {activeStep ? <StepCard step={activeStep} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
