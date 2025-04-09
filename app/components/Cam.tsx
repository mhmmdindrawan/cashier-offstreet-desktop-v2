import Image from "next/image";
import Badge from "./Badge";
import { CctvCamProps } from "../ts/interfaces/cam.interface";

const CctvCam: React.FC<CctvCamProps> = ({ open, src, label, className }) => {
  const mergedClassName = `w-full h-full bg-aubergine-200 border border-aubergine-100 rounded-xl relative overflow-hidden flex justify-center items-center ${className}`;
  
  
  
  return (
    <div className={mergedClassName}>
      <Badge.Label text={label} className="absolute top-3 left-3 z-10" />

      {open ? (
        <Image src={src || "/ui/banner-mk.jpg"} alt="Cctv Cam" fill />
      ) : (
        <Image
          src={"/ui/waiting-cam.png"}
          alt="Waiting Cam"
          height={100}
          width={200}
        />
      )}
    </div>
  );
};

export { CctvCam };
