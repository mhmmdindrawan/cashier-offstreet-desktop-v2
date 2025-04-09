import Button from "@/app/components/Button";
import Card from "@/app/components/Card";
import Input from "@/app/components/Input";
import { dangerToast } from "@/app/libs/SweetAlert";
import usePanelStore from "@/app/stores/panelStore";
import { ChangeEvent, createRef, useEffect, useRef, useState } from "react";
import DatePicker from "react-flatpickr";
import Flatpickr from "react-flatpickr";
import dayjs from "dayjs";
import { twMerge } from "tailwind-merge";
import * as Yup from "yup";

export interface ManualTicketPayload {
  name?: string;
  phone?: number;
  ktp?: number;
  checkin?: string;
}
interface Props {
  open: boolean;
  onOk: (value: ManualTicketPayload) => void;
  onSuccess?: () => void;
}

const schema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  phone: Yup.number().required("Phone is required"),
  ktp: Yup.number().required("KTP is required"),
  checkin: Yup.string().required("Checkin is required"),
});


/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup untuk transaksi Manual (F9)
 * @param open: boolean
 * @param onOk: (value: string) => void
 * @param onSuccess: () => void
 * @returns 
 */
const ManualTicketPopup: React.FC<Props> = ({ open, onOk, onSuccess }) => {
  const { setVisitor } = usePanelStore((a) => a);
  const [payload, setPayload] = useState<ManualTicketPayload>({
    checkin: dayjs().subtract(2, "hours").format("YYYY-MM-DD HH:mm"),
  });

  const nameInputRef = createRef<HTMLInputElement>();
  const phoneInputRef = createRef<HTMLInputElement>();
  const ktpInputRef = createRef<HTMLInputElement>();
  const dateInputRef = useRef<DatePicker>(null);
  const submitBtnRef = createRef<HTMLButtonElement>();

  const inputHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setPayload({
      ...payload,
      [name]: value,
    });
  };

  const submitHandler = () => {
    console.log("payloadd", payload);

    schema
      .validate(payload)
      .then((value) => {
        onOk(value);

        setPayload({
          ...payload,
          name: "",
          ktp: undefined,
          phone: undefined,
        });
      })
      .catch((err) => {
        console.log("errro", err as string);
        dangerToast({
          title: "Input Tidak Boleh Kosong",
          text: err,
        });
      });
  };

  useEffect(() => {
    open && nameInputRef.current?.focus();
    setPayload({
      checkin: dayjs().subtract(2, "hours").format("YYYY-MM-DD HH:mm"),
    });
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
                dateInputRef.current?.flatpickr.open();
              }
            }}
          />
          <label className="block">
            <span className="block mb-2 text-sm text-aubergine-50">
              Waktu Masuk
            </span>
            <Flatpickr
              ref={dateInputRef}
              className={twMerge(
                "block w-full rounded-lg p-2 outline-none focus:ring-1 duration-150",
                "bg-aubergine-400 border border-aubergine-900 text-aubergine-50"
              )}
              options={{
                time_24hr: true,
              }}
              defaultValue={dayjs()
                .subtract(2, "hour")
                .format("YYYY-MM-DD HH:mm")}
              data-enable-time
              onChange={([date]) => {
                setPayload({
                  ...payload,
                  checkin: dayjs(date).format("YYYY-MM-DD HH:mm"),
                });
                console.log("date", date);
              }}
              onClose={() => {
                submitBtnRef.current?.focus();
              }}
            />
          </label>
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

export default ManualTicketPopup;
