import { getUserDetails } from "@/lib/(fetchings)/fetch"
import ButtonCompo from "./ButtonCompo"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react";

const SettingPop = async ({type, title, icon: Icon} : {type: string; title: string; icon: LucideIcon}) => {
    const user = await getUserDetails()

  return (
    <div className={cn('rounded-[12px] border border-white/10 p-4 flex flex-col justify-between gap-6 w-full sm:w-[270px] min-h-[132px]', type == "ok" ? "bg-Selected/5" : "bg-alert-accent/5")}>
        <div className='flex items-center justify-between gap-4'>
            <h3 className='font-medium text-lg leading-snug'>{title}</h3>
            <Icon className='size-7 shrink-0' />
        </div>
        <ButtonCompo type={type} data={user} />
    </div>
  )
}

export default SettingPop