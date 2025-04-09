
// import dynamic from "next/dynamic";
// import successAnim from "@/public/lottie/success.json";
// import waitingAnim from "@/public/lottie/waiting-2.json";
// import qrisWaitingAnim from "@/public/lottie/qris-waiting.json";
// import errorAnim from "@/public/lottie/error.json";

// const fetchAnimationData = async (fileName: string) => {
//   const response = await fetch(`/lottie/${fileName}.json`);
//   return response.json();
// };

// const PaymentAnimation = async ({ type }: { type?: string }) => {
//   let animationData;

//   switch (type) {
//     case "success":
//       animationData = await fetchAnimationData("success");
//       break;
//     case "waiting":
//       animationData = await fetchAnimationData("waiting-2");
//       break;
//     case "error":
//       animationData = await fetchAnimationData("error");
//       break;
//     case "qris-waiting":
//       animationData = await fetchAnimationData("qris-waiting");
//       break;
//     default:
//       animationData = await fetchAnimationData("waiting-2");
//   }

//   return <Lottie animationData={animationData} loop autoplay />;
// };
