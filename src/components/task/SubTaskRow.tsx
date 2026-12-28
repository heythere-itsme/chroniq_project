import type { SubTask } from "@/index";
import { format } from "date-fns";
import React, { useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { createClient } from "@/lib/supabase/client";
import { Button } from "../ui/button";
import { useSubTaskStore } from "@/lib/utils/Context";
import { Input } from "../ui/input";
import { useQueryClient } from "@tanstack/react-query";
import Tags from "./tags";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CalendarIcon, Ellipsis } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";

const SubTaskRow = ({ task }: { task: SubTask }) => {
  const queryClient = useQueryClient();

  const subTasks = useSubTaskStore((s) => s.subTasks);
  const setSubTasks = useSubTaskStore((s) => s.setSubTasks);

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    sub_task_title: task.sub_task_title,
    task_description: task.task_description,
    end_date: task.end_date,
    priority: task.priority,
  });

  const handleCheck = async (id: string) => {
    const supabase = createClient();
    if (task.task_id) {
      const { error } = await supabase
        .from("sub_tasks")
        .update({ is_completed: !task.is_completed })
        .eq("id", id);
      if (error) console.log(error);
    } else {
      setSubTasks(
        subTasks.map((t) =>
          t.id === task.id ? { ...t, is_completed: !t.is_completed } : t
        )
      );
    }
    queryClient.invalidateQueries({ queryKey: ["sub_tasks"] });
    queryClient.invalidateQueries({ queryKey: ["tasks"] }); // i added this line
  };

  const handleDelete = async () => {
    const supabase = createClient();
    if (task.task_id) {
      const { error } = await supabase
        .from("sub_tasks")
        .delete()
        .eq("id", task.id);
      if (error) console.log(error, "delete");
    } else {
      setSubTasks(subTasks.filter((t) => t.id !== task.id));
    }
    queryClient.invalidateQueries({ queryKey: ["sub_tasks"] });
  };

  const handleEditSubmit = async () => {
    const supabase = createClient();
    if (task.task_id) {
      const { error } = await supabase
        .from("sub_tasks")
        .update({
          sub_task_title: editData.sub_task_title,
          task_description: editData.task_description,
          end_date: editData.end_date,
          priority: editData.priority,
        })
        .eq("id", task.id);
      if (error) {
        console.log(error);
      }
    } else {
      setSubTasks(
        subTasks.map((t) => (t.id === task.id ? { ...t, ...editData } : t))
      );
    }
    setIsEditing(false);
    queryClient.invalidateQueries({ queryKey: ["sub_tasks"] });
  };

  return (
    <div className="py-1 w-full">
      <div className="SubTask-Row justify-between gap-3 w-full">
        {!isEditing ? (
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Checkbox
                  onClick={() => handleCheck(task.id)}
                  checked={task.is_completed}
                  className="size-5 shrink-0"
                />
                <h4 className="text-sm font-medium truncate min-w-0">{task.sub_task_title}</h4>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-secondary shrink-0">
                <span>Due:</span>
                <span className="font-medium text-text-primary tabular-nums">
                  {format(new Date(task.end_date), "PP")}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pl-7">
              <h5 className="text-xs !text-text-secondary truncate min-w-0 flex-1">{task.task_description}</h5>
              <div className="flex items-center gap-1.5 shrink-0">
                <Tags
                  name={task.priority}
                  color={
                    task.priority === "High"
                      ? "rgba(42,172,82,.3)"
                      : task.priority === "Medium"
                      ? "rgba(153,102,255,.3)"
                      : "rgba(254,231,92,.3)"
                  }
                  dotcolor={
                    task.priority === "High"
                      ? "hsl(120, 60%, 50%)"
                      : task.priority === "Medium"
                      ? "hsl(260, 60%, 50%)"
                      : "hsl(60, 60%, 50%)"
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full min-w-0 space-y-3 p-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Input
                value={editData.sub_task_title || ""}
                onChange={(e) =>
                  setEditData({ ...editData, sub_task_title: e.target.value })
                }
                placeholder="Title"
                className="flex-1 min-w-[160px]"
              />

              {/* Calendar */}
              <div className="flex gap-2 items-center shrink-0">
                <span className="text-xs text-text-secondary">
                  {editData.end_date
                    ? format(new Date(editData.end_date), "PPP")
                    : "No date"}
                </span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label="Pick subtask due date"
                      className="inline-flex items-center justify-center size-8 rounded-[6px] bg-Secondary hover:bg-button-prim cursor-pointer"
                    >
                      <CalendarIcon className="size-4 shrink-0" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={
                        editData.end_date
                          ? new Date(editData.end_date)
                          : undefined
                      }
                      onSelect={(date) => {
                        if (date) {
                          setEditData({ ...editData, end_date: date });
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Input
                value={editData.task_description || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    task_description: e.target.value,
                  })
                }
                placeholder="Description"
                className="flex-1 min-w-[160px]"
              />
              {/* priority */}
              <div className="flex gap-1.5 items-center shrink-0">
                <span className="text-xs text-text-secondary">Priority:</span>
                <Select
                  value={editData.priority}
                  onValueChange={(value) =>
                    setEditData({ ...editData, priority: value })
                  }
                >
                  <SelectTrigger className="w-fit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-Secondary z-50">
                    <SelectGroup>
                      <SelectItem value="High">
                        <Tags
                          name="High"
                          color="rgba(42,172,82,.3)"
                          dotcolor="hsl(120, 60%, 50%)"
                        />
                      </SelectItem>
                      <SelectItem value="Medium">
                        <Tags
                          name="Medium"
                          color="rgba(153,102,255,.3)"
                          dotcolor="hsl(260, 60%, 50%)"
                        />
                      </SelectItem>
                      <SelectItem value="Low">
                        <Tags
                          name="Low"
                          color="rgba(254,231,92,.3)"
                          dotcolor="hsl(60, 60%, 50%)"
                        />
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Button */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-Secondary hover:bg-button-prim cursor-pointer h-8 px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleEditSubmit}
                className="bg-Selected hover:bg-Selected/90 !text-black font-semibold cursor-pointer h-8 px-3 text-xs"
              >
                Save
              </Button>
            </div>
          </div>
        )}
        {!isEditing && (
          <DropdownMenu>
            <DropdownMenuTrigger
              asChild
            >
              <button
                type="button"
                aria-label="Subtask actions"
                className="inline-flex items-center justify-center bg-Secondary rounded-[6px] size-8 shrink-0 cursor-pointer hover:bg-button-prim transition-colors"
              >
                <Ellipsis className="size-4 rotate-90" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="bg-Secondary space-y-2">
              <DropdownMenuItem onClick={() => setIsEditing(true)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
};

export default SubTaskRow;
