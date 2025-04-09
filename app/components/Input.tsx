import React, { forwardRef, useState } from "react";
import {
  InputProps,
  NumberInputProps,
  TextareaInputProps,
} from "../ts/interfaces/input.interface";
import { Eye, EyeOff } from "lucide-react";
import { twMerge } from "tailwind-merge";

// Define the Input component with forwardRef
const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      disabled,
      placeholder,
      type,
      inputSize = "md",
      icon: Icon,
      defaultValue,
      className,
      labelClassName,
      wrapperClassname,
      ...props
    },
    ref
  ) => {
    const mergedClassName = twMerge(
      "block w-full rounded-lg p-2 outline-none focus:ring-1 duration-150 placeholder:text-aubergine-50/50",
      "bg-aubergine-400 border border-aubergine-900 text-aubergine-50 h-10",
      [inputSize === "lg" && "text-lg", inputSize === "sm" && "text-xs"],
      Icon && "pl-10",
      className
    );

    return (
      <label className={twMerge("block", wrapperClassname)}>
        <span
          className={twMerge(
            "block mb-2 text-sm text-aubergine-50",
            labelClassName
          )}
        >
          {label}
        </span>
        <div className="flex items-center relative">
          <input
            disabled={disabled}
            className={mergedClassName}
            placeholder={placeholder}
            type={type}
            defaultValue={defaultValue}
            ref={ref}
            {...props}
          />
          {Icon && <Icon size={20} className="absolute left-3 text-primary" />}
        </div>
      </label>
    );
  }
);

// Create the Number component with forwardRef
const Number = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ ...props }, ref) => {
    return <Input {...props} type="number" ref={ref} />;
  }
);

const Textarea = forwardRef<HTMLTextAreaElement, TextareaInputProps>(
  (
    {
      label,
      disabled,
      placeholder,
      inputSize = "md",
      icon: Icon,
      defaultValue,
      className,
      labelClassName,
      wrapperClassname,
      ...props
    },
    ref
  ) => {
    const mergedClassName = twMerge(
      "block w-full rounded-lg p-2 outline-none focus:ring-1 duration-150 placeholder:text-aubergine-50/50",
      "bg-aubergine-400 border border-aubergine-900 text-aubergine-50",
      [inputSize === "lg" && "text-lg", inputSize === "sm" && "text-xs"],
      Icon && "pl-10",
      className
    );

    return (
      <label className={twMerge("block", wrapperClassname)}>
        <span
          className={twMerge(
            "block mb-2 text-sm text-aubergine-50",
            labelClassName
          )}
        >
          {label}
        </span>
        <div className="flex items-center relative">
          <textarea
            disabled={disabled}
            className={mergedClassName}
            placeholder={placeholder}
            defaultValue={defaultValue}
            ref={ref}
            {...props}
          />
          {Icon && <Icon size={20} className="absolute left-3 text-primary" />}
        </div>
      </label>
    );
  }
);

// Create the Password component with forwardRef
const Password = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      icon: Icon,
      className,
      labelClassName,
      wrapperClassname,
      ...props
    },
    ref
  ) => {
    const [show, setShow] = useState<boolean>(false);
    const mergedClassName = twMerge(
      "block w-full rounded-lg p-2 outline-none focus:ring-1 duration-150",
      "bg-aubergine-400 border border-aubergine-900 text-aubergine-50",
      Icon && "pl-10",
      className
    );
    return (
      <div className={twMerge("block", wrapperClassname)}>
        <span
          className={twMerge(
            "block mb-2 text-sm text-aubergine-50",
            labelClassName
          )}
        >
          {label}
        </span>
        <div className="relative flex items-center">
          <input
            type={show ? "text" : "password"}
            ref={ref}
            className={mergedClassName}
            {...props}
          />
          {Icon && <Icon size={20} className="absolute left-3 text-primary" />}
          <button
            onClick={(e) => {
              setShow(!show);
            }}
            tabIndex={-1}
            type="button"
            className="p-2 absolute cursor-pointer right-3 duration-150 focus:outline-none outline-none"
          >
            {!show ? (
              <Eye size={20} className="text-aubergine-50/50" />
            ) : (
              <EyeOff size={20} className="text-aubergine-50/50" />
            )}
          </button>
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

Input.displayName = "Input";

Password.displayName = "Password";

Number.displayName = "Number";

// Extend the Input component with Number and Password
const InputWithSubComponents = Input as typeof Input & {
  Number: React.FC<NumberInputProps>;
  Password: React.FC<InputProps>;
  Textarea: React.FC<TextareaInputProps>;
};

// Add sub-components
InputWithSubComponents.Number = Number;
InputWithSubComponents.Password = Password;
InputWithSubComponents.Textarea = Textarea;

export default InputWithSubComponents;
