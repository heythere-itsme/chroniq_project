import Image from "next/image";
import RedirectButton from "@/components/HomePage/RedirectButton";

const HomePage = () => {
  
  return (
    <div className="landing-Page px-6 md:px-14 lg:px-24">
      <div className="flex justify-between pt-8 items-center max-w-6xl mx-auto">
        <div className="flex gap-2.5 items-center">
          <Image src="/chroniq.svg" width={52} height={40} alt="ChroniQ Logo" />
          <h1 className="font-main !text-2xl sm:!text-3xl text-text-primary">ChroniQ</h1>
        </div>
        <RedirectButton />
      </div>

      <div className="max-w-6xl mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-10 py-14 md:py-20 min-h-[calc(100dvh-120px)]">
        <h1 className="font-ter !text-3xl sm:!text-4xl lg:!text-5xl font-bold text-text-primary max-w-lg text-center md:text-left">
          Get organized without losing the vibe.
        </h1>
        <Image
          src={"/mascot.png"}
          width={420}
          height={420}
          alt="ChroniQ Mascot"
          className="w-64 sm:w-80 lg:w-[420px] h-auto"
        />
      </div>
    </div>
  );
};

export default HomePage;