import React from 'react'
import { AtSign, Ellipsis, SquareArrowOutUpRight, SquarePen, Trash } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { handleCheck, handleDelete } from '@/lib/utils/TasknMeet';
import { useQueryClient } from '@tanstack/react-query';
import { useSheetStore } from '@/lib/utils/SheetContext';
import Tags from '../task/tags';
import Image from 'next/image';
import { meetingType } from '@/index';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';

export const MeetingRowOver = ({ data } : {data: meetingType}) => {
  const { openSheet } = useSheetStore();
  const query = useQueryClient();

  const meetingDate = new Date(data.date_time).toLocaleDateString("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const meetingTime = new Date(data.date_time).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="rounded-[8px] px-4 w-full min-w-0 bg-Secondary border border-white/5 hover:border-white/15 transition-colors cursor-context-menu pt-2.5 pb-3 space-y-2">
      {/* Upper Section */}
      <div className="flex flex-wrap gap-2 items-center justify-between">

        <div className="flex gap-2.5 items-center min-w-0">
          <Checkbox
            className="hover:bg-Selected hover:opacity-70 bg-white h-5 w-5 !rounded-[4px] shrink-0"
            checked={data.is_completed}
            onClick={() => handleCheck({ task: data, table: "meetings", query })}
          />
          <h4 className="truncate font-medium px-1 min-w-0 max-w-[260px]">
            {data.title}
          </h4>
        </div>

        <div className="flex gap-1.5 items-center text-sm shrink-0">
          <h4>{meetingDate}</h4>
          <AtSign size={14} />
          <h4>{meetingTime}</h4>
        </div>

        <h4 className='truncate text-sm text-text-secondary max-w-[180px]'>{data.venue}</h4>

      </div>

      {/* Lower Section */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="truncate text-sm !text-text-secondary min-w-0 flex-1">
          {data.description}
        </h4>
        <div className="flex flex-wrap gap-2 items-center shrink-0">
          {data.priority == "High" && (
            <Tags
              name="High"
              color="rgba(42,172,82,.3)"
              dotcolor="hsl(120, 60%, 50%)"
            />
          )}
          {data.priority == "Medium" && (
            <Tags
              name="Medium"
              color="rgba(254, 200, 92, .3)"
              dotcolor="hsl(39, 60%, 50%)"
            />
          )}
          {data.priority == "Low" && (
            <Tags
              name="Low"
              color="rgba(254,231,92,.3)"
              dotcolor="hsl(60, 60%, 50%)"
            />
          )}

          {Array.isArray(data.invite) && data.invite.length > 0 && (
            <div className="flex gap-1">
              {data.invite.map((user) => (
                <Image
                  key={user.id}
                  src={user.avatar_url}
                  alt={user.user_name}
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-full border object-cover"
                />
              ))}
            </div>
          )}

          <SquareArrowOutUpRight
            onClick={() => openSheet("meeting", data)}
            className="cursor-pointer size-4 text-text-secondary hover:text-text-primary transition-colors"
          />
        </div>
      </div>
    </div>
  );
};

export const MeetingRowList = ({ data }: { data: meetingType }) => {
  const query = useQueryClient();
  const { openSheet } = useSheetStore();
  
  const date = new Date(data.date_time).toLocaleDateString("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const time = new Date(data.date_time).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex items-center justify-between w-full gap-2 min-w-0">
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 w-full min-w-0 bg-Secondary border border-white/5 px-3 rounded-[8px] py-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Checkbox
            className="bg-white border-black !rounded-[4px] hover:!bg-Selected border size-5 shrink-0"
            checked={data.is_completed}
            onClick={() => handleCheck({ task: data, table: "meetings", query })}
          />
          <h4 className="truncate min-w-0 text-sm font-medium">{data.title}</h4>
        </div>

        <div className="flex gap-1.5 items-center shrink-0">
          {data.priority == "High" && (
            <Tags
              name="High"
              color="rgba(42,172,82,.3)"
              dotcolor="hsl(120, 60%, 50%)"
            />
          )}
          {data.priority == "Medium" && (
            <Tags
              name="Medium"
              color="rgba(254, 200, 92, .3)"
              dotcolor="hsl(39, 60%, 50%)"
            />
          )}
          {data.priority == "Low" && (
            <Tags
              name="Low"
              color="rgba(254,231,92,.3)"
              dotcolor="hsl(60, 60%, 50%)"
            />
          )}
        </div>

        <div className="flex gap-1.5 items-center text-xs text-text-secondary shrink-0 whitespace-nowrap">
          <span>{date}</span>
          <AtSign className="size-3.5 shrink-0" />
          <span className="tabular-nums">{time}</span>
        </div>

        <span className='text-xs text-text-secondary truncate max-w-[140px]'>{data.venue}</span>

        {Array.isArray(data.invite) && data.invite.length > 0 && (
          <div className="flex gap-1 shrink-0">
            {data.invite.map((user) => (
              <Image
                key={user.id}
                src={user.avatar_url}
                alt={user.user_name}
                width={28}
                height={28}
                className="size-7 rounded-full border object-cover shrink-0"
              />
            ))}
          </div>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Meeting actions"
            className="inline-flex items-center justify-center bg-Secondary border border-white/5 rounded-[8px] size-8 shrink-0 cursor-pointer hover:bg-primary-light transition-colors"
          >
            <Ellipsis className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="bg-Secondary border border-white/10 space-y-1">
          <DropdownMenuItem onClick={() => openSheet("meeting", data)} className="cursor-pointer gap-2">
            <SquarePen className="size-4 shrink-0" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleDelete({ data: data, table: "meetings", query })}
            className="cursor-pointer gap-2"
          >
            <Trash className="size-4 shrink-0" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const MeetingRowComp = ({ data }: { data: meetingType }) => {
  const query = useQueryClient();
  const { openSheet } = useSheetStore();
  
  const date = new Date(data.date_time).toLocaleDateString("en-GB", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const time = new Date(data.date_time).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex items-center justify-between w-full gap-2 min-w-0">
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 w-full min-w-0 bg-Secondary border border-white/5 px-3 rounded-[8px] py-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Checkbox
            className="bg-white border-black !rounded-[4px] hover:!bg-Selected border size-5 shrink-0"
            checked={data.is_completed}
            onClick={() => handleCheck({ task: data, table: "meetings", query })}
          />
          <h4 className="truncate min-w-0 text-sm font-medium">{data.title}</h4>
        </div>

        <div className="flex gap-1.5 items-center text-xs text-text-secondary shrink-0 whitespace-nowrap">
          <span>{date}</span>
          <AtSign className="size-3.5 shrink-0" />
          <span className="tabular-nums">{time}</span>
        </div>

        <span className='text-xs text-text-secondary truncate max-w-[140px]'>{data.venue}</span>

        {Array.isArray(data.invite) && data.invite.length > 0 && (
          <div className="flex gap-1 shrink-0">
            {data.invite.map((user) => (
              <Image
                key={user.id}
                src={user.avatar_url}
                alt={user.user_name}
                width={28}
                height={28}
                className="size-7 rounded-full border object-cover shrink-0"
              />
            ))}
          </div>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Meeting actions"
            className="inline-flex items-center justify-center bg-Secondary border border-white/5 rounded-[8px] size-8 shrink-0 cursor-pointer hover:bg-primary-light transition-colors"
          >
            <Ellipsis className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="bg-Secondary border border-white/10 space-y-1">
          <DropdownMenuItem onClick={() => openSheet("meeting", data)} className="cursor-pointer gap-2">
            <SquarePen className="size-4 shrink-0" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleDelete({ data: data, table: "meetings", query })}
            className="cursor-pointer gap-2"
          >
            <Trash className="size-4 shrink-0" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

