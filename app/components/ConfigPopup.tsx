import Input from "@/app/components/Input";
import { Modal } from "@/app/components/Modal";
import { succesAlert } from "@/app/libs/SweetAlert";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { useEffect, useState } from "react";
import CryptoJS from "crypto-js";
import { Check } from "lucide-react";
import { useLocalStorageState } from "ahooks";

interface ConfigPopupProps {
  open: boolean;
  onOk: (config: ConfigProps | undefined) => void;
  onCancel: () => void;
}

const ConfigPopup: React.FC<ConfigPopupProps> = ({ open, onOk, onCancel }) => {
  const [config, setConfig] = useLocalStorageState<ConfigProps>("config", {
    defaultValue: {},
    listenStorageChange: true,
  });
  const [tempConfig, setTempConfig] = useState<ConfigProps | undefined>(config);
  const [appId, setAppId] = useState<string>("");

  const getAppId = () => {
    if (typeof window !== "undefined") {
      const result = localStorage.getItem("app-id") || "";

      // if (!result) {
        // console.log("No app-id found");

        // throw new Error("No app-id found");
      // }
      const decrypted = CryptoJS.AES.decrypt(
        result,
        process.env.NEXT_PUBLIC_SECRET as string
      ).toString(CryptoJS.enc.Utf8);

      // console.log("result", decrypted);
      setAppId(decrypted);
    }
  };

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTempConfig({
      ...tempConfig,
      [name]: value,
    });

    // console.log(config);
  };

  const checkboxHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setTempConfig({
      ...tempConfig,
      [name]: checked,
    });
  };

  const submitHandler = () => {
    setConfig({
      ...config,
      ...tempConfig,
    });
    succesAlert({
      title: "Berhasil",
      text: "Pengaturan berhasil disimpan :)",
      onOk() {
        onCancel();
        onOk(config);
      },
    });
  };

  useEffect(() => {
    setTempConfig(config);
  }, [config]);

  useEffect(() => {
    getAppId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal
      title="Konfigurasi"
      open={open}
      size="lg"
      okText="Simpan Perubahan"
      onOk={submitHandler}
      onCancel={onCancel}
    >
      <div className="grid grid-cols-3 gap-7">
        <div className="space-y-4">
          <Input
            inputSize="md"
            disabled
            className="cursor-not-allowed "
            label="IP Server"
            name="server_ip_address"
            placeholder="127.0.0.1"
            defaultValue={config?.server_ip_address}
            onChange={inputHandler}
          />
          <Input
            inputSize="md"
            label="IP CCTV"
            name="cam_ip_address"
            placeholder="127.0.0.1"
            defaultValue={config?.cam_ip_address}
            onChange={inputHandler}
          />
          <Input
            inputSize="md"
            label="IP / Nama Printer"
            name="printer_name"
            placeholder="POS80"
            defaultValue={config?.printer_name}
            onChange={inputHandler}
          />
          <Input
            inputSize="md"
            label="Port Interface Barrier Gate"
            name="barrier_gate_port"
            placeholder="COM1"
            defaultValue={config?.barrier_gate_port}
            onChange={inputHandler}
          />
          <Input
            inputSize="md"
            label="Port Aino"
            name="aino_port"
            placeholder="COM2"
            defaultValue={config?.aino_port}
            onChange={inputHandler}
          />
          <Input
            inputSize="md"
            label="URL Video"
            name="video_url"
            placeholder="http://localhost/video.mp4"
            defaultValue={config?.video_url}
            onChange={inputHandler}
          />
        </div>
        <div className="space-y-4">
          <Input
            inputSize="md"
            name="pos_id"
            onChange={inputHandler}
            label="Nomor POS"
            defaultValue={config?.pos_id}
            placeholder="1"
          />
          <Input
            inputSize="md"
            name="prefix_police_number"
            onChange={inputHandler}
            label="Kode Nomor Polisi"
            defaultValue={config?.prefix_police_number}
            placeholder="DD"
            className="uppercase"
            autoComplete="off"
          />
          <Input label="App ID" name="app_id" readOnly defaultValue={appId} />
          <div>
            <span className="block mb-2 text-sm text-aubergine-50">Diskon</span>
            <div className="px-5 bg-aubergine-400 py-2 rounded">
              <div className="flex items-center justify-between space-x-2">
                <label
                  htmlFor="is_discount"
                  className="text-aubergine-50 text-xs"
                >
                  Aktifkan Diskon
                </label>
                <div className="inline-flex items-center">
                  <label className="flex items-center justify-center cursor-pointer relative">
                    <input
                      type="checkbox"
                      checked={tempConfig?.is_discount}
                      onChange={checkboxHandler}
                      name="is_discount"
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-blue-600 checked:border-blue-600"
                      id="is_discount"
                    />
                    <Check size={15} className="absolute text-white" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="block mb-2 text-sm text-aubergine-50">
              Metode Pembayaran
            </span>
            <div className="space-y-3 px-5 py-2 rounded bg-aubergine-400">
              <div className="flex items-center justify-between space-x-2">
                <label htmlFor="cash" className="text-aubergine-50 text-xs">
                  Tunai
                </label>
                <div className="inline-flex items-center">
                  <label className="flex items-center justify-center cursor-pointer relative">
                    <input
                      type="checkbox"
                      checked={tempConfig?.cash_payment}
                      onChange={checkboxHandler}
                      name="cash_payment"
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-blue-600 checked:border-blue-600"
                      id="cash"
                    />
                    <Check size={15} className="absolute text-white" />
                  </label>
                </div>
              </div>
              <div className="flex items-center justify-between space-x-2">
                <label htmlFor="unik" className="text-aubergine-50 text-xs">
                  Kartu Elektronik
                </label>
                <div className="inline-flex items-center">
                  <label className="flex items-center justify-center cursor-pointer relative">
                    <input
                      type="checkbox"
                      checked={tempConfig?.unik_payment}
                      onChange={checkboxHandler}
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-blue-600 checked:border-blue-600"
                      name="unik_payment"
                      id="unik"
                    />
                    <Check size={15} className="absolute text-white" />
                  </label>
                </div>
              </div>
              <div className="flex items-center justify-between space-x-2">
                <label htmlFor="qris" className="text-aubergine-50 text-xs">
                  Qris
                </label>
                <div className="inline-flex items-center">
                  <label className="flex items-center justify-center cursor-pointer relative">
                    <input
                      type="checkbox"
                      checked={tempConfig?.qris_payment}
                      onChange={checkboxHandler}
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-blue-600 checked:border-blue-600"
                      name="qris_payment"
                      id="qris"
                    />
                    <Check size={15} className="absolute text-white" />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* footer part */}
        <div className="flex flex-col gap-3">
          <span className="block text-center mb-2 text-aubergine-50">
            Pengaturan Nota
          </span>
          <Input
            name="header_1"
            label="Header Baris 1"
            placeholder="BSS Parking"
            defaultValue={config?.header_1}
            onChange={inputHandler}
          />
          <Input
            name="header_2"
            label="Header Baris 2"
            placeholder="Jln. Batara Bira 6 No 8, Makassar"
            defaultValue={config?.header_2}
            onChange={inputHandler}
          />
          <Input
            name="header_3"
            label="Header Baris 3"
            placeholder="Telp. 081341615165"
            defaultValue={config?.header_3}
            onChange={inputHandler}
          />

          <Input
            name="footer_1"
            label="Footer Baris 1"
            placeholder="Powered by BSS Indonesia"
            defaultValue={config?.footer_1}
            onChange={inputHandler}
          />
          <Input
            name="footer_2"
            label="Footer Baris 2"
            placeholder="www.bssparking.com"
            defaultValue={config?.footer_2}
            onChange={inputHandler}
          />
          <Input
            name="footer_3"
            label="Footer Baris 3"
            placeholder="add yours"
            defaultValue={config?.footer_3}
            onChange={inputHandler}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ConfigPopup;
