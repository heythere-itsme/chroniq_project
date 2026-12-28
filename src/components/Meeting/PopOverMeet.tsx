"use client";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlarmClockCheck,
  CalendarIcon,
  ChevronDown,
} from "lucide-react";
import { z } from "zod";
import { addMeetings } from "@/lib/utils/FormSchemas";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import { Button } from "../ui/button";
import { handleDelete, HandleMeetSubmit } from "@/lib/utils/TasknMeet";
import { useQueryClient } from "@tanstack/react-query";
import { meetingType } from "@/index";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "../ui/select";
import Tags from "../task/tags";

const PopOverMeet = ({ Meet }: { Meet?: meetingType }) => {
  const query = useQueryClient();

  // Form setup

  const form = useForm<z.infer<typeof addMeetings>>({
    resolver: zodResolver(addMeetings),
    defaultValues: {
      title: "",
      description: "",
      venue: "",
      date_time: undefined,
      is_completed: false,
      priority: "High",
    },
  });

  useEffect(() => {
    if (Meet) {
      form.reset({
        title: Meet.title ?? "",
        description: Meet.description ?? "",
        venue: Meet.venue ?? "",
        date_time: Meet.date_time ? new Date(Meet.date_time) : undefined,
        is_completed: Meet.is_completed !== undefined ? Meet.is_completed : false,
        priority: Meet.priority ?? "High",
      });
    }
  }, [Meet, form]);

  // Temporary state for date and time
  // This is to handle the date and time separately before combining them

  const [tempDate, setTempDate] = React.useState<Date | undefined>(
    Meet?.date_time ? new Date(Meet.date_time) : undefined
  );
  const [tempTime, setTempTime] = React.useState(
    Meet?.date_time
      ? new Date(Meet.date_time).toTimeString().slice(0, 8)
      : "00:00:00"
  );

  useEffect(() => {
    setTempDate(Meet?.date_time ? new Date(Meet.date_time) : undefined);
    setTempTime(
      Meet?.date_time
        ? new Date(Meet.date_time).toTimeString().slice(0, 8)
        : "00:00:00"
    );
  }, [Meet]);

  const dateFxn = (date: Date) => {
    return date.toLocaleDateString("en-GB", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const timeFxn = (date: Date) => {
    return date.toTimeString().slice(0, 5);
  };

  const combineDateTime = (date?: Date, timeString?: string) => {
    if (!date || !timeString) return;

    const [h, m, s] = timeString.split(":").map(Number);
    const final = new Date(date);
    final.setHours(h || 0);
    final.setMinutes(m || 0);
    final.setSeconds(s || 0);

    form.setValue("date_time", final);
  };

  // Handle form submission

  const OnSubmit = async (data: z.infer<typeof addMeetings>) => {
    const ok = await HandleMeetSubmit({ data, Meet });
    if (!ok) return;
    toast.success(Meet?.id ? "Meeting updated successfully!" : "Meeting created successfully!");
    query.invalidateQueries({ queryKey: ["meetings"] });
    if (!Meet?.id) {
      form.reset();
      setTempDate(undefined);
      setTempTime("00:00:00");
    }
  };

  return (
    <div className="popOverStyle">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(OnSubmit)} className="space-y-4">
          {/* Action Bar (clears Sheet close chevron) */}
          <div className="flex items-center justify-end gap-2 pr-8">
            <Button
              type="button"
              onClick={() => {
                if (Meet) {
                  handleDelete({ data: Meet, table: "meetings", query });
                }
              }}
              className="h-8 px-3 cursor-pointer bg-alert-accent/25 hover:bg-alert-accent/45 border border-alert-accent/40 text-sm"
              disabled={!Meet}
            >
              {Meet ? (Meet.is_deleted ? "Restore" : "Delete") : "Delete"}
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
                  <FormItem className="flex items-center shrink-0">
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
                name="title"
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
                {Meet ? "Scheduled meeting" : "New meeting"}
              </h5>
            </div>
          </div>
          <div className="w-full h-px bg-white/15" />{" "}
          {/* Separator */}

          {/* Middle */}
          <div className="space-y-2">
            {/* Priority */}
            <div className="flex items-start gap-20">
              <div className="w-20">
                <h4>Priority</h4>
                <h4 className="font-semibold">
                  {form.watch("priority") || "Select"}
                </h4>
              </div>
              <FormField
                control={form.control}
                name="priority"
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
                                color="rgba(42,172,82,.3)"
                                dotcolor="hsl(120, 60%, 50%)"
                              />
                            </SelectItem>
                            <SelectItem value="Medium">
                              <Tags
                                name="Medium"
                                color="rgba(100,149,237,.3)" // You can change this if you want a different visual
                                dotcolor="hsl(220, 60%, 60%)"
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
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* date and time */}
            <div className="flex items-center">
              <div className="flex gap-4">
                <div className="w-20">
                  <h4>Date</h4>
                  <h4 className="font-semibold">
                    {form.watch("date_time")
                      ? dateFxn(form.watch("date_time"))
                      : "Select"}
                  </h4>
                </div>
                <div className="w-20">
                  <h4>Time</h4>
                  <h4 className="font-semibold">
                    {form.watch("date_time")
                      ? timeFxn(form.watch("date_time"))
                      : "Select"}
                  </h4>
                </div>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="bg-[hsl(0,0%,20%)] cursor-pointer px-2 py-2 h-8 w-8 rounded-[4px] flex items-center justify-center">
                    <CalendarIcon size={15} />
                  </button>
                </PopoverTrigger>

                <PopoverContent
                  className="w-auto overflow-hidden p-4 space-y-2"
                  align="start"
                >
                  {/* Calendar Selector */}
                  <Calendar
                    mode="single"
                    selected={tempDate}
                    captionLayout="dropdown"
                    onSelect={(date) => {
                      setTempDate(date);
                      combineDateTime(date, tempTime);
                    }}
                  />

                  {/* Time Selector */}
                  <Input
                    type="time"
                    step="1"
                    value={tempTime}
                    onChange={(e) => {
                      setTempTime(e.target.value);
                      combineDateTime(tempDate, e.target.value);
                    }}
                    className="w-[130px] bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
                  />
                </PopoverContent>
              </Popover>
            </div>
            {/* Invite */}
            <div className="w-20">
              <h4>Invite</h4>
              <h4 className="font-semibold">{"No One"}</h4>
              </div>
            {/* Venue */}
            <div>
              <h4>Venue</h4>
              <FormField
              control={form.control}
              name="venue"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Add Venue" type="text" {...field} className="w-full overflow-y-auto font-semibold"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            </div>
            {/* Description */}
            <div>
              <h4>Description</h4>
              <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Add Description" {...field} className="w-full overflow-y-auto font-semibold"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default PopOverMeet;
