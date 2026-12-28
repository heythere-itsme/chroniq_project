import TrashCont from "@/components/Trash/TrashCont";

const TrashCan = () => {
  return (
    <div className="w-full min-w-0 px-3 sm:px-5 pb-6">
      <div className="flex items-center justify-between pb-4 pt-2">
        <h2 className="font-semibold">Trash</h2>
      </div>
      <TrashCont />
    </div>
  );
};

export default TrashCan;
