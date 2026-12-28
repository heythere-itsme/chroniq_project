// lib/store/sheet-store.ts
import type { meetingType, noteType, taskType, UserProfile } from '@/index'
import { create } from 'zustand'

type SheetType = 'task' | 'meeting' | 'note' | 'calendar' | "user" | null
export type SheetData = taskType | meetingType | noteType | Date | UserProfile | null

type SheetStore = {
  type: SheetType
  isOpen: boolean
  data: SheetData
  openSheet: (type: SheetType, data?: SheetData) => void
  closeSheet: () => void
}

export const useSheetStore = create<SheetStore>((set) => ({
  type: null,
  isOpen: false,
  data: null,
  openSheet: (type, data = null) =>
    set({
      type,
      isOpen: true,
      data
    }),
  closeSheet: () =>
    set({
      type: null,
      isOpen: false,
      data: null
    })
}))
