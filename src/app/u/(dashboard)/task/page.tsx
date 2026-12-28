"use client";
import TabSection from "@/components/DashboardPage/TabSection";
import SheetContainer from "@/components/task/SheetContainer";

const DashboardLayout = () => {
  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2">
        <h2 className="font-semibold">Task</h2>
      </div>
      <TabSection />
      <SheetContainer />
    </div>
  );
};

export default DashboardLayout;
