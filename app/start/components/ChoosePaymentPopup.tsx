"use client";

import { emit, listen } from "@tauri-apps/api/event";
import Button from "@/app/components/Button";
import useApi from "@/app/hooks/useApi";
import useUvicorn from "@/app/hooks/useUvicorn";
// import PaymentAnimation from "@/app/libs/PaymentAnimation";
import { dangerAlert, dangerToast } from "@/app/libs/SweetAlert";
import { useIndicatorStore } from "@/app/stores/indicatorStore";
import { useQrisStore } from "@/app/stores/qrisStore";
import {
  BalanceCheckRes,
  ConfigProps,
} from "@/app/ts/interfaces/config.interface";
import { DetailTransaction } from "@/app/ts/interfaces/detailTransaction";
import { numberToIdr } from "@/app/utils/numberUtil";
import { useLocalStorageState } from "ahooks";
import Image from "next/image";
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  QrisInquiryCheckResponse,
  QrisResultEmit,
} from "@/app/ts/interfaces/qris.interface";

interface ChoosePaymentPopupProps {
  open: boolean;
  detailTransaction: DetailTransaction;
  cashAction: () => void;
  unikAction: (result: any) => void;
  unikFailedAction: (result: any) => void;
  qrisAction?: () => void;
  qrisSuccessAction: () => void;
}

type PaymentOption = "cash" | "qris" | "unik";

type ChoosePaymentDisplay =
  | "unik-waiting"
  | "unik-success"
  | "unik-error"
  | "qris-waiting"
  | "qris-success"
  | "qris-error"
  | "choose-payment";

interface PaymentItemProps {
  number: number;
  label: string;
  image: PaymentOption;
  enable?: boolean;
}

interface PaymentCardProps {
  children: React.ReactNode;
  title: string;
  amount: number;
}

/**
 * @description
 * Fungsi untuk menghitung diskon berdasarkan tipe diskon dan bank yang dipilih
 *
 * @param isDiscount
 * @param type
 * @param discountAmount
 * @param bankName
 * @param rate
 * @param vehicleId
 * @returns
 */
const calculateDiscount = (
  isDiscount: boolean,
  type: string,
  discountAmount: number,
  bankName: string,
  rate: number,
  vehicleId: string
): { amount: number; discount: boolean } => {
  let amount = rate;
  let discount = false;

  if (!isDiscount || vehicleId !== "2") return { amount, discount };

  if (type === "flat") {
    if (bankName === "BRI") {
      amount = rate - discountAmount;
      discount = true;
    }
  } else if (type === "percentage") {
    if (bankName === "BRI") {
      discount = true;
      amount = rate - (rate * discountAmount) / 100;
    }
  }
  return { amount, discount };
};

const PaymentCard: React.FC<PaymentCardProps> = ({
  children,
  title,
  amount,
}) => {
  return (
    <div className="p-5 rounded-xl bg-aubergine-200 border border-aubergine-75 text-center space-y-5 w-[520px]">
      <span className="block text-primary">{title}</span>
      <span className="inline-block text-lg font-semibold px-4 py-1 text-center rounded-full bg-white text-aubergine-500">
        {numberToIdr(amount || 0)}
      </span>
      {children}
    </div>
  );
};

