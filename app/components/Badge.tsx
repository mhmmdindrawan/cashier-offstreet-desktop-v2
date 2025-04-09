import { twMerge } from "tailwind-merge";
import {
  BadgeProps,
  IndicatorBadgeProps,
  LabelBadgeProps,
  PanelBadgeProps,
  TopBarBadgeProps,
} from "../ts/interfaces/badge.interface";
import { IndicatorType } from "../ts/types/indicator.type";

const Badge: React.FC<BadgeProps> & {
  Label: React.FC<LabelBadgeProps>;
  Panel: React.FC<PanelBadgeProps>;
  Indicator: React.FC<IndicatorBadgeProps>;
  TopBar: React.FC<TopBarBadgeProps>;
  BottomBar: React.FC<{ content: string }>;
} = ({ children }) => {
  return <div className="text-sm">{children}</div>;
};

Badge.Label = ({ text, type = "success", className, ...props }) => {
  const defaultClassname = `py-1 px-3 rounded-full bg-${type} text-aubergine-900 font-semibold text-sm`;
  const mergedClassName = className
    ? `${defaultClassname} ${className}`
    : defaultClassname;
  return (
    <span className={mergedClassName} {...props}>
      {text}
    </span>
  );
};

Badge.Panel = ({ active = false, disabled = false, label, text, ...props }: PanelBadgeProps) => {
  return (
    <div
      className={twMerge(
        "p-2 rounded-lg flex items-center gap-2 text-sm hover:cursor-pointer",
        active ? "bg-primary text-dark-300" : "bg-aubergine-200 text-white",
        disabled ? "opacity-60 hover:cursor-not-allowed" : "opacity-100"
      )}
      {...props}
    >
      <span
        className={twMerge("block py-0.1 px-2 border rounded", [
          active ? "border-dark-300" : "border-white",
          disabled ? "opacity-60" : "opacity-100",
        ])}
      >
        {label}
      </span>
      <span className="block">{text}</span>
    </div>
  );
};

Badge.Indicator = ({ icon, status }: IndicatorBadgeProps) => {
  const statusClassMap: { [key in IndicatorType]: string } = {
    enabled: "bg-success text-dark-300",
    disabled: "bg-danger text-white",
    none: "bg-secondary text-dark-300",
  };

  // Fallback to an empty string if status is not found
  const customClass = statusClassMap[status] || "";

  return <div className={`py-2 px-3 rounded-xl ${customClass}`}>{icon}</div>;
};

Badge.TopBar = ({ children, text, className, ...props }) => {
  const defaultClassname =
    "py-2 px-3 rounded-full bg-aubergine-500 border border-aubergine-100 flex items-center text-sm text-white text-lg";
  const mergedClassName = className
    ? `${defaultClassname} ${className}`
    : defaultClassname;
  if (children) {
    return (
      <span className={mergedClassName} {...props}>
        {children}
      </span>
    );
  }

  return (
    <span className={mergedClassName} {...props}>
      {text}
    </span>
  );
};

Badge.BottomBar = ({ content }: { content: string }) => (
  <span className="py-1 px-3 rounded-full bg-aubergine-500 border border-aubergine-75 flex items-center text-sm text-aubergine-50 font-semibold">
    {content}
  </span>
);

Badge.displayName = "Badge";
Badge.Label.displayName = "Badge.Label";
Badge.Panel.displayName = "Badge.Panel";
Badge.Indicator.displayName = "Badge.Indicator";
Badge.TopBar.displayName = "Badge.TopBar";
Badge.BottomBar.displayName = "Badge.BottomBar";

export default Badge;
