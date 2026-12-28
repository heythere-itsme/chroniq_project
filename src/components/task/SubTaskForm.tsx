"use client";
import React from "react";
import SubTaskRow from "./SubTaskRow";
import { useSSubTasks } from "@/lib/(fetchings)/fetchClient";
import { useSubTaskStore } from "@/lib/utils/Context";
import { subTaskSchema } from "@/lib/utils/FormSchemas";
import { z } from "zod";
import { nanoid } from "nanoid";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { format } from "date-fns";
import { PlusIcon } from "lucide-react";
import { AddSubTask } from "../DashboardPage/dashHandle-button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import Tags from "./tags";

type SubTaskSchema = z.infer<typeof subTaskSchema>;

export const AddSubTaskForm = () => {

  const addSubTask = useSubTaskStore((state) => state.addSubTask);

  const form = useForm<SubTaskSchema>({
    resolver: zodResolver(subTaskSchema),
    defaultValues: {
      sub_task_title: "",
      task_description: "",
      end_date: undefined,
      is_completed: false,
      priority: "High",
    },
  });

  const onSubmit = (values: SubTaskSchema) => {
    const newSubTask = {
      id: nanoid(),
      ...values,
      is_completed: values.is_completed ?? false,
      end_date: new Date(values.end_date),
    };
    addSubTask(newSubTask)
    form.reset();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation()
          form.handleSubmit(onSubmit)(e);
        }}
        className="space-y-4 w-full"
      >
        <h4 className="font-semibold">Sub Task Form</h4>

        <div className="space-y-3">
          <FormField
            control={form.control}
            name="sub_task_title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Title"
                    {...field}
                    className="w-full text-sm font-semibold"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-3 items-center justify-between">
            <h5 className="text-sm text-text-secondary shrink-0">Priority</h5>
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-3 items-center justify-between">
            <h5 className="text-sm text-text-secondary shrink-0">Due By</h5>
            <FormField
              control={form.control}
              name="end_date"
              render={({ field }) => (
                <FormItem>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button type="button" className="bg-primary-light cursor-pointer h-8 px-3 text-xs hover:bg-button-prim">
                          {field.value ? format(field.value, "PPP") : "Select"}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="task_description"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <textarea
                    placeholder="Description"
                    {...field}
                    rows={3}
                    className="w-full rounded-[6px] border border-white/10 bg-primary-dark px-3 py-2 text-sm resize-none"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="button"
            className="h-8 px-3 bg-Selected hover:bg-Selected/90 !text-black font-semibold cursor-pointer rounded-[6px] inline-flex items-center gap-1.5"
            onClick={form.handleSubmit(onSubmit)}
          >
            <PlusIcon className="size-4 shrink-0" stroke="#000" />
            <span>Add</span>
          </Button>
        </div>
      </form>
    </Form>
  );
};

export const SubTaskForm = ({ id }: { id?: string }) => {
  const { data: tasks = [], error } = useSSubTasks({ Tid: id });
  const subTasks = useSubTaskStore((state) => state.subTasks);

  return (
    <div>
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className="cursor-pointer">
            <AddSubTask />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[min(320px,90vw)] bg-Secondary border border-white/15">
          <AddSubTaskForm />
        </PopoverContent>
      </Popover>

      <div className="overflow-y-auto max-h-[360px] w-full space-y-2 mt-3">
        {error && <h4>Error: Try Later</h4>}
        {tasks.map((task) => (
          <SubTaskRow task={task} key={task.id} />
        ))}
        {(Array.isArray(subTasks) ? subTasks : []).map((task, key) => (
          <SubTaskRow task={task} key={key} />
        ))}
      </div>
    </div>
  );
};
