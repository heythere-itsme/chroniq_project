import SettingCont from '@/components/Settings/SettingCont'
import UserSection from '@/components/Settings/UserSection'
import { Skeleton } from '@/components/ui/skeleton'
import React, { Suspense } from 'react'

const SettingsPage = () => {
  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2">
        <h2 className="font-semibold">Profile Settings</h2>
      </div>
      <div className='space-y-5'>
        <Suspense
          fallback={
            <div className='flex items-center gap-6 bg-Secondary border border-white/10 p-4 w-full max-w-md rounded-2xl' aria-hidden="true">
              <Skeleton width={96} height={96} rounded="circle" />
              <div className='flex-1 space-y-2.5'>
                <Skeleton height={20} width="60%" />
                <Skeleton height={14} width="40%" />
                <Skeleton height={14} width="75%" />
              </div>
            </div>
          }
        >
          <UserSection />
        </Suspense>
        <SettingCont />
      </div>
    </div>
  )
}

export default SettingsPage