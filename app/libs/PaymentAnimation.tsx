import dynamic from "next/dynamic";
import successAnim from "@/public/lottie/success.json";
import waitingAnim from "@/public/lottie/waiting-2.json";
import qrisWaitingAnim from "@/public/lottie/qris-waiting.json";
import errorAnim from "@/public/lottie/error.json";

// Dynamically import Lottie to avoid SSR issues
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface PaymentAnimationProps {
  type?: string;
}

const PaymentAnimation: React.FC<PaymentAnimationProps> = ({ type }) => {
  let animationData;

  switch (type) {
    case "success":
      animationData = successAnim;
      break;
    case "waiting":
      animationData = waitingAnim;
      break;
    case "error":
      animationData = errorAnim;
      break;
    case "qris-waiting":
      animationData = qrisWaitingAnim;
      break;
    default:
      animationData = waitingAnim;
  }

  return <Lottie animationData={animationData} loop autoplay />;
};

export default PaymentAnimation;