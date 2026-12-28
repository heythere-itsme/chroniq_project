"use client";
import React from "react";
import SheetContainer from "@/components/task/SheetContainer";
import { useData } from "@/lib/(fetchings)/fetchClient";
import DisplayNote from "@/components/Notes/DisplayNote";
import { ButtonComponent } from "@/components/DashboardPage/dashHandle-button";
import { useSheetStore } from "@/lib/utils/SheetContext";
import { PlusSquare } from "lucide-react";
import { InlineErrorState, LoadingRegion, SyncIndicator } from "@/components/ui/async-state";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { SpotIllustration } from "@/components/ui/SpotIllustration";

const NotesPage = () => {
  const { openSheet } = useSheetStore();
  const {
    data: notes = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useData({ table: "notes", date: "updated_at" });

  const activeNotes = notes.filter((note) => !note.is_deleted);

  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2 gap-3">
        <h2 className="font-semibold">Notes</h2>
        <div className="flex items-center gap-2.5 shrink-0">
          <SyncIndicator isSyncing={!isLoading && isFetching} />
          <ButtonComponent
            name="New"
            type="add"
            compo={<PlusSquare strokeWidth={2} size={18} />}
            onClick={() => {
              openSheet("note");
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingRegion
          label="Loading notes..."
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-4 py-2"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-Secondary border border-white/5 w-full h-[300px] rounded-[10px] p-4 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <Skeleton height={18} width="60%" />
                <Skeleton width={32} height={32} rounded="circle" />
              </div>
              <SkeletonText lines={5} lineHeight={12} lastLineWidth="45%" />
            </div>
          ))}
        </LoadingRegion>
      ) : isError ? (
        <InlineErrorState
          title="Unable to load notes"
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
        />
      ) : activeNotes.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-white/15 bg-Secondary/60 px-6 py-12 text-center space-y-2 animate-fade-in-fast">
          <SpotIllustration variant="empty-notes" size={96} className="mx-auto" />
          <h4 className="font-semibold">No notes yet</h4>
          <p className="text-sm text-text-secondary">
            Click New to capture your first note.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-4 py-2 animate-fade-in-fast">
          {activeNotes.map((note) => (
            <DisplayNote note={note} key={note.id} />
          ))}
        </div>
      )}
      <SheetContainer />
    </div>
  );
};

export default NotesPage;
