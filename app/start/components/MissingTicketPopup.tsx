import React from "react";
import Button from "@/app/components/Button";
import Card from "@/app/components/Card";
import Input from "@/app/components/Input";
import { dangerToast } from "@/app/libs/SweetAlert";
import usePanelStore from "@/app/stores/panelStore";
import { createRef, useEffect, useState } from "react";
import * as Yup from "yup";

export interface MissingTicketPayload {
  name?: string;
  phone?: number;
  ktp?: number;
}

interface Props {
  open: boolean;
  onOk: (value: MissingTicketPayload) => void;
}

const schema = Yup.object().shape({
  name: Yup.string().required("Nama tidak boleh kosong"),
  phone: Yup.number().required("Nomor hape tidak boleh kosong"),
  ktp: Yup.number().required("KTP tidak boleh kosong"),
});



/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup untuk transaksi Tiket Hilang (F10)
 * @param open: boolean
 * @param onOk: (value: string) => void
 * @returns 
 */
const MissingTicketPopup: React.FC<Props> = ({ open, onOk }) => {
  const { setVisitor } = usePanelStore((a) => a);
  const [payload, setPayload] = useState<MissingTicketPayload>({});

  const nameInputRef = createRef<HTMLInputElement>();
  const phoneInputRef = createRef<HTMLInputElement>();
  const ktpInputRef = createRef<HTMLInputElement>();
  const submitBtnRef = createRef<HTMLButtonElement>();

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setPayload({
      ...payload,
      [name]: value,
    });
  };

  const submitHandler = () => {
    schema
      .validate(payload)
      .then((value) => {
        console.log("value", value);

        onOk(value);

        setPayload({});
      })
      .catch((err) => {
        console.log("errro", err);
        dangerToast({
          title: "Gagal",
          text: err.message,
        });
      });
  };

  useEffect(() => {
    if (open) {
      nameInputRef.current?.focus();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return <></>;
  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card title="Masukkan Data Customer" className="text-start">
        <div className="space-y-5">
          <Input
            ref={nameInputRef}
            label="Nama"
            name="name"
            onChange={inputHandler}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                phoneInputRef.current?.focus();
              }
            }}
            autoComplete="off"
          />
          <Input
            ref={phoneInputRef}
            type="number"
            name="phone"
            onChange={inputHandler}
            label="No. Telepon"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                ktpInputRef.current?.focus();
              }
            }}
          />
          <Input
            ref={ktpInputRef}
            type="number"
            name="ktp"
            onChange={inputHandler}
            label="No. KTP"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setTimeout(() => {
                  submitBtnRef.current?.focus();
                }, 0);
              }
            }}
          />

          <div className="grid grid-cols-2 gap-5">
            <Button
              type="button"
              onClick={() => {
                setVisitor(0);
              }}
            >
              Batalkan
            </Button>
            <Button
              variant="primary"
              // disabled={disableSubmit}
              ref={submitBtnRef}
              onClick={submitHandler}
            >
              Simpan Data
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MissingTicketPopup;
