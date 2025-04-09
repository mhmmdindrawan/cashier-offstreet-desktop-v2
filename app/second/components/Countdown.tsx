import { useCountDown } from "ahooks";
import { FC, useEffect } from "react";

interface Props {
  targetTime: number;
  result: (isTimeout: boolean) => void;
}

const Countdown: FC<Props> = ({ targetTime, result }) => {
  const [, formattedRes] = useCountDown({
    targetDate: targetTime,
    onEnd: () => {
      alert("End of the time");
    },
  });

  const { minutes, seconds } = formattedRes;

  useEffect(() => {
    if (minutes === 0 && seconds === 0) {
      result(true);
    } else {
      result(false);
    }
  }, [minutes, seconds]);

  return (
    <span
      className="
    inline-block ml-12 text-4xl tracking-widest text-start font-semibold text-pws-red-base"
    >
      {minutes < 10 ? `0${minutes}` : minutes}:
      {seconds < 10 ? `0${seconds}` : seconds}
    </span>
  );
};

export default Countdown;
