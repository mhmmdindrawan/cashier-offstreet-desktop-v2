import { twMerge } from "tailwind-merge";
import { StatusType } from "../ts/types/status.type";
import { forwardRef } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: StatusType;
  kind?: "default" | "outlined";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { children, kind = "default", variant = "default", className, ...props },
    ref
  ) => {
    const mergedClassName = twMerge(
      "text-white bg-info hover:bg-info/70 duration-150 rounded-xl py-2 px-4 outline-none focus:ring-1 focus:ring-aubergine-50",
      variant === "primary" && [
        kind === "outlined"
          ? "bg-transparent border border-primary text-primary hover:bg-primary hover:text-dark-300"
          : "bg-primary hover:bg-primary/70 text-dark-300",
      ],
      variant === "secondary" && [
        kind === "outlined"
          ? "bg-transparent border border-secondary text-secondary hover:bg-secondary hover:text-white"
          : "bg-secondary hover:bg-secondary/70",
      ],
      variant === "danger" && [
        kind === "outlined"
          ? "bg-transparent border border-danger text-danger hover:bg-danger hover:text-white"
          : "bg-danger hover:bg-danger/70",
      ],
      variant === "success" && [
        kind === "outlined"
          ? "bg-transparent border border-success text-success hover:bg-success hover:text-dark-300"
          : "bg-success hover:bg-success/70",
      ],
      variant === "default" && [
        kind === "outlined"
          ? "bg-transparent border border-info text-info hover:bg-info hover:text-white"
          : "bg-white hover:bg-gray-200 text-dark-300",
      ],
      className
    );

    return (
      <button ref={ref} className={mergedClassName} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
