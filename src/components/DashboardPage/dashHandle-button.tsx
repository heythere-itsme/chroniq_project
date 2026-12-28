"use client";
import { ChevronDown, Handshake, PlusCircle, SquareCheck, StickyNote } from "lucide-react";
import React, { JSX } from "react";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { useSheetStore } from "@/lib/utils/SheetContext";

export const ButtonComponent = ({
  name,
  type,
  compo,
  onClick,
  className,
}: {
  name: string;
  type: string;
  compo: JSX.Element;
  onClick?: () => void;
  className?: string;
}) => {
  const { openSheet } = useSheetStore();

  const variantClasses =
    type === "delete"
      ? "bg-alert-accent/80 hover:bg-alert-accent"
      : "bg-primary-accent/90 hover:bg-Selected";

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center justify-center rounded-[8px] min-h-9 px-3 py-1.5 gap-2 cursor-pointer transition-colors whitespace-nowrap",
          variantClasses,
          className
        )}
      >
        <span className="inline-flex items-center justify-center shrink-0">{compo}</span>
        <span className="text-sm font-medium leading-normal">{name}</span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="More create options"
          className="inline-flex items-center justify-center h-9 w-9 cursor-pointer bg-Secondary hover:bg-primary-light border border-white/10 rounded-[8px] transition-colors shrink-0"
        >
          <ChevronDown className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-Secondary border border-white/10">
          <DropdownMenuItem onClick={() => openSheet("task")} className="cursor-pointer gap-2">
            <SquareCheck className="size-4 shrink-0" />
            Task
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openSheet("meeting")} className="cursor-pointer gap-2">
            <Handshake className="size-4 shrink-0" />
            Meeting
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openSheet("note")} className="cursor-pointer gap-2">
            <StickyNote className="size-4 shrink-0" />
            Note
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const AddSubTask = () => {
  return (
    <span className="inline-flex gap-2 px-4 py-2 bg-button-prim hover:bg-Selected hover:text-black rounded-[8px] cursor-pointer items-center text-sm font-medium transition-colors">
      <PlusCircle className="size-4 shrink-0" />
      <span>Sub Task</span>
    </span>
  );
};
