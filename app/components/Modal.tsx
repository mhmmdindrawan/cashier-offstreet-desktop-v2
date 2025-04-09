import { XCircle } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { ModalProps } from "../ts/interfaces/modal.interface";
import Button from "./Button";

const Modal = ({
  children,
  title,
  open,
  onOk,
  onCancel,
  size = "md",
  showCancelButton = true,
  showOkButton = true,
  okText = "Ok",
  cancelText = "Batal",
  containerClassName,
  wrapperClassName,
  headerClassName,
}: ModalProps) => {
  const containerClass = twMerge(
    "duration-150 bg-black/20 absolute top-0 left-0 right-0 bottom-0 backdrop-blur-sm flex justify-center items-center z-10",
    open ? "visible opacity-100" : "invisible opacity-0",
    containerClassName
  );

  const wrapperClass = twMerge(
    "duration-200 bg-aubergine-200 p-10 rounded-xl text-dark w-[550px] relative border border-aubergine-100",
    open ? "translate-y-0 opacity-100" : "-translate-y-10 opacity-0",
    size === "sm" ? "w-[350px]" : size === "lg" ? "w-10/12" : "w-[550px]",
    wrapperClassName
  );

  const headerClass = twMerge(
    "text-2xl font-semibold text-center mb-5 text-aubergine-50",
    headerClassName
  );

  return (
    <div className={containerClass}>
      <div className={wrapperClass}>
        <button
          onClick={onCancel}
          className="absolute top-5 right-5 flex justify-center items-center duration-150"
        >
          <XCircle
            size={30}
            className="text-danger hover:text-danger/60 duration-150"
          />
        </button>
        <h2 className={headerClass}>{title}</h2>
        {children}
        {showCancelButton && showOkButton && (
          <div className="flex justify-end items-center gap-5 mt-10">
            {showCancelButton && (
              <Button onClick={onCancel}>
                {cancelText}
              </Button>
            )}
            {showOkButton && (
              <Button variant="primary" onClick={onOk}>
                {okText}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export { Modal };
