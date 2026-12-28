import DashboardSidebar from '@/components/DashboardPage/dashboard-Sidebar';
import MobileNav from '@/components/DashboardPage/MobileNav';
import RightSection from '@/components/DashboardPage/RightSection';
import UserDetails from '@/components/DashboardPage/user-details';
import MascotCompanion from '@/components/Mascot/MascotCompanion';
import { Skeleton } from '@/components/ui/skeleton';
import { Metadata } from 'next';
import React, { Suspense } from 'react'

export const metadata: Metadata = {
  title: "ChroniQ",
  description: "Your Goto Task Management App",
};

const UserDetailsFallback = () => (
  <div className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] border border-white/10 bg-primary-light/60" aria-hidden="true">
    <Skeleton width={32} height={32} rounded="circle" />
    <div className="flex-1 min-w-0 space-y-1.5">
      <Skeleton height={12} width="70%" />
      <Skeleton height={10} width="45%" />
    </div>
  </div>
);

const DashBoardLayout = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return (
    <div className='bg-primary-dark bg-pixel-subtle min-h-dvh lg:h-dvh w-full flex flex-col lg:flex-row overflow-x-hidden'>
      <div className='relative z-[1] flex flex-col lg:flex-row flex-1 min-w-0 min-h-0'>
        <MobileNav
          userSlot={
            <Suspense fallback={<UserDetailsFallback />}>
              <UserDetails />
            </Suspense>
          }
        />
        <DashboardSidebar />
        <section className='flex-1 min-w-0 min-h-0 overflow-y-auto xl:pb-6'>
          {children}
        </section>
        <RightSection />
      </div>
      <MascotCompanion />
    </div>
  )
}

export default DashBoardLayout