import { IndicatorType } from "../types/indicator.type";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
}
export interface LabelBadgeProps extends BadgeProps {
  text: string;
  type?: "success" | "danger" | "warning" | "info";
}

export interface PanelBadgeProps extends BadgeProps {
  active?: boolean;
  disabled?: boolean;
  label: string;
  text: string;
}

export interface IndicatorBadgeProps extends BadgeProps {
  icon: React.ReactNode;
  status: IndicatorType

}

export interface TopBarBadgeProps extends BadgeProps {
  children?: React.ReactNode;
  text?: string;
}