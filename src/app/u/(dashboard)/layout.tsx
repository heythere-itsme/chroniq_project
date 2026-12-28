import DashboardSidebar from '@/components/DashboardPage/dashboard-Sidebar';
import MobileNav from '@/components/DashboardPage/MobileNav';
import RightSection from '@/components/DashboardPage/RightSection';
import UserDetails from '@/components/DashboardPage/user-details';
import { Metadata } from 'next';
import React from 'react'

export const metadata: Metadata = {
  title: "ChroniQ",
  description: "Your Goto Task Management App",
};

const DashBoardLayout = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return (
    <div className='bg-primary-dark min-h-dvh lg:h-dvh w-full flex flex-col lg:flex-row overflow-x-hidden'>
      <MobileNav userSlot={<UserDetails />} />
      <DashboardSidebar />
      <section className='flex-1 min-w-0 min-h-0 overflow-y-auto'>
        {children}
      </section>
      <RightSection />
    </div>
  )
}

export default DashBoardLayout