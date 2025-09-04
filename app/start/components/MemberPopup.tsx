import Button from "@/app/components/Button";
import Card from "@/app/components/Card";
import Input from "@/app/components/Input";
import useTransactionPayloadStore from "@/app/stores/transactionPayloadStore";
import { numberToIdr } from "@/app/utils/numberUtil";
import { CheckCircleIcon, Info } from "lucide-react";
import { createRef, useEffect } from "react";
import {
    VerticalTable,
    VerticalTableBody,
    VerticalTableContent,
    VerticalTableRow,
    VerticalTableTitle,
} from '@/components/ui/vertical-table';
import Badge from "@/app/components/Badge";

interface Props {
  open: boolean;
  data: any;
  onOk: () => void;
  onCancel: () => void;
  setOpen?: (open: boolean) => void;
  text?: string;
}

interface MemberItemProps {
  name: string;
  cardNumber: string;
  expiryDate: string;
}

const MemberItem: React.FC<MemberItemProps> = ({
  name,
  cardNumber,
  expiryDate,
}) => {
  return (
    <div className="grid grid-cols-3 rounded-xl border border-aubergine-75 divide-x divide-aubergine-75">
      <div className="text-start p-4">
        <span className="text-xs font-extralight text-white block mb-2">
          Nama
        </span>
        <span className="text-base text-primary">{name}</span>
      </div>
      <div className="text-start p-4">
        <span className="text-xs font-extralight text-white block mb-2">
          Nomor Kartu
        </span>
        <span className="text-base text-primary">{cardNumber || "-"}</span>
      </div>
      <div className="text-start p-4">
        <span className="text-xs font-extralight text-white block mb-2">
          Masa Berakhir
        </span>
        <span className="text-base text-primary">{expiryDate}</span>
      </div>
    </div>
  );
};


/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup menampilkan detail data member jika transaksi valid
 * @param data: any
 * @param open: boolean
 * @param onOk: (value: string) => void
 * @param onCancel: () => void
 * @returns 
 */
export const ValidMemberPopup: React.FC<Props> = ({
  open,
  data,
  onOk,
  onCancel,
}) => {
  const btnRef = createRef<HTMLButtonElement>();

  useEffect(() => {
    if (open) {
      btnRef.current?.focus();
    }
  }, [open]);

  if (!open) return <></>;

  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card
        title="Member Berhasil"
        className="space-y-10"
        wrapperClassName="w-[570px]"
      >
        <div className="space-y-5">
          <span className="block text-white text-center mb-3">
            Detail data member
          </span>
          <MemberItem
            name={data.name}
            cardNumber={data.member_code}
            expiryDate={data.time_limit}
          />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <Button type="button" onClick={onCancel}>
            Batalkan
          </Button>
          <Button
            variant="primary"
            ref={btnRef}
            onClick={onOk}
          >
            Buka Palang
          </Button>
        </div>
      </Card>
    </div>
  );
};

interface CashierMemberPopupProps {
  open: boolean;
  data: any;
  onOk: () => void;
  onCancel: () => void;
  setOpen?: (open: boolean) => void;
  onValidate?: () => void;
  text?: string;
}

export const CashierMemberPopup: React.FC<CashierMemberPopupProps> = ({
  open,
  data,
  onOk,
  onValidate,
  onCancel,
}) => {
  const inputRef = createRef<HTMLInputElement>();
  const {payload, setPayload} = useTransactionPayloadStore((s) => s)

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  if (!open) return <></>;

  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card
        title="Apakah memiliki kartu kasir"
        className="space-y-10"
        wrapperClassName="w-[470px]"
      >
        <div className="space-y-5">
          <span className="inline-block text-lg font-semibold px-4 py-1 text-center rounded-full bg-white text-aubergine-500">
            {numberToIdr(data.total || 0)}
          </span>
          <Input
            ref={inputRef}
            label="Masukkan kode kasir"
            autoComplete="off"
            value={payload.cashier_code}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (payload.cashier_code) {
                  onValidate?.()
                } else {
                  onOk()
                }
              }
            }}
            onChange={(e) => setPayload({...payload, cashier_code: e.target.value})}
          />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <Button tabIndex={-1} type="button" onClick={onCancel}>
            Batalkan
          </Button>
          <Button
            variant="primary"
            onClick={onOk}
          >
            Bayar Transaksi
          </Button>
        </div>
      </Card>
    </div>
  );
};

