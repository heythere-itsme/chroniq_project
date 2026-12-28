'use client'
import React from 'react'
import SheetContainer from '../task/SheetContainer'
import { cn } from '@/lib/utils'
import { CircleArrowRight } from 'lucide-react'
import type { UserProfile } from '@/index'
import { useSheetStore } from '@/lib/utils/SheetContext'

const ButtonCompo = ({type, data} : {type: string; data: UserProfile | null}) => {
    const {openSheet} = useSheetStore()
  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (data) openSheet("user", data)
        }}
        className={cn('inline-flex items-center justify-center w-fit px-3.5 py-2 rounded-[10px] cursor-pointer transition hover:brightness-110', type == "ok" ? "bg-Selected" : "bg-alert-accent")}
        aria-label="Edit user details"
      >
        <CircleArrowRight className="size-5 shrink-0" color="#000000" />
      </button>
      <SheetContainer />
    </>
  )
}

export default ButtonCompo