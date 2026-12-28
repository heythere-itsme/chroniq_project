"use client";
import React from "react";
import { Trash2 } from "lucide-react";
import ButtonSection from "./ButtonSection";
import ItemStack from "./ItemStack";
import { useData } from "@/lib/(fetchings)/fetchClient";
import SheetContainer from "../task/SheetContainer";
import { InlineErrorState, LoadingRegion, SyncIndicator } from "../ui/async-state";
import { Skeleton } from "../ui/skeleton";

const TrashCont = () => {
  const tasksQuery = useData({ table: "tasks", date: "end_date" });
  const meetQuery = useData({ table: "meetings", date: "date_time" });
  const noteQuery = useData({ table: "notes", date: "updated_at" });

  const combined = [
    ...(tasksQuery.data ?? []),
    ...(meetQuery.data ?? []),
    ...(noteQuery.data ?? []),
  ];
  const filtered = combined.filter((item) => item.is_deleted);

  const anyLoading =
    tasksQuery.isLoading || meetQuery.isLoading || noteQuery.isLoading;
  const allLoading =
    tasksQuery.isLoading && meetQuery.isLoading && noteQuery.isLoading;
  const anyFetching =
    tasksQuery.isFetching || meetQuery.isFetching || noteQuery.isFetching;
  const failedSources = [
    tasksQuery.isError ? "tasks" : null,
    meetQuery.isError ? "meetings" : null,
    noteQuery.isError ? "notes" : null,
  ].filter(Boolean);

  const retryFailed = () => {
    if (tasksQuery.isError) tasksQuery.refetch();
    if (meetQuery.isError) meetQuery.refetch();
    if (noteQuery.isError) noteQuery.refetch();
  };

  return (
    <div className="space-y-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ButtonSection data={{ filtered }} />
        <SyncIndicator isSyncing={!allLoading && anyFetching} />
      </div>

      {failedSources.length > 0 && (
        <InlineErrorState
          title={`Failed to load ${failedSources.join(", ")}`}
          message="Other sections remain available below."
          onRetry={retryFailed}
        />
      )}

      {allLoading ? (
        <LoadingRegion label="Loading trash items..." className="space-y-2.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-[8px] py-2.5 px-3 w-full bg-primary-light border border-white/5"
            >
              <Skeleton width={68} height={20} rounded="sm" />
              <Skeleton height={14} className="flex-1" />
              <Skeleton width={108} height={12} className="hidden sm:block" />
              <Skeleton width={16} height={16} rounded="sm" />
            </div>
          ))}
        </LoadingRegion>
      ) : filtered.length === 0 && !anyLoading && failedSources.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2 animate-fade-in-fast">
          <Trash2 className="size-8 mx-auto text-text-secondary" />
          <h4 className="font-semibold">Trash is empty</h4>
          <p className="text-sm text-text-secondary">
            Deleted tasks, meetings, and notes will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2 animate-fade-in-fast">
          <ItemStack data={filtered} />
          {anyLoading && (
            <div className="space-y-2 px-3">
              <Skeleton height={40} width="100%" rounded="bar" />
            </div>
          )}
        </div>
      )}

      <SheetContainer />
    </div>
  );
};

export default TrashCont;