export const AlreadyPaidWithQRISPopup: React.FC<CashierMemberPopupProps> = ({
  open,
  data,
  onOk,
  onValidate,
  onCancel,
}) => {
  const buttonRef = createRef<HTMLButtonElement>()
  const {payload, setPayload} = useTransactionPayloadStore((s) => s)

  useEffect(() => {
    if (open) {
      buttonRef.current?.focus();
    }
  }, [open]);

  if (!open) return <></>;

  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card
        title="Pembayaran Telah dilakukan Melalu QRIS"
        className="space-y-10"
        wrapperClassName="w-[470px] [&>span]:text-xl"
      >

        <div className="flex items-center justify-center">
          <CheckCircleIcon size={80} className="text-green-500" />
        </div>

        <div className='bg-white w-full rounded-md border '>
          <VerticalTable>
              <VerticalTableBody>
                  <VerticalTableRow>
                      <VerticalTableTitle className="text-start">Kode Transaksi</VerticalTableTitle>
                      <VerticalTableContent className='text-end'>
                          {data.transaction_code}
                      </VerticalTableContent>
                  </VerticalTableRow>
                  <VerticalTableRow>
                      <VerticalTableTitle className="text-start">Status Pembayaran</VerticalTableTitle>
                      <VerticalTableContent className='text-end text-green-500 font-bold'>
                          Sudah Dibayar
                      </VerticalTableContent>
                  </VerticalTableRow>
                  <VerticalTableRow>
                      <VerticalTableTitle className="text-start">Jenis Kendaraan</VerticalTableTitle>
                      <VerticalTableContent className='text-end '>
                          {data.vehicle_name}
                      </VerticalTableContent>
                  </VerticalTableRow>
                  <VerticalTableRow>
                      <VerticalTableTitle className="text-start">Total</VerticalTableTitle>
                      <VerticalTableContent className='text-end'>
                          {numberToIdr(data.total || 0)}
                      </VerticalTableContent>
                  </VerticalTableRow>
              </VerticalTableBody>
          </VerticalTable>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <Button tabIndex={-1} type="button" onClick={onCancel}>
            Batalkan
          </Button>
          <Button
            variant="primary"
            onClick={onOk}
            ref={buttonRef}
          >
            Cetak Struk
          </Button>
        </div>
      </Card>
    </div>
  );
};

export const InvalidMemberPopup: React.FC<Props> = ({
  open,
  data,
  onOk,
  onCancel,
  setOpen,
  text,
}) => {
  const btnRef = createRef<HTMLButtonElement>();

  useEffect(() => {
    if (open) {
      btnRef.current?.focus();
    }
  }, [open]);

  if (!open) return <></>;
  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card
        title="Member Gagal"
        className="space-y-10"
        wrapperClassName="w-[570px] relative"
      >
        <Info className="absolute top-5 left-5 text-danger" />
        <div className="space-y-5">
          <span className="block text-white text-center font-extralight mb-3">
            {text}
          </span>
          <MemberItem
            name={data.name}
            cardNumber={data.member_code}
            expiryDate={data.time_limit}
          />
          <div>
            <span className="text-white font-extralight block mb-2">
              Tarif parkir
            </span>
            <span className="inline-block text-lg font-semibold px-4 py-1 text-center rounded-full bg-white text-aubergine-500">
              {numberToIdr(data.total || 0)}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
          <Button type="button" onClick={onCancel}>
            Batalkan
          </Button>
          <Button
            variant="primary"
            ref={btnRef}
            onClick={onOk}
          >
            Bayar Transaksi
          </Button>
        </div>
      </Card>
    </div>
  );
};
