import { useQRCode } from "next-qrcode";
import Countdown from "./Countdown";
import { FC, useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { Skeleton } from "antd";
import useApi from "@/app/hooks/useApi";
import { DetailTransaction } from "@/app/ts/interfaces/detailTransaction";
import {
  QrisActionEmit,
  QrisInquiryCheckResponse,
  QrisResponse,
} from "@/app/ts/interfaces/qris.interface";
import { emit, listen } from "@tauri-apps/api/event";
import { useLocalStorageState } from "ahooks";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";

type QrisStatus = "success" | "error" | "waiting";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  innerClassName?: string;
}

interface ModalProps {
  status: QrisStatus;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const Card: FC<CardProps> = ({
  children,
  className,
  innerClassName,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        "bg-white rounded-3xl h-full flex justify-center items-center",
        className
      )}
      {...props}
    >
      <div
        className={twMerge(
          "flex flex-col gap-5 p-5 items-center",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
};

const Modal: FC<ModalProps> = ({ status, open, setOpen }) => {
  if (!open) return <></>;

  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-20 bg-black/50 flex justify-center items-center">
      <div className="bg-white rounded-3xl text-3xl p-10 text-center space-y-4 w-4/12">
        {status === "success" ? (
          <>
            <span className="block font-medium">Pembayaran Sukses</span>
            <span className="block py-5 text-5xl rounded">✅</span>
            <span className="block">Terima kasih,</span>
            <span className="block">Selamat sampai tujuan.</span>
          </>
        ) : (
          <>
            <span className="block font-medium">Pembayaran Gagal</span>
            <span className="block py-5 text-5xl rounded">❌</span>
            <span className="block">Maaf,</span>
            <span className="block">Silahkan coba lagi.</span>
          </>
        )}
      </div>
    </div>
  );
};

interface QrisProps {
  data: DetailTransaction;
}

export const Qrcode: FC<QrisProps> = ({ data }) => {
  const { Canvas } = useQRCode();
  const [qrisTimeout, setQrisTimeout] = useState<number>(
    Date.now() + 1000 * 300
  );
  const { apiInstance } = useApi({ timoutRequest: 10000 });
  const [status, setStatus] = useState<QrisStatus>("waiting");
  const [showModal, setShowModal] = useState<boolean>(false);
  const [qrisData, setQrisData] = useState<QrisResponse>();
  const qrisDataRef = useRef<QrisResponse | null>(null); // <--- ref>
  const [config] = useLocalStorageState<ConfigProps>("config", {
    listenStorageChange: true,
  });

  const getQrisData = () => {
    apiInstance
      .post("payment/GenerateQrisKasir", {
        transaction_code: data?.transaction_code,
        total: `${data?.total}.00`,
      })
      .then(({ data }) => {
        console.log("qris response", data);
        setQrisData(data.data);
        qrisDataRef.current = data.data;
      })
      .catch((err) => {
        console.log("qris error", err);
        setStatus("error");
        setShowModal(true);
        emit("qris-result", "failed");
      });
  };

  const qrisInquiryCheck = () => {
    apiInstance
      .post("payment/checkInquiryPayment", {
        transaction_code: qrisDataRef.current?.transaction_code,
        referenceNo: qrisDataRef.current?.referenceNo,
      })
      .then(({ data }) => {
        const qrisInquiryCheckResponse: QrisInquiryCheckResponse = data.data;
        if (qrisInquiryCheckResponse.status === "success") {
          setStatus("success");
          emit("qris-result", "success");
        }

        // else if (qrisInquiryCheckResponse.status === "failed") {
        //   qrisInquiryStatus = "pending";
        // }
        console.log("qris inquiry", qrisInquiryCheckResponse);
      });
  };

  const listenQrisAction = async () => {
    await listen("qris-action", ({ payload }: { payload: QrisActionEmit }) => {
      if (payload === "try-again") {
        setQrisTimeout(Date.now() + 1000 * 300);
        setStatus("waiting");
        setShowModal(false);

        // * re generate qris
        getQrisData();
      } else if (payload === "check-status") {
        console.log("qris data payload", qrisDataRef.current);

        apiInstance
          .post("payment/checkInquiryPayment", {
            transaction_code: qrisDataRef.current?.transaction_code,
            referenceNo: qrisDataRef.current?.referenceNo,
          })
          .then(({ data }) => {
            console.log("data on check payment button", data);

            const qrisInquiryCheckResponse: QrisInquiryCheckResponse =
              data.data;
            if (qrisInquiryCheckResponse.status === "success") {
              setStatus("success");
              emit("qris-result", "success");
            } else if (qrisInquiryCheckResponse.status === "failed") {
              emit("qris-result", "pending");
            }
          });
      }
    });
  };

  const listenQrisPaymentStatus = async () => {
    await listen(
      "qris-payment-status",
      ({
        payload,
      }: {
        payload: {
          status: QrisStatus;
        };
      }) => {
        setStatus(payload.status);
        setShowModal(true);
      }
    );
  };

  useEffect(() => {
    getQrisData();
    listenQrisPaymentStatus();
    listenQrisAction();
  }, []);

  // * check qris every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      qrisInquiryCheck();
    }, 15000);

    return () => clearInterval(interval);
  });

  if (status === "waiting" || status === "error")
    return (
      <>
        <Modal open={showModal} setOpen={setShowModal} status={status} />

        <Card>
          <span className="text-4xl block text-center leading-relaxed">
            Silakan scan QRIS <br /> untuk melakukan pembayaran
          </span>

          {qrisData === undefined ? (
            <Skeleton.Node
              style={{
                width: "400px",
                height: "400px",
                borderRadius: "0.75rem",
              }}
              active
              className="rounded-xl"
            />
          ) : (
            <div className="border border-black rounded-xl p-1">
              <Canvas
                logo={{
                  src: "/ui/logo_icon_pro.png",
                  options: {
                    width: 70,
                  },
                }}
                text={qrisData.qrContent || "tes"}
                options={{
                  errorCorrectionLevel: "M",
                  margin: 3,
                  scale: 2,
                  width: 400,
                }}
              />
            </div>
          )}
          <div className="space-y-5">
            <span className="block text-2xl">Segera Bayar Dalam</span>
            <Countdown
              targetTime={qrisTimeout}
              result={(isTimeout) => {
                if (isTimeout) {
                  setStatus("error");
                  setShowModal(true);
                  emit("qris-result", "failed");
                }
              }}
            />
          </div>
        </Card>
      </>
    );
  else if (status === "success")
    return (
      <>
        <Modal open={showModal} setOpen={setShowModal} status={status} />
        <Card innerClassName="space-y-12">
          <span className="block text-5xl font-medium">Mohon Tunggu 😊</span>
          <div className="space-y-6 text-center">
            <span className="block text-3xl font-">Kasir Kami</span>
            <span className="block text-6xl text-pws-blue-base font-semibold">
              {config?.staff}
            </span>
            <span className="block text-3xl">
              Sedang memproses pembayaran anda.
            </span>
          </div>
          <span className="text-5xl font-medium">Terima kasih</span>
        </Card>
      </>
    );
};
