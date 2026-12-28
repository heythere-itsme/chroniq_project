import { cn } from '@/lib/utils'
import { CircleArrowRight, LockKeyhole, type LucideIcon, UserRoundCog, UserRoundX } from 'lucide-react'
import React, { Suspense } from 'react'
import Link from 'next/link'
import SettingPop from './SettingPop'
import SettingDialog from './SettingDialog'
import { Skeleton } from '../ui/skeleton'

const SettingCardFallback = ({ type }: { type: string }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-[12px] border border-white/10 p-4 flex flex-col justify-between gap-6 w-full sm:w-[270px] min-h-[132px]',
      type === "ok" ? "bg-Selected/5" : "bg-alert-accent/5"
    )}
  >
    <div className="flex items-center justify-between gap-4">
      <Skeleton height={20} width="65%" />
      <Skeleton width={28} height={28} rounded="circle" />
    </div>
    <Skeleton width={52} height={36} rounded="bar" />
  </div>
);

const SettingBlock = ({title, icon: Icon, type} : {onClick?: () => void; title: string; type: string; icon: LucideIcon}) => {
    return (
        <div className={cn('rounded-[12px] border border-white/10 p-4 flex flex-col justify-between gap-6 w-full sm:w-[270px] min-h-[132px]', type == "ok" ? "bg-Selected/5" : "bg-alert-accent/5")}>
            <div className='flex items-center justify-between gap-4'>
              <h3 className='font-medium text-lg leading-snug'>{title}</h3>
              <Icon className='size-7 shrink-0' />
            </div>
            <Link href={"/passwordreset"} className={cn('inline-flex items-center justify-center w-fit px-3.5 py-2 rounded-[10px] cursor-pointer transition hover:brightness-110', type == "ok" ? "bg-Selected" : "bg-alert-accent")}>
              <CircleArrowRight className='size-5 shrink-0' color='#000000' />
            </Link>
        </div>
    )
}

const SettingCont = () => {
  return (
    <div className='my-5 flex flex-wrap gap-4'>
      <SettingBlock title='Change Password' icon={LockKeyhole} type='ok' />
      <Suspense fallback={<SettingCardFallback type='ok' />}>
        <SettingPop type="ok" title='Change UserDetails' icon={UserRoundCog} />
      </Suspense>
      <Suspense fallback={<SettingCardFallback type='no' />}>
        <SettingDialog type='no' title='Delete Account' icon={UserRoundX} />
      </Suspense>
    </div>
  )
}

export default SettingCont