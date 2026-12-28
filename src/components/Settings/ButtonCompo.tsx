"use client";

import type { UserProfile } from "@/index";
import { useSheetStore } from "@/lib/utils/SheetContext";
import React from "react";
import SheetContainer from "../task/SheetContainer";
import { Button } from "../ui/button";

const ButtonCompo = ({ data }: { data: UserProfile | null }) => {
  const { openSheet } = useSheetStore();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={!data}
        onClick={(e) => {
          if (data) openSheet("user", data, e.currentTarget);
        }}
        className="h-9 px-4 w-full sm:w-auto border-white/10 bg-button-prim hover:bg-button-hover text-xs font-medium text-text-primary cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-50"
      >
        Edit details
      </Button>
      <SheetContainer />
    </>
  );
};

export default ButtonCompo;
