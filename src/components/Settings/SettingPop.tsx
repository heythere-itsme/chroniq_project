import { getUserDetails } from "@/lib/(fetchings)/fetch";
import type { LucideIcon } from "lucide-react";
import ButtonCompo from "./ButtonCompo";

const SettingPop = async ({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) => {
  const user = await getUserDetails();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-white/10 bg-primary-light text-text-primary">
          <Icon className="size-4 shrink-0" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{title}</p>
          <p className="text-xs text-text-secondary mt-0.5">{description}</p>
        </div>
      </div>
      <ButtonCompo data={user} />
    </div>
  );
};

export default SettingPop;
