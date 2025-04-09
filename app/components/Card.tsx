import { twMerge } from "tailwind-merge";

interface Props {
  title: string;
  children?: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
}

const Card: React.FC<Props> = ({ title, children, wrapperClassName, className }) => {
  return (
    <div className={twMerge("p-5 rounded-xl bg-aubergine-200 border border-aubergine-75 text-center w-[520px]", wrapperClassName)}>
      <span className="block text-primary mb-5">{title}</span>
      <div className={className}>{children}</div>
    </div>
  );
};


export default Card