const PaymentItem: React.FC<PaymentItemProps> = ({
  number,
  label,
  image,
  enable = false,
}) => {
  return (
    <div className="size-[150px] bg-aubergine-100 border border-aubergine-75 flex flex-col items-center justify-between p-2 rounded-xl">
      <span
        className={twMerge(
          "size-7 text-xs font-semibold flex justify-center items-center rounded-full bg-aubergine-75 border border-aubergine-50",
          !enable ? "text-white/60" : "text-white"
        )}
      >
        {number}
      </span>
      <Image
        src={`ui/${image}.png`}
        alt={`${image} Logo`}
        width={100}
        height={50}
        className={twMerge(
          "h-10 w-auto",
          !enable ? "opacity-60" : "opacity-100"
        )}
      />
      <span
        className={twMerge(
          "block uppercase ",
          !enable ? "text-white/60" : "text-white"
        )}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup untuk memilih metode pembayaran
 *
 * @param open: boolean
 * @param amount: number
 * @param cashAction: () => void
 * @param unikAction: () => void
 * @param unikFailedAction: () => void
 * @param qrisAction: () => void
 *
 * @returns
 */
const ChoosePaymentPopup: React.FC<ChoosePaymentPopupProps> = ({
  open,
  detailTransaction,
  cashAction,
  unikAction,
  unikFailedAction,
  qrisSuccessAction,
}) => {
  const { uvicornInstance } = useUvicorn({ timoutRequest: 12000 });
  const { apiInstance } = useApi();
  const [display, setDisplay] =
    useState<ChoosePaymentDisplay>("choose-payment");
  const { indicators } = useIndicatorStore((state) => state);
  const [config] = useLocalStorageState<ConfigProps>("config", {
    listenStorageChange: true,
  });

  const unikPaymentHandler = () => {
    setDisplay("unik-waiting");

    console.log("detaill", detailTransaction);

    // * Jika fitur diskon aktif
    if (config?.is_discount) {
      uvicornInstance
        .get("balance-check")
        .then(({ data: cardInfoResponse }) => {
          const cardInfo: BalanceCheckRes = cardInfoResponse.data;

          console.log(cardInfo);

          // * Menghitung diskon
          const { amount, discount } = calculateDiscount(
            detailTransaction.discount?.diskon || false,
            detailTransaction.discount?.type || "",
            detailTransaction.discount?.discount_amount || 0,
            cardInfo.bank,
            detailTransaction.total,
            detailTransaction.vehicle_id
          );

          console.log("amount", amount);
          console.log("discount", discount);

          uvicornInstance
            .post("debit-transaction", {
              amount,
            })
            .then(({ data: debitDataResponse }) => {
              console.log(debitDataResponse);
              setDisplay("unik-success"); //* Menampilkan popup sukses

              setTimeout(() => {
                unikAction({ ...debitDataResponse, discount }); //* Menjalankan aksi setelah transaksi berhasil
                setDisplay("choose-payment");
                // setOpen(false);
              }, 1500);
            })
            .catch(({ response }) => {
              console.log(response);
              unikFailedAction(response.data);
              setDisplay("unik-error");
            });
        })
        .catch(({ response }) => {
          console.log(response);
          unikFailedAction(response.data);
          setDisplay("unik-error");
        });
    } else {
      uvicornInstance
        .post("debit-transaction", {
          amount: detailTransaction.total,
        })
        .then(({ data }) => {
          console.log(data);
          setDisplay("unik-success");

          setTimeout(() => {
            unikAction(data);
            setDisplay("choose-payment");
            // setOpen(false);
          }, 1500);
        })
        .catch(({ response }) => {
          console.log(response);
          unikFailedAction(response.data);
          setDisplay("unik-error");
        });
    }
  };

  const listenQrisResult = async () => {
    await listen("qris-result", ({ payload }: { payload: QrisResultEmit }) => {
      switch (payload) {
        case "success":
          console.log("success qriss man");

          setDisplay("qris-success");

          // * call success qris handler
          setTimeout(() => {
            qrisSuccessAction();
            setDisplay("choose-payment");

            // * emit for show popup success in external display
            emit("qris-payment-status", { status: "success" });
          }, 1500);

          break;

        case "failed":
          setDisplay("qris-error");
          break;

        case "pending":
          dangerToast({
            title: "Transaksi belum selesai",
            text: "Silahkan tunggu hingga transaksi selesai",
          });

        default:
          break;
      }
    });
  };

  const PaymentComponent = () => {
    const components: Record<ChoosePaymentDisplay, React.ReactNode> = {
      "unik-waiting": (
        <PaymentCard
          title="Pembayaran Kartu Unik"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5">
            <span className="block text-primary font-light text-sm">
              Silahkan tap kartu pembayaran!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="waiting" />
              </div>
            </div> */}
          </div>
        </PaymentCard>
      ),
      "unik-success": (
        <PaymentCard
          title="Pembayaran Kartu Unik"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5">
            <span className="block text-success font-light text-sm">
              Transaksi berhasil dilakukan!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="success" />
              </div>
            </div> */}
          </div>
        </PaymentCard>
      ),
      "unik-error": (
        <PaymentCard
          title="Pembayaran Kartu Unik"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5 mx-20">
            <span className="block text-danger font-light text-sm">
              Transaksi gagal, coba kembali atau pilih metode lain!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="error" />
              </div>
            </div> */}
            <div className="grid grid-cols-2 gap-5">
              <Button
                kind="outlined"
                variant="primary"
                onClick={() => {
                  setDisplay("choose-payment");
                }}
              >
                Ganti Metode
              </Button>
              <Button onClick={unikPaymentHandler}>Coba lagi</Button>
            </div>
          </div>
        </PaymentCard>
      ),
      "choose-payment": (
        <PaymentCard
          title="Pilih Metode Pembayaran"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <PaymentItem
                number={1}
                label="cash/tunai"
                image="cash"
                enable={config?.cash_payment || false}
              />
              <PaymentItem
                number={2}
                label="kartu unik"
                image="unik"
                enable={config?.unik_payment || false}
              />
              <PaymentItem
                number={3}
                label="qris"
                image="qris"
                enable={config?.qris_payment || false}
              />
            </div>
            <span className="block text-success font-light text-sm">
              Tekan nomor keyboard 1 (Tunai), 2 (Kartu Unik), 3 (Qris)
            </span>
          </div>
        </PaymentCard>
      ),
      "qris-success": (
        <PaymentCard
          title="Pembayaran Qris"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5">
            <span className="block text-success font-light text-sm">
              Transaksi berhasil dilakukan!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="success" />
              </div>
            </div> */}
          </div>
        </PaymentCard>
      ),
      "qris-error": (
        <PaymentCard
          title="Pembayaran Qris"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5 mx-20">
            <span className="block text-danger font-light text-sm">
              Transaksi gagal, coba kembali atau pilih metode lain!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="error" />
              </div>
            </div> */}
            <div className="grid grid-cols-2 gap-5">
              <Button
                kind="outlined"
                variant="primary"
                onClick={() => {
                  setDisplay("choose-payment");

                  // * emit for hidden qris adn show video in external display
                  emit("qris-action", "hidden-qris");
                }}
              >
                Ganti Metode
              </Button>
              <Button
                onClick={() => {
                  // * emit for show qris in external display
                  emit("qris-action", "try-again");

                  setDisplay("qris-waiting");
                }}
              >
                Coba lagi
              </Button>
            </div>
          </div>
        </PaymentCard>
      ),
      "qris-waiting": (
        <PaymentCard
          title="Pembayaran Qris"
          amount={detailTransaction.total || 0}
        >
          <div className="space-y-5">
            <span className="block text-primary font-light text-sm">
              Harap tunggu, customer sedang melakukan pembayaran!
            </span>
            {/* <div className="flex justify-center">
              <div className="size-40">
                <PaymentAnimation type="qris-waiting" />
              </div>
            </div> */}
            <div className="grid grid-cols-2 gap-5">
              <Button
                kind="outlined"
                variant="primary"
                onClick={() => {
                  setDisplay("choose-payment");

                  // * emit for hidden qris adn show video in external display
                  emit("qris-action", "hidden-qris");
                }}
              >
                Batalkan
              </Button>
              <Button
              onClick={() => {
                emit("qris-action", "check-status");
              }}
            >
              Cek Status
            </Button>
            </div>
            
          </div>
        </PaymentCard>
      ),
    };
    return components[display];
  };

  useEffect(() => {
    listenQrisResult();
  }, []);

  useEffect(() => {
    if (open && display === "choose-payment") {
      const timeoutIds: any[] = [];

      let lastKeyTime = Date.now();

      const handleKeyDown = (event: KeyboardEvent) => {
        const { key } = event;

        const currentTime = Date.now();
        const timeDiff = currentTime - lastKeyTime;

        const timeoutId = setTimeout(() => {
          switch (key) {
            case "1":
              if (config?.cash_payment !== true) {
                dangerAlert({
                  title: "Metode Tunai Tidak Aktif",
                  text: "Silahkan pilih metode lain",
                });
              } else {
                cashAction();
                // setOpen(false);
              }
              break;

            case "2":
              if (config?.unik_payment !== true) {
                dangerAlert({
                  title: "Metode Unik Tidak Aktif",
                  text: "Silahkan pilih metode lain",
                });
              } else if (indicators.payment !== "enabled") {
                dangerAlert({
                  title: "Integrasi Gagal",
                  text: "Periksa kembali integrasi kartu unik anda",
                  confirmButtonColor: "#2A50D9",
                  onOk: () => {
                    console.log("ok");
                  },
                });
              } else {
                setDisplay("unik-waiting");
                unikPaymentHandler();
              }

              break;

            case "3":
              if (config?.qris_payment !== true) {
                dangerAlert({
                  title: "Metode Qris Tidak Aktif",
                  text: "Silahkan pilih metode lain",
                });
              } else {
                emit("qris-action", "show-qris"); // * emit for show qris in external display
                setDisplay("qris-waiting"); //todo change later
              }
              break;

            default:
              dangerToast({
                title: "Pilihan Tidak Ada",
                text: "Pilih angka 1,2 atau 3 untuk memilih metode pembayaran",
              });
              break;
          }
        }, 200);

        timeoutIds.push(timeoutId);

        if (timeDiff < 200) {
          timeoutIds.forEach((element) => {
            clearTimeout(element);
          });
        }

        lastKeyTime = currentTime;

        event.preventDefault();

        if (event.key.startsWith("F") && !isNaN(Number(event.key.slice(1)))) {
          event.preventDefault(); // Prevent default behavior for function keys
        }
      };

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [open, display]);

  if (!open) {
    return <></>;
  }

  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <PaymentComponent />
    </div>
  );
};

export default ChoosePaymentPopup;
