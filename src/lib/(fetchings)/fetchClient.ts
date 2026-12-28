'use client'
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { type Dispatch, type SetStateAction, useEffect, useId, useRef } from "react"
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "../supabase/client";
import { toast } from "sonner";

export const handleLogout = async ( ) => {
    const supabase = createClient();
    const {error} = await supabase.auth.signOut();
    if (error) toast.error('Error')
}

export const checkSession = async (setIsLoggedIn: Dispatch<SetStateAction<boolean>>) => {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  setIsLoggedIn(Boolean(session));
};

const REQUEST_TIMEOUT_MS = 15_000;

function withTimeout<T>(promise: PromiseLike<T>, ms = REQUEST_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Request timed out. Please try again."));
    }, ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export const useData = ({table, date} : {table: string; date: string}) => {
  const queryClient = useQueryClient()
  const channelId = useId();
  const channelRef = useRef<RealtimeChannel | null>(null);

  const fetchRows = async ({ signal }: { signal?: AbortSignal }) => {
    const supabase = createClient();
    const req = supabase.from(table).select("*").order(date, { ascending: true });
    const abortable =
      signal && typeof req.abortSignal === "function" ? req.abortSignal(signal) : req;
    const { data, error } = await withTimeout(abortable);
    if (error) throw error
    return data
  }

  const query = useQuery({
    queryKey: [table],
    queryFn: fetchRows,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    placeholderData: (previous) => previous,
  })

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`${table}-${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: table }, () => {
        queryClient.invalidateQueries({ queryKey: [table] })
      })
      .subscribe()

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    }
  }, [queryClient, table, channelId])

  return query
}

export const useSSubTasks = ({Tid}: {Tid: string | undefined}) => {
  const queryClient = useQueryClient();
  const channelId = useId();
  const channelRef = useRef<RealtimeChannel | null>(null);

  const fetchSubTasks = async ({ signal }: { signal?: AbortSignal }) => {
    const supabase = createClient();
    const req = supabase
      .from("sub_tasks")
      .select("*")
      .eq('task_id', Tid)
      .order("end_date", { ascending: true });
    const abortable =
      signal && typeof req.abortSignal === "function" ? req.abortSignal(signal) : req;
    const { data, error } = await withTimeout(abortable);

    if (error) throw error;
    return data;
  };

  const query = useQuery({
    queryKey: ["sub_tasks", Tid],
    queryFn: fetchSubTasks,
    enabled: !!Tid,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    placeholderData: (previous) => previous,
  });

  useEffect(() => {
    if (!Tid || channelRef.current) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`subtasks-realtime-${Tid}-${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "sub_tasks", filter: `task_id=eq.${Tid}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["sub_tasks", Tid] });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [Tid, queryClient, channelId]);

  return query;
};


