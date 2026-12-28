import React from "react";
import type { meetingType, noteType, taskType, UserProfile } from "@/index";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { AddTaskPopOver } from "./Pop-Overs";
import PopOverMeet from "../Meeting/PopOverMeet";
import Tiptap from "../Notes/Tiptap";
import CalenderPopOver from "../Calendar/CalenderPopOver";
import { type SheetData, useSheetStore } from "@/lib/utils/SheetContext";
import ChangeUserDetails from "../Settings/ChangeForm";

const SheetContainer = () => {
  const { isOpen, closeSheet, type, data, returnFocusEl, clearReturnFocus } =
    useSheetStore();

  const getContent = (sheetData: SheetData) => {
    switch (type) {
      case "task":
        return <AddTaskPopOver task={(sheetData as taskType | null) ?? undefined} />
      case "meeting":
        return <PopOverMeet Meet={(sheetData as meetingType | null) ?? undefined} />
      case "note":
        return <Tiptap data={(sheetData as noteType | null) ?? undefined}/>
      case "calendar":
        return sheetData instanceof Date ? <CalenderPopOver date={sheetData}/> : null
      case "user":
        return sheetData && !(sheetData instanceof Date) && "avatar_url" in sheetData
          ? <ChangeUserDetails data={sheetData as UserProfile} />
          : null
      default:
        return null
    }
  }

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeSheet();
      }}
    >
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          if (returnFocusEl && returnFocusEl.isConnected) {
            e.preventDefault();
            returnFocusEl.focus();
          }
          clearReturnFocus();
        }}
      >
        <SheetTitle className="sr-only">
          {type === "task"
            ? data && "task_title" in data
              ? `Edit task: ${data.task_title}`
              : "Create task"
            : type === "meeting"
            ? "Meeting details"
            : type === "note"
            ? "Note editor"
            : type === "calendar"
            ? "Calendar details"
            : type === "user"
            ? "Edit profile"
            : "Details panel"}
        </SheetTitle>
        {getContent(data)}
      </SheetContent>
    </Sheet>
  )
};

export default SheetContainer;
