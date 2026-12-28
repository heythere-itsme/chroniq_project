"use client";
import { toast } from "sonner";
import { addMeetings, addTaskSchema } from "./FormSchemas";
import { z } from "zod";
import { createClient } from "../supabase/client";
import type { meetingType, SubTask, taskType } from "@/index";
import { formatSeconds } from "@/components/Timer/Segment";
import type { QueryClient } from "@tanstack/react-query";
import { emitMascot } from "./mascotStore";

const stripSubTaskId = (subTask: SubTask) => {
  const { sub_task_title, task_description, end_date, is_completed, priority } =
    subTask;
  return { sub_task_title, task_description, end_date, is_completed, priority };
};

const HandleTasksSubmit = async ({
  data,
  subTasks = [],
  task,
}: {
  data: z.infer<typeof addTaskSchema>;
  subTasks?: SubTask[];
  task?: taskType | null;
}) => {
  const {
    task_description,
    task_priority,
    task_title,
    is_public,
    start_date,
    end_date,
    is_completed,
    activity_status,
  } = data;

  if (task?.id) {
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("tasks")
      .update({
        task_description,
        task_title,
        task_priority,
        start_date,
        end_date,
        is_public,
        is_completed,
        activity_status,
      })
      .eq("id", task.id);

    if (updateError) {
      toast.error(`Error updating task: ${updateError.message}`);
      return false;
    }

    if (subTasks.length > 0) {
      const results = await Promise.all(
        subTasks.map((subTask) =>
          supabase.from("sub_tasks").insert({
            task_id: task.id,
            ...stripSubTaskId(subTask),
          })
        )
      );
      const subTaskError = results.find((res) => res.error)?.error;
      if (subTaskError) {
        toast.error(`Error adding subtasks: ${subTaskError.message}`);
        return false;
      }
    }

    return true;
  } else {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      toast.error("User not authenticated");
      return false;
    }

    const { data: taskid, error: insertError } = await supabase
      .from("tasks")
      .insert({
        user_id: user.id,
        task_description,
        task_title,
        task_priority,
        start_date,
        end_date,
        is_public,
        is_completed,
        activity_status,
      })
      .select("id")
      .single();

    if (insertError || !taskid?.id) {
      toast.error(`Error inserting task: ${insertError?.message ?? "Unknown error"}`);
      return false;
    }

    if (subTasks.length > 0) {
      const results = await Promise.all(
        subTasks.map((subTask) =>
          supabase.from("sub_tasks").insert({
            task_id: taskid.id,
            ...stripSubTaskId(subTask),
          })
        )
      );
      const subTaskError = results.find((res) => res.error)?.error;
      if (subTaskError) {
        toast.error(`Error adding subtasks: ${subTaskError.message}`);
        return false;
      }
    }
    return true;
  }
};

const HandleMeetSubmit = async ({
  data,
  Meet,
}: {
  data: z.infer<typeof addMeetings>;
  Meet?: meetingType | null;
}): Promise<boolean> => {
  const { date_time, is_completed, title, description, venue, priority } = data;

  if (Meet?.id) {
    const supabase = createClient();
    const { error } = await supabase
      .from("meetings")
      .update({
        title,
        description,
        date_time,
        venue,
        is_completed,
        priority,
      })
      .eq("id", Meet.id);

    if (error) {
      toast.error(`Error updating meeting: ${error.message}`);
      return false;
    }
  } else {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      toast.error("User not authenticated");
      return false;
    }

    const { error: insertError } = await supabase.from("meetings").insert({
      user_id: user.id,
      title,
      description,
      date_time,
      is_completed,
      venue,
      priority,
    });

    if (insertError) {
      toast.error(`Error creating meeting: ${insertError.message}`);
      return false;
    }
  }
  return true;
};

const handleCheck = async ({
  task,
  table,
  query,
}: {
  task: meetingType | taskType;
  table: string;
  query: QueryClient;
}) => {
  const supabase = createClient();
  const { error } = await supabase
    .from(table)
    .update({
      is_completed: !task.is_completed,
      completed_at: new Date().toISOString(),
    })
    .eq("id", task.id);

  if (error) {
    emitMascot("api:error");
    toast.error(error.message);
    return;
  }

  if (table === "tasks" && !task.is_completed) {
    const cachedTasks = query.getQueryData<taskType[]>(["tasks"]);
    const remainingActive = (cachedTasks ?? []).filter(
      (t) => !t.is_deleted && !t.is_completed && t.id !== task.id
    );
    if (cachedTasks && remainingActive.length === 0) {
      emitMascot("task:complete_all", { force: true });
    } else {
      emitMascot("task:complete");
    }
  }

  query.invalidateQueries({ queryKey: [table] });
};

const handleDelete = async ({
  data,
  table,
  query,
}: {
  data: meetingType | taskType;
  table: string;
  query: QueryClient;
}) => {
  if (!data) {
    toast.error("No data found");
    return;
  }

  const supabase = createClient();
  const { error } = await supabase
    .from(table)
    .update({
      is_deleted: !data.is_deleted,
      deleted_at: new Date().toISOString(),
    })
    .eq("id", data.id);

  if (error) {
    console.error(error, "Delete");
    emitMascot("api:error");
    toast.error(`Error updating item: ${error.message}`);
    return;
  }

  if (table === "tasks" && !data.is_deleted) {
    emitMascot("task:delete");
  }
  toast.success(data.is_deleted ? "Restored" : "Moved to Trash");
  query.invalidateQueries({ queryKey: [table] });
};

const handleUsedSeconds = async ({
  totalUsed,
  id,
}: {
  totalUsed: number;
  id: string;
}) => {
  // Pausing — update Supabase
  const supabase = createClient();
  const { error } = await supabase
    .from("timer")
    .update({
      used: formatSeconds(totalUsed),
    })
    .eq("id", id);

  if (error) console.error(error?.message);
};

const handleTimerDelete = async ({
  id,
  query,
}: {
  id: string;
  query: QueryClient;
}) => {
  const supabase = createClient();
  const { error } = await supabase.from("timer").delete().eq("id", id);
  if (error) {
    console.error(error.message);
    toast.error(`Error deleting timer: ${error.message}`);
    return;
  }
  await query.invalidateQueries({ queryKey: ["timer"] });
};

const updateTaskDates = async ({
  id,
  start_date,
  end_date,
}: {
  id: string;
  start_date: string;
  end_date: string;
}): Promise<{ ok: boolean; error?: string }> => {
  const supabase = createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ start_date, end_date })
    .eq("id", id);

  if (error) {
    console.error("Error updating task dates:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
};

const updateTaskStatus = async ({
  id,
  activity_status,
  is_completed,
  completion_per,
}: {
  id: string;
  activity_status: taskType["activity_status"];
  is_completed: boolean;
  completion_per?: number;
}): Promise<{ ok: boolean; error?: string }> => {
  const supabase = createClient();
  const patch: Record<string, unknown> = {
    activity_status,
    is_completed,
    completed_at: is_completed ? new Date().toISOString() : null,
  };
  if (typeof completion_per === "number") {
    patch.completion_per = completion_per;
  }

  const { error } = await supabase.from("tasks").update(patch).eq("id", id);

  if (error) {
    console.error("Error updating task status:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
};

export {
  HandleTasksSubmit,
  handleCheck,
  handleDelete,
  HandleMeetSubmit,
  handleUsedSeconds,
  handleTimerDelete,
  updateTaskDates,
  updateTaskStatus,
};
