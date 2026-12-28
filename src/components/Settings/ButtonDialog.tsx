'use client'
import React from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CircleArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/index';
import { deleteAcc } from '@/lib/utils/DeleteAcc';
// import { handleAccDelete } from '@/lib/utils/TasknMeet';

const ButtonDialog = ({data, type}: {data: UserProfile | null; type: string}) => {
  return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] cursor-pointer transition hover:brightness-110 whitespace-nowrap",
              type == "ok" ? "bg-Selected" : "bg-alert-accent"
            )}
          >
            <span className="text-xs font-bold !text-black leading-normal">!Working</span>
            <CircleArrowRight className="size-5 shrink-0" color="#000000" />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent className="border-white/30">
          <AlertDialogHeader>
            <AlertDialogTitle>You really want to leave?</AlertDialogTitle>
            <AlertDialogDescription className="!text-3 !text-text-secondary">
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-primary-light cursor-pointer hover:bg-primary-light/80">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-alert-accent/60 cursor-pointer hover:bg-alert-accent/80"
              onClick={() => {
                if (data) deleteAcc({ data });
              }}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
  )
}

export default ButtonDialog