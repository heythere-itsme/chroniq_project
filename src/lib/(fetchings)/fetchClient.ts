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

export const useData = ({table, date} : {table: string; date: string}) => {
  const queryClient = useQueryClient()
  const channelId = useId();
  const channelRef = useRef<RealtimeChannel | null>(null);

  const fetchMeets = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from(table).select("*").order(date, { ascending: true })
    if (error) throw error
    return data
  }

  const query = useQuery({
    queryKey: [table],
    queryFn: fetchMeets,
    staleTime: Infinity,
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

  const fetchSubTasks = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("sub_tasks")
      .select("*")
      .eq('task_id', Tid)
      .order("end_date", { ascending: true });

    if (error) throw error;
    return data;
  };

  const query = useQuery({
    queryKey: ["sub_tasks", Tid],
    queryFn: fetchSubTasks,
    enabled: !!Tid,
    staleTime: Infinity,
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


