import Image from "next/image";
import RealtimeDate from "../components/RealtimeDate";
import { useLocalStorageState } from "ahooks";
import { Profile } from "@/app/ts/interfaces/profile.interface";

export default function Header() {
  const [profile] = useLocalStorageState<Profile>("profile", {
    listenStorageChange: true,
  });

  return (
    <header className="flex text-sm justify-between">
      <div className="flex justify-between items-center gap-2 bg-white/60 p-1 rounded-full">
        <Image
          alt="Parkways Logo"
          src={"ui/parkways_logo.png"}
          height={40}
          width={40}
          className="size-10 rounded-full"
        />
        <span className="block text-dark text-xl">{profile?.name}</span>
        <Image
          alt="Perumda Logo"
          src={profile?.photo || "/ui/logo_icon_pro.png"}
          height={40}
          width={40}
          className="size-10 rounded-full"
        />
      </div>
        <div className="bg-white/60 flex justify-center items-center rounded-full">
          <RealtimeDate className="text-dark" />
        </div>
    </header>
  );
}
