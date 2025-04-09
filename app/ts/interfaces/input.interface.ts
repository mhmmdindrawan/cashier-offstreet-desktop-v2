import { LucideProps } from "lucide-react";
import { ElementType, RefAttributes } from "react";

interface BaseInputProps {
  label: string;
  inputSize?: "sm" | "md" | "lg";
  icon?: ElementType<LucideProps>;
  labelClassName?: string;
  wrapperClassname?: string;
}

export interface InputProps
  extends BaseInputProps,
    React.InputHTMLAttributes<HTMLInputElement>,
    RefAttributes<HTMLInputElement> {}

export interface TextareaInputProps extends BaseInputProps, React.TextareaHTMLAttributes<HTMLTextAreaElement>, RefAttributes<HTMLTextAreaElement> {
  
}
export interface NumberInputProps extends InputProps {
  type: "number";
}

export interface PasswordInputProps extends InputProps {
  type: "password";
}
