import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { deleteCard, selectCardById, type Priority } from "../slices/kanbanSlice";
import { CardModal } from "./CardModal";
import { Calendar, Trash2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const PRIORITY_COLOR: Record<Priority, string> = {
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

interface Props { cardId: string; isDragging?: boolean }

export function KanbanCard({ cardId, isDragging = false }: Props) {
  const dispatch = useAppDispatch();
  const card = useAppSelector((s) => selectCardById(s, cardId));
  const [showModal, setShowModal] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } =
    useSortable({ id: cardId, data: { type: "card", columnId: card?.columnId } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.3 : 1,
  };

  if (!card) return null;

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date() && !isDragging;

  return (
    <>
      <motion.div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        layout
        className={`
          group bg-white dark:bg-gray-800 rounded-lg border p-3 shadow-sm
          cursor-grab active:cursor-grabbing select-none
          ${isDragging
            ? "border-primary-400 shadow-lg rotate-1 scale-105"
            : "border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md"
          }
          transition-shadow duration-150
        `}
        onClick={() => !isSortableDragging && setShowModal(true)}
      >
        {/* Labels */}
        {card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {card.labels.map((l) => (
              <span key={l} className="text-xs px-1.5 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full">
                {l}
              </span>
            ))}
          </div>
        )}

        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 leading-snug">{card.title}</p>

        {card.description && (
          <p className="text-xs text-gray-400 mt-1 line-clamp-2">{card.description}</p>
        )}

        <div className="flex items-center justify-between mt-2.5 gap-2">
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${PRIORITY_COLOR[card.priority]}`}>
            {card.priority}
          </span>

          <div className="flex items-center gap-2 ml-auto">
            {card.dueDate && (
              <span className={`flex items-center gap-1 text-xs ${isOverdue ? "text-red-500" : "text-gray-400"}`}>
                {isOverdue && <AlertCircle className="h-3 w-3" />}
                <Calendar className="h-3 w-3" />
                {new Date(card.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); dispatch(deleteCard(card.id)); }}
              className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-300 hover:text-red-500 transition-all"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>

      {showModal && <CardModal card={card} onClose={() => setShowModal(false)} />}
    </>
  );
}
