import Image from "next/image";
import RedirectButton from "@/components/HomePage/RedirectButton";
import AuthMascotHero from "@/components/Mascot/AuthMascotHero";

const HomePage = () => {
  
  return (
    <div className="landing-Page bg-pixel-hero px-6 md:px-14 lg:px-24">
      <div className="flex justify-between pt-8 items-center max-w-6xl mx-auto">
        <div className="flex gap-2.5 items-center">
          <Image src="/chroniq.svg" width={52} height={40} alt="ChroniQ Logo" />
          <h1 className="font-main !text-2xl sm:!text-3xl text-text-primary">ChroniQ</h1>
        </div>
        <RedirectButton />
      </div>

      <div className="max-w-6xl mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-10 py-14 md:py-20 min-h-[calc(100dvh-120px)]">
        <div className="space-y-4 text-center md:text-left max-w-lg">
          <h1 className="font-ter !text-3xl sm:!text-4xl lg:!text-5xl font-bold text-text-primary">
            Get organized without losing the vibe.
          </h1>
          <p className="text-sm sm:text-base text-text-secondary">
            Calm planning for tasks, timelines, meetings, and deep focus.
          </p>
        </div>
        <AuthMascotHero variant="home" />
      </div>
    </div>
  );
};

export default HomePage;