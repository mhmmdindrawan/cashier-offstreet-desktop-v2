import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

export default function IntroVideo() {
  const [config] = useLocalStorageState<ConfigProps>("config", {
    listenStorageChange: true,
  });
  return (
    <video className="w-full object-fill object-top h-full" autoPlay loop>
      <source src={config?.video_url} type="video/mp4" />
    </video>
  );
}
