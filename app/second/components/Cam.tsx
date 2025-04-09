import Image from "next/image";
import { CctvCamProps } from "@/app/ts/interfaces/cam.interface";

const CctvCam: React.FC<CctvCamProps> = ({ open, src, label, className }) => {
  const mergedClassName = `w-full h-full bg-white border border-aubergine-100 rounded-3xl relative overflow-hidden flex justify-center items-center ${className}`;
  
  
  
  return (
    <div className={mergedClassName}>
      <span className="px-4 py-2 bg-pws-blue-light text-sm absolute top-3 left-3 z-10 rounded-full">{label}</span>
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
