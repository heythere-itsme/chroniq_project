import React from 'react'
import UserDetails from './user-details'
import DashButton from './dash-Button'
import { BellRing, Calendar, ClipboardList, ClockFading, Home, MessageSquare, Phone, StickyNote, Trash,} from 'lucide-react';
import Image from 'next/image';
import LogoutBut from './LogoutBut';

const DashboardSidebar = () => {

  const sidebarRows = [
    {
      name: 'Home',
      path: '/u/home',
      icon: <Home size={25}/>,
    },
    {
      name: 'Task',
      path: '/u/task',
      icon: <ClipboardList size={25}/>,
    },
    {
      name: 'Meeting',
      path: '/u/meeting',
      icon: <Phone size={25}/>,
    },
    {
      name: 'Notes',
      path: '/u/notes',
      icon: <StickyNote size={25}/>,
    },
    {
      name: 'Timer',
      path: '/u/pomodoro',
      icon: <ClockFading size={25}/>,
    },
    {
      name: 'Calendar',
      path: '/u/calendar',
      icon: <Calendar size={20}/>,
    },
    {
      name: 'Notification',
      path: '/u/notification',
      icon: <BellRing size={20}/>,
    },
    {
      name: 'Friends',
      path: '/u/friends',
      icon: <MessageSquare size={20}/>,
    },
    {
      name: 'Trash',
      path: '/u/trash',
      icon: <Trash size={20}/>,
    },
  ]

  return (
    <aside className='hidden lg:flex flex-col justify-between bg-Secondary border-r border-white/10 h-dvh w-60 shrink-0 px-3 py-5 overflow-y-auto'>
      <div className='space-y-6'>
        <div className='flex gap-2.5 items-center px-2'>
          <Image src={'/chroniq.svg'} width={38} height={38} alt='ChroniQ logo' className='shrink-0'/>
          <h3 className='font-bold tracking-tight'>ChroniQ</h3>
        </div>
        <nav aria-label='Main navigation' className='space-y-1'>
          {sidebarRows.map(({name, path, icon}) => (
            <DashButton key={name} name={name} path={path} icon={icon}/>
          ))}
        </nav>
      </div>
      <div className='space-y-2.5 border-t border-white/10 pt-3 mt-4'>
        <UserDetails />
        <LogoutBut />
      </div>
    </aside>
  )
}

export default DashboardSidebar