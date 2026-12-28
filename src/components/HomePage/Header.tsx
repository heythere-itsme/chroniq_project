import { Suspense } from "react";
import { Skeleton } from "../ui/skeleton";
import UserData from "./UserData";
import ButtonNSheet from "./ButtonNSheet";

const Header = () => {
  return (
    <div className="flex justify-between items-center gap-3 ml-5 mr-5 mb-10">
      <Suspense
        fallback={
          <div className="flex items-center gap-3" aria-hidden="true">
            <Skeleton width={40} height={40} rounded="circle" />
            <Skeleton width={140} height={18} />
          </div>
        }
      >
        <UserData />
      </Suspense>
      <ButtonNSheet />
    </div>
  );
};

export default Header;
