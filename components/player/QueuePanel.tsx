"use client";

import { useMemo } from "react";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Music4 } from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { SerializedSong } from "@/lib/types";

type QueuePanelProps = {
  songs: SerializedSong[];
  currentIndex: number;
  onJump: (index: number) => void;
  onReorder: (from: number, to: number) => void;
};

function SortableQueueItem({
  song,
  index,
  active,
  onJump,
}: {
  song: SerializedSong;
  index: number;
  active: boolean;
  onJump: (index: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: song.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      onClick={() => onJump(index)}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border border-white/10 p-3 text-left transition",
        active ? "bg-white/15" : "bg-black/10 hover:bg-white/10",
      )}
    >
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab text-white/40 active:cursor-grabbing"
        onClick={(event) => event.stopPropagation()}
      >
        <GripVertical className="h-4 w-4" />
      </span>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
        <Music4 className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{song.title}</p>
        <p className="truncate text-xs text-white/60">
          {typeof song.author === "object" && song.author ? song.author.name : "Unknown author"}
        </p>
      </div>
    </button>
  );
}

export function QueuePanel({
  songs,
  currentIndex,
  onJump,
  onReorder,
}: QueuePanelProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const items = useMemo(() => songs.map((song) => song.id), [songs]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = songs.findIndex((song) => song.id === active.id);
    const newIndex = songs.findIndex((song) => song.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    onReorder(oldIndex, newIndex);
  }

  return (
    <ScrollArea className="h-[320px] rounded-[1.75rem] border border-white/10 bg-black/15 p-5">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {songs.map((song, index) => (
              <SortableQueueItem
                key={song.id}
                song={song}
                index={index}
                active={index === currentIndex}
                onJump={onJump}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </ScrollArea>
  );
}
