import Image from "next/image";
import Badge from "../../components/Badge";
import { LogOut, RefreshCw, Settings } from "lucide-react";
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

interface HeaderProps {
  onRefreshClick: (setLoading: (loading: boolean) => void) => void;
  onSettingsClick: () => void;
  onLogoutClick: () => void;
  onReprintClick: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onRefreshClick,
  onSettingsClick,
  onLogoutClick,
  onReprintClick,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [config, setConfig] = useLocalStorageState<ConfigProps>("config", {});
  
  
  return (
    <header className="flex justify-between items-center w-full">
      <div className="p-1.5 bg-au bg-aubergine-500 border border-aubergine-100 rounded-full flex items-center gap-2" >
        <Image
          src={"/ui/parkways_logo.png"}
          alt="Parkways Logo"
          width={30}
          height={30}
        />
        <Image
          src={"/ui/logo_icon_pro.png"}
          alt="Parkways Logo"
          width={30}
          height={30}
          className="rounded-full"
        />
        <span className="block text-white pr-5" suppressHydrationWarning>{config?.location_name}</span>
      </div>
      <div className="flex gap-4">
        <button onClick={onReprintClick} className="py-2 px-3 rounded-full bg-primary hover:bg-primary/70 text-dark-300 duration-150 border border-primary flex items-center text-sm">
          Re-print Struk
        </button>
        <Badge.TopBar text={`Shift ${config?.shift_id}`} />
        <Badge.TopBar text={(config?.staff)?.toUpperCase()} />
        <Badge.TopBar className="flex gap-3">
          <button onClick={() => onRefreshClick(setLoading)}>
            <RefreshCw
              className={twMerge(
                "text-primary hover:text-primary/70 duration-150",
                loading && "animate-spin"
              )}
            />
          </button>
          <button onClick={onSettingsClick}>
            <Settings className="text-info hover:text-info/70" />
          </button>
          <button onClick={onLogoutClick}>
            <LogOut className="text-danger hover:text-danger/70" />
          </button>
        </Badge.TopBar>
      </div>
    </header>
  );
};

export default Header;
