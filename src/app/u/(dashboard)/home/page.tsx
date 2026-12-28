import HomePage from '@/components/HomePage/HomePage'
import React from 'react'

const HomeLayout = () => {
  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2">
        <h2 className="font-semibold">Home</h2>
    </div>
    <HomePage />
    </div>

  )
}

export default HomeLayout