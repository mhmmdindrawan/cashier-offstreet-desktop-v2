import React from "react";
import Input from "@/app/components/Input";
import { Modal } from "@/app/components/Modal";
import useApi from "@/app/hooks/useApi";
import useUvicorn from "@/app/hooks/useUvicorn";
import { confirmAlert } from "@/app/libs/SweetAlert";
import { ModalProps } from "@/app/ts/interfaces/modal.interface";
import { UnikPrintPayload } from "@/app/ts/interfaces/printPayload.interface";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createRef, useEffect, useState } from "react";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

interface ReprintPopupProps {
  onOk?: () => void;
  onCancel?: () => void;
  open: boolean;
}

interface PastTransaction {
  kode_transaksi: string;
  nomor_plat?: string;
  time_checkin: string;
  time_checkout: string;
  jenis_kendaraan?: string;
  durasi: string;
  payment_status: string;
  payment_type: string;
  nama_staff: string;
  total: number;
  transaction_data?: string;
}

interface DebitTransaction {
  bank?: string;
  card_number?: string;
  beginning_balance?: number;
  ending_balance?: number;
  amount?: number;
  tid?: number;
  mid?: number;
}


/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup untuk reprint transaksi
 * @param open: boolean
 * @param onOk: (value: string) => void
 * @param onCancel: () => void
 * 
 * @returns 
 */
const ReprintPopup: React.FC<ReprintPopupProps> = ({
  open,
  onOk,
  onCancel,
}) => {
  const { apiInstance } = useApi();
  const { uvicornInstance } = useUvicorn();
  const [isError, setIsError] = useState<boolean>(false);
  const inputRef = createRef<HTMLInputElement>();
  const [keyword, setKeyword] = useState<string>("");
  const [showFound, setShowFound] = useState<boolean>(false);
  const [dataList, setDataList] = useState<PastTransaction[]>([]);
  const [config, setConfig] = useLocalStorageState<ConfigProps>("config", {});

  const startPrint = (type: "cash" | "unik", data: PastTransaction) => {
    if (type === "unik") {
      uvicornInstance
        .post("parse-hex", {
          hex_string: data.transaction_data,
        })
        .then(({ data: responseData }) => {
          // console.log("respons data", responseData);

          const { status, data: parsedData } = responseData;

          const printPayload: UnikPrintPayload = {
            transaction_id: data.kode_transaksi,
            police_number: data.nomor_plat,
            bank: parsedData.bank,
            card_number: parsedData.card_number,
            beginning_balance: parsedData.beginning_balance,
            ending_balance: parsedData.ending_balance,
            mid: parsedData.mid,
            tid: parsedData.tid,
            check_in: data.time_checkin,
            check_out: data.time_checkout,
            duration: data.durasi,
            rate: data.total,
            staff: config?.staff ?? "",
          };

          // console.log("print data", printPayload);

          uvicornInstance.post("print-receipt", {
            ...printPayload,
            type,
            is_reprint: true,
          });
        })
        .catch((error) => {
          // console.log(error);
        });
    } else if (type === "cash") {
      const printPayload = {
        transaction_id: data.kode_transaksi,
        police_number: data.nomor_plat,
        staff: data.nama_staff,
        check_in: data.time_checkin,
        check_out: data.time_checkout,
        rate: data.total,
        duration: data.durasi,
      };

      uvicornInstance
        .post("print-receipt", {
          ...printPayload,
          type,
          is_reprint: true,
        })
        .catch((error) => {
          // console.log(error);
        });
    } else {
    }
  };

  const closeModal = () => {
    onCancel && onCancel();
    setKeyword("");
    setIsError(false);
  };


  const submitHandler = (e: React.FormEvent) => {
    e.preventDefault();
    apiInstance
      .post("gateout/ReprintStruck", {
        search: String(keyword).toUpperCase(),
      })
      .then(({ data: responseData }) => {
        const { status, data } = responseData;
        if (status === "notfound" || data.length === 0) {
          setIsError(true);
        } else {
          setDataList(data);
          closeModal();
          setShowFound(true);
        }
      });
    // console.log("value", keyword);
  };
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [open, inputRef]);

  // useEffect(() => {
    // console.log("data list", dataList);
  // }, [dataList]);

  return (
    <>
      <Modal
        title="Cetak Ulang Struk"
        open={open}
        showOkButton={false}
        showCancelButton={false}
        onCancel={closeModal}
      >
        <form onSubmit={submitHandler}>
          <Input
            onChange={(e) => setKeyword(e.target.value)}
            value={keyword}
            ref={inputRef}
            label="Kode Transaksi / Nomor Polisi"
            className="uppercase"
          />
          {isError && (
            <span className="text-xs text-danger">Data tidak ditemukan!</span>
          )}
        </form>
      </Modal>
      <Modal
        open={showFound}
        title="Cetak Ulang Struk"
        size="lg"
        showCancelButton={false}
        showOkButton={false}
        onCancel={() => {
          setShowFound(false);
        }}
      >
        <Table className="bg-aubergine-100 rounded-lg overflow-hidden text-sm">
          <TableCaption>A list of your recent invoices.</TableCaption>
          <TableHeader>
            <TableRow className="border-aubergine-75">
              <TableHead>Kode Transaksi</TableHead>
              <TableHead>No. Polisi</TableHead>
              <TableHead>Staf</TableHead>
              <TableHead>Waktu Masuk</TableHead>
              <TableHead>Waktu Keluar</TableHead>
              <TableHead>Durasi</TableHead>
              <TableHead>Metode</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="">Tarif</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-white">
            {dataList.map((item, index) => (
              <TableRow
                key={index}
                className="cursor-pointer"
                onClick={() => {
                  confirmAlert({
                    title: "Cetak Struk Ini?",
                    text: `Kode transaksi: ${item.kode_transaksi}`,
                    confirmButtonText: "Print",
                    confirmButtonColor: "#2A50D9",
                    cancelButtonColor: "#B1B1B1",
                    focusConfirm: true,
                    focusCancel: false,
                    onOk: () => {
                      // console.log("berhasill print");
                      // console.log("detail data", item);

                      if (item.payment_type === "emoney") {
                        startPrint("unik", item);
                        // parseHexString(item.transaction_data as string);
                      } else if (item.payment_type === "cash") {
                        startPrint("cash", item);
                      }
                    },
                  });
                  // console.log("tess");
                }}
              >
                <TableCell className="rounded-bl-lg">
                  {item.kode_transaksi}
                </TableCell>
                <TableCell>{item.nomor_plat?.toUpperCase()}</TableCell>
                <TableCell>{item.nama_staff}</TableCell>
                <TableCell>{item.time_checkin}</TableCell>
                <TableCell>{item.time_checkout}</TableCell>
                <TableCell>{item.durasi}</TableCell>
                <TableCell>{item.payment_type}</TableCell>
                <TableCell>{item.payment_status}</TableCell>
                <TableCell className="rounded-br-lg">{item.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Modal>
    </>
  );
};

export default ReprintPopup;
