import { twMerge } from "tailwind-merge";

interface OptionSelectProps {
  label: string;
  value: string | number;
}

interface SelectProps extends React.InputHTMLAttributes<HTMLSelectElement> {
  label: string;
  inputSize?: "sm" | "md" | "lg";
  wrapperClass?: string;
  labelClass?: string;
  data: OptionSelectProps[];
}

const Select: React.FC<SelectProps> = ({
  label,
  inputSize,
  data,
  className,
  wrapperClass,
  labelClass,
  ...props
}: SelectProps) => {
  const mergedClassName = twMerge(
    "block w-full rounded-lg p-2 outline-none focus:ring-1 duration-150 placeholder:text-aubergine-50/50",
    "bg-aubergine-400 border border-aubergine-900 text-aubergine-50 h-10",
    [inputSize === "lg" && "text-lg", inputSize === "sm" && "text-xs"],
    className
  );

  return (
    <label className={twMerge("block", wrapperClass)}>
      <span
        className={twMerge("block mb-2 text-sm text-aubergine-50", labelClass)}
      >
        {label}
      </span>
      <div className="flex items-center relative">
        <select className={mergedClassName} {...props}>
          {data?.map((item, index) => {
            return (
              <option key={index} value={item.value}>
                {item.label}
              </option>
            );
          })}
        </select>
      </div>
    </label>
  );
};

export default Select;
