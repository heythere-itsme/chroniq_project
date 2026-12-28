import React from "react";
import { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Authorization",
  description: "Your Goto Task Management App",
  icons: {
    icon: "/favicon.svg",
  },
};



const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-primary-dark min-h-dvh w-full px-6 md:px-14 lg:px-24 pb-10 overflow-x-hidden">
      {/* Top */}
      <div className="flex gap-2.5 pt-8 items-center max-w-6xl mx-auto">
        <Image
          className="h-auto"
          src="/chroniq.svg"
          width={52}
          height={40}
          alt="ChroniQ Logo"
        />
        <h1 className="font-main !text-2xl sm:!text-3xl text-text-primary">ChroniQ</h1>
      </div>
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row justify-center lg:justify-between items-center gap-10 py-10 min-h-[calc(100dvh-140px)]">
        {/* Left */}
        <Image
          className="hidden lg:block h-auto w-[340px] xl:w-[420px]"
          src={"/chroniq.svg"}
          width={420}
          height={420}
          alt="ChroniQ"
        />
        {/* Right */}
        <div className="w-full max-w-[440px]">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
