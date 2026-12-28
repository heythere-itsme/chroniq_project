"use client";
import { addTaskSchema } from "@/lib/utils/FormSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { AlarmClockCheck, CalendarIcon, ChevronDown } from "lucide-react";
import { Calendar } from "../ui/calendar";
import { toast } from "sonner";
import Tags from "./tags";
import { useQueryClient } from "@tanstack/react-query";
import { useSubTaskStore } from "@/lib/utils/Context";
import { Checkbox } from "../ui/checkbox";
import { handleDelete, HandleTasksSubmit } from "@/lib/utils/TasknMeet";
import type { taskType } from "@/index";
import { differenceInCalendarDays, isAfter } from "date-fns";
import { SubTaskForm } from "./SubTaskForm";
import { emitMascot } from "@/lib/utils/mascotStore";

export const AddTaskPopOver = ({ task }: { task?: taskType }) => {

  const subTasks = useSubTaskStore((state) => state.subTasks);
  const setSubTasks = useSubTaskStore((state) => state.setSubTasks);

  const query = useQueryClient();

  function getTaskStatus({
    end_date,
    is_completed,
    completed_at,
  }: {
    end_date: string | Date;
    is_completed: boolean;
    completed_at?: Date | string | null;
  }) {
    const end = new Date(end_date);

    if (!is_completed) {
      const diff = differenceInCalendarDays(end, new Date());
      return diff >= 0
        ? `${diff} day${diff !== 1 ? "s" : ""} left`
        : `Overdue by ${Math.abs(diff)} day${Math.abs(diff) !== 1 ? "s" : ""}`;
    }

    if (completed_at) {
      const completedDate = new Date(completed_at);
      const completed = dateFxn(completedDate);

      if (isAfter(completedDate, end)) {
        const lateDays = differenceInCalendarDays(completedDate, end);
        return `Late submission by ${lateDays} day${lateDays !== 1 ? "s" : ""}`;
      } else {
        return `Early completion @ ${completed}`;
      }
    }

    return "Completed";
  }

  const form = useForm<z.infer<typeof addTaskSchema>>({
    resolver: zodResolver(addTaskSchema),
    defaultValues: {
      task_title: "",
      task_description: "",
      task_priority: "High",
      is_public: false,
      start_date: undefined,
      end_date: undefined,
      is_completed: false,
      activity_status: "Not Started",
    },
  });

  useEffect(() => {
    if (task) {
      form.reset({
        task_title: task.task_title ?? "",
        task_description: task.task_description ?? "",
        task_priority: task.task_priority ?? "High",
        is_public: task.is_public ?? false,
        is_completed: task.is_completed ?? false,
        start_date: task.start_date ? new Date(task.start_date) : undefined,
        end_date: task.end_date ? new Date(task.end_date) : undefined,
        activity_status: task.activity_status ?? "Not Started",
      });
    }
  }, [task, form]);

  const onSubmit = async (data: z.infer<typeof addTaskSchema>) => {
    const result = await HandleTasksSubmit({ data, subTasks, task });
    if (result) {
      setSubTasks([]); // clear local state
      if (task?.id) {
        if (!task.is_completed && data.is_completed) {
          emitMascot("task:complete");
        }
      } else {
        emitMascot("task:create");
      }
      toast.success(
        task?.id ? "Task updated successfully!" : "Task created successfully!"
      );
      await query.invalidateQueries({ queryKey: ["tasks"] });
      await query.invalidateQueries({ queryKey: ["sub_tasks"] });
      if (!task?.id) {
        form.reset();
      }
    }
  };

  const dateFxn = (date: Date) => {
    const dateform = new Date(date).toLocaleString("en-GB", {
      month: "short",
      day: "2-digit",
      year: "2-digit",
    });
    return dateform;
  };

  return (
    <div className="popOverStyle">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Action Bar (clears Sheet close chevron) */}
          <div className="flex items-center justify-end gap-2 pr-8">
            <Button
              type="button"
              onClick={() => {
                if (task) {
                  handleDelete({ data: task, table: "tasks", query });
                }
              }}
              className="h-8 px-3 cursor-pointer bg-alert-accent/25 hover:bg-alert-accent/45 border border-alert-accent/40 text-sm"
              disabled={!task}
            >
              {task ? (task.is_deleted ? "Restore" : "Delete") : "Delete"}
            </Button>
            <Button
              type="submit"
              className="h-8 px-4 cursor-pointer bg-Selected hover:bg-Selected/90 !text-black text-sm font-semibold"
            >
              Save
            </Button>
          </div>

          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <FormField
                control={form.control}
                name="is_completed"
                render={({ field }) => (
                  <FormItem className="shrink-0">
                    <FormControl>
                      <Checkbox
                        className="border rounded-[4px] size-5 shrink-0"
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="task_title"
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-0">
                    <FormControl>
                      <Input
                        placeholder="Add Title"
                        type="text"
                        {...field}
                        value={field.value ?? ""}
                        className="!text-xl sm:!text-2xl font-semibold min-h-10 w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex items-center gap-2 text-text-secondary">
              <AlarmClockCheck className="size-4 shrink-0" />
              <h5 className="font-semibold text-xs leading-normal">
                {task ? getTaskStatus(task) : "New task"}
              </h5>
            </div>
          </div>
          <div className="w-full h-px bg-white/15" />{" "}
          {/* Separator */}
          {/* Middle */}
          <div className="space-y-2">
            {/* Status */}
            <div className="flex items-start gap-20">
              <div className="w-20">
                <h4>Status</h4>
                <h4 className="font-semibold">
                  {form.watch("activity_status") || "Select"}
                </h4>
              </div>
              <FormField
                control={form.control}
                name="activity_status"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="bg-button-prim border border-white/10 cursor-pointer h-8 min-w-[44px]">
                          <ChevronDown className="size-4 shrink-0" />
                        </SelectTrigger>
                        <SelectContent className="bg-primary-dark border-primary-light">
                          <SelectGroup>
                            <SelectItem value="Not Started">
                              <Tags
                                name="Not Started"
                                color="rgba(201, 111, 107, 0.16)"
                                dotcolor="#c96f6b"
                              />
                            </SelectItem>
                            <SelectItem value="In Progress">
                              <Tags
                                name="In Progress"
                                color="rgba(110, 156, 196, 0.16)"
                                dotcolor="#6e9cc4"
                              />
                            </SelectItem>
                            <SelectItem value="Completed">
                              <Tags
                                name="Completed"
                                color="rgba(93, 168, 122, 0.18)"
                                dotcolor="#5da87a"
                              />
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Priority */}
            <div className="flex items-start gap-20">
              <div className="w-20">
                <h4>Priority</h4>
                <h4 className="font-semibold">
                  {form.watch("task_priority") || "Select"}
                </h4>
              </div>
              <FormField
                control={form.control}
                name="task_priority"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="bg-button-prim border border-white/10 cursor-pointer h-8 min-w-[44px]">
                          <ChevronDown className="size-4 shrink-0" />
                        </SelectTrigger>
                        <SelectContent className="bg-primary-dark w-fit">
                          <SelectGroup>
                            <SelectItem value="High">
                              <Tags
                                name="High"
                                color="rgba(93, 168, 122, 0.18)"
                                dotcolor="#5da87a"
                              />
                            </SelectItem>
                            <SelectItem value="Low">
                              <Tags
                                name="Low"
                                color="rgba(210, 162, 86, 0.18)"
                                dotcolor="#d2a256"
                              />
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Dates */}
            <div className="flex items-center">
              <div className="flex gap-4">
                <div className="w-20">
                  <h4>Start Date</h4>
                  <h4 className="font-semibold">
                    {form.watch("start_date")
                      ? dateFxn(form.watch("start_date"))
                      : "Select"}
                  </h4>
                </div>
                <div className="w-20">
                  <h4>End Date</h4>
                  <h4 className="font-semibold">
                    {form.watch("end_date")
                      ? dateFxn(form.watch("end_date"))
                      : "Select"}
                  </h4>
                </div>
              </div>
              <FormField
                control={form.control}
                name="start_date" // bind just one field for integration, set both manually
                render={() => (
                  <FormItem className="flex">
                    <Popover>
                      <PopoverTrigger
                        asChild
                        className="bg-[hsl(0,0%,20%)] cursor-pointer px-1 py-1 h-8 w-8 rounded-[4px]"
                      >
                        <CalendarIcon size={15} />
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="range"
                          selected={{
                            from: form.watch("start_date"),
                            to: form.watch("end_date"),
                          }}
                          onSelect={(range) => {
                            if (range?.from) form.setValue("start_date", range.from);
                            if (range?.to) form.setValue("end_date", range.to);
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Assign To *feature not avaliable */}
            <div className="w-20">
              <h4>Assigned To</h4>
              <h4 className="font-semibold">{"No One"}</h4>
            </div>
            {/* Description */}
            <div>
              <h4>Description</h4>
              <FormField
                control={form.control}
                name="task_description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        className="w-full overflow-y-auto font-semibold"
                        placeholder="Add Description"
                        type="text"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="w-full h-px bg-white/15" />{" "}
          {/* Separator */}
          {/* Subtask Section */}
          <div className="mt-3">
            <SubTaskForm id={task?.id} />
          </div>
        </form>
      </Form>
    </div>
  );
};
