// lib/store/sheet-store.ts
import type { meetingType, noteType, taskType, UserProfile } from '@/index'
import { create } from 'zustand'

type SheetType = 'task' | 'meeting' | 'note' | 'calendar' | "user" | null
export type SheetData = taskType | meetingType | noteType | Date | UserProfile | null

type SheetStore = {
  type: SheetType
  isOpen: boolean
  data: SheetData
  returnFocusEl: HTMLElement | null
  openSheet: (type: SheetType, data?: SheetData, triggerEl?: HTMLElement | null) => void
  closeSheet: () => void
  clearReturnFocus: () => void
}

export const useSheetStore = create<SheetStore>((set, get) => ({
  type: null,
  isOpen: false,
  data: null,
  returnFocusEl: null,
  openSheet: (type, data = null, triggerEl) => {
    const activeEl =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const nextReturnFocus =
      triggerEl !== undefined
        ? triggerEl
        : get().isOpen
        ? get().returnFocusEl
        : activeEl
    set({
      type,
      isOpen: true,
      data,
      returnFocusEl: nextReturnFocus,
    })
  },
  closeSheet: () =>
    set({
      type: null,
      isOpen: false,
      data: null,
    }),
  clearReturnFocus: () => set({ returnFocusEl: null }),
}))
