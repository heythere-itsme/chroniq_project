import Calendar from '@/components/Calendar/Calendar'
import React from 'react'

const WorldPage = () => {
  return (
    <div className='w-full min-w-0 px-3 sm:px-5 pb-6'>
      <div className='flex items-center justify-between pb-4 pt-2'>
        <h2 className='font-semibold'>Calendar</h2>
      </div>
      <div>
          <Calendar />
        </div>
    </div>
  )
}

export default WorldPage