import FriendsWorkspace from "@/components/Friends/FriendsWorkspace";
import React from "react";

const FriendsPage = () => {
  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-4">
      <div className="flex items-center justify-between pb-3 pt-2">
        <h2 className="font-semibold">Friends</h2>
      </div>
      <FriendsWorkspace />
    </div>
  );
};

export default FriendsPage;
