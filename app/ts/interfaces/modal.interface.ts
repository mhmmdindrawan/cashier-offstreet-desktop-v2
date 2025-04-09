export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  open: boolean;
  title: string;
  size?: "sm" | "md" | "lg";
  showCancelButton?: boolean;
  cancelText?: string;
  okText?: string;
  showOkButton?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
  containerClassName?: string;
  wrapperClassName?: string;
  headerClassName?: string;
}
