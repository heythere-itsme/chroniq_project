import { getUserDetails } from '@/lib/(fetchings)/fetch';
import Image from 'next/image';
import SettingsIcon from './settingsIcon';

const UserDetails = async () => {
  
  const userData = await getUserDetails();

  if (!userData) {
    return null;
  }
  
  return (
    <div className='flex items-center justify-between bg-primary-accent/20 border border-primary-accent/35 gap-2.5 px-3 py-2 rounded-[8px] min-w-0'>
      <Image src={userData.avatar_url} width={32} height={32} alt='pfp' className='rounded-full object-cover shrink-0 size-8'/>
      <div className='min-w-0 flex-1'>
        <h4 className='truncate text-sm font-semibold'>{userData.name}</h4>
        <h5 className='truncate text-xs text-text-secondary'>{userData.user_name}</h5>
      </div>
      <SettingsIcon />
    </div>
  )
}

export default UserDetails