import SettingCont from '@/components/Settings/SettingCont'
import UserSection from '@/components/Settings/UserSection'
import React from 'react'

const SettingsPage = () => {

  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2">
        <h2 className="font-semibold">Profile Settings</h2>
      </div>
        <div className='ml-5'>
            <UserSection />
            <SettingCont />
        </div>      
    </div>
  )
}

export default SettingsPage