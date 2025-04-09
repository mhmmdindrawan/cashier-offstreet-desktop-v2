import { useLocalStorageState } from "ahooks";
import TransactionItem from "../components/TransactionItem";
import { DetailTransaction } from "@/app/ts/interfaces/detailTransaction";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { CctvCam } from "../components/Cam";
import Image from "next/image";
import { Qrcode } from "../components/Qrcode";
import { FC, useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { QrisActionEmit } from "@/app/ts/interfaces/qris.interface";

const vehicle: { [key: number]: string } = {
  1: "Motor",
  2: "Mobil",
  3: "Taksi",
  4: "Bus",
  5: "Box/Truk Sedang",
  6: "Box/Truk Besar",
};

interface Props {
  data: DetailTransaction;
}

const Main: FC<Props> = ({ data }) => {
  const [showQris, setShowQris] = useState<boolean>(false);

  const listenQrisAction = async () => {
    await listen("qris-action", ({ payload }: { payload: QrisActionEmit }) => {
      switch (payload) {
        case "show-qris":
          setShowQris(true);
          break;

        case "hidden-qris":
          setShowQris(false);
          break;

        default:
          break;
      }
    });
  };

  useEffect(() => {
    listenQrisAction();
  }, []);

  useEffect(() => {
    console.log("showQris", showQris);
  }, [showQris]);

  const [config] = useLocalStorageState<ConfigProps>("config", {
    listenStorageChange: true,
  });

  return (
    <main className="flex-grow grid grid-rows-2 grid-cols-12 gap-5">
      <div className="flex flex-col justify-between bg-white/80 backdrop-blur-sm text-dark w-full col-span-7 row-span-2 rounded-3xl overflow-hidden relative">
        <div className="p-5 relative flex flex-col flex-grow">
          <label className="block">
            <span className="block mb-2 text-xl">Kode Tiket/Karcis Parkir</span>
            <div className="relative flex items-center">
              <input
                autoFocus
                type="number"
                disabled
                className="p-4 text-3xl font-semibold rounded-xl bg-white focus:outline-none border border-pws-blue-base focus:ring-4 focus:ring-offset-2 focus:ring-primary/30 w-full "
                placeholder="Silahkan scan tiket/karcis parkir"
                value={data?.transaction_code}
              />
              {/* <Spinner open={spinner} className="absolute -right-5" /> */}
            </div>
          </label>
          <div className="flex-grow grid grid-cols-2 gap-5 gap-y-5 mt-10">
            <TransactionItem title="Waktu Masuk" value={data?.time_checkin} />
            <TransactionItem title="Waktu Keluar" value={data?.time_checkout} />
            <TransactionItem
              title="Jenis Kendaraan"
              value={vehicle[Number(data?.vehicle_id)]}
            />
            <TransactionItem title="Durasi Parkir" value={data?.duration} />
            <div>
              <span className="block mb-2 text-xl">Metode Pembayaran</span>
              <span className="block text-3xl font-semibold">
                {/* Uang Eletronik (UNIK) */}
                Cashless (QRIS)
              </span>
            </div>
            <div className="">
              <div className="bg-pws-blue-base rounded-xl text-white p-5">
                <span className="block mb-2 text-xl">Total Tarif Parkir</span>
                <span className="block text-3xl font-semibold">
                  Rp. {data?.total}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-t-xl">
          <span className="block pt-5 pl-5 text-xl">
            Kami menerima pembayaran QRIS dan kartu UNIK berikut
          </span>
          <div className="flex justify-center items-center">
            <Image
              src="/ui/payment.png"
              width={1200}
              height={50}
              alt="Accepted Payment"
            />
          </div>
        </div>
      </div>

      {showQris ? (
        <div className="col-span-5 row-span-2">
          <Qrcode data={data} />
        </div>
      ) : (
        <>
          <div className="col-span-5 row-span-1">
            <CctvCam
              open
              label="Cctv Cam In"
              src={`http://${config?.server_ip_address}/${data?.cam_in}`}
            />
          </div>
          <div className="col-span-5 row-span-1">
            <CctvCam
              open
              label="Cctv Cam In"
              src={`http://${config?.server_ip_address}/${data?.cam_out}`}
            />
          </div>
        </>
      )}
    </main>
  );
};

export default Main;
