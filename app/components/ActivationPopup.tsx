import { createRef, useEffect, useState } from "react";
import { Modal } from "./Modal";
import Input from "./Input";
import { Key, SquareUserRound } from "lucide-react";
import Button from "./Button";

import CryptoJS from "crypto-js";
import axios from "axios";
import { dangerAlert } from "../libs/SweetAlert";

interface ActivationPopupProps {
  open: boolean;
  appId: string;
  onOk?: () => void;
  onCancel?: () => void;
  onSuccess?: (result: any) => void;
  onError?: () => void;
}

interface Payload {
  activation_key: string;
  pos_number: string;
}

const ActivationPopup = ({
  open,
  appId,
  onOk,
  onSuccess,
  onCancel,
  onError,
}: ActivationPopupProps) => {
  const [payload, setPayload] = useState<Payload>({
    activation_key: "",
    pos_number: "",
  });
  const inputRef = createRef<HTMLInputElement>();

  const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    axios
      .post("https://api.parkways.id/api/activate/ValidateLicense", {
        app_id: appId,
        license_key: payload.activation_key,
        pos_number: payload.pos_number,
      })
      .then(({ data: responseData }) => {
        const { status, data } = responseData;
        if (status === "success") {
          onSuccess && onSuccess(data);
          const encrypted = CryptoJS.AES.encrypt(
            "activated",
            process.env.NEXT_PUBLIC_SECRET as string
          ).toString();
          localStorage.setItem("activation-status", encrypted);
        } else if (status === "notfound") {
          dangerAlert({
            title: "Gagal",
            text: "Kode aktifasi tidak valid",
          });
        }
        console.log(responseData);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  useEffect(() => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 200);
  }, [open]);

  return (
    <Modal
      showCancelButton={false}
      showOkButton={false}
      title="Aktifasi Aplikasi"
      open={open}
      onCancel={onCancel}
    >
      <form onSubmit={submitHandler}>
        <Input
          ref={inputRef}
          name="activation_code"
          label="Kode Aktifasi"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          onChange={(e) =>
            setPayload({
              ...payload,
              activation_key: e.target.value,
            })
          }
          //  defaultValue={config.server_ip_address}
          icon={Key}
          wrapperClassname="mb-5"
        />
        <Input
          type="number"
          name="pos_number"
          label="Nomor Pos"
          placeholder="1-10"
          icon={SquareUserRound}
          wrapperClassname="mb-5"
          onChange={(e) =>
            setPayload({ ...payload, pos_number: e.target.value })
          }
        />
        <Button variant="primary" className="w-full">
          Mulai Aktifasi
        </Button>
        {/* <span className="text-xs mt-10 block text-aubergine-50 font-semibold">Lihat App Id</span> */}
      </form>
    </Modal>
  );
};

export default ActivationPopup;
