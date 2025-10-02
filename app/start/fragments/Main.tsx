"use client";

import React from "react";
import { Cable, Cctv, CreditCard, Printer } from "lucide-react";
import Badge from "../../components/Badge";
import Input from "../../components/Input";
import { CctvCam } from "../../components/Cam";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import useKeyHandler from "../../hooks/useKeyHandler";
import { useIndicatorStore } from "@/app/stores/indicatorStore";
import usePanelStore from "@/app/stores/panelStore";
import useApi from "@/app/hooks/useApi";
import { DetailTransaction } from "@/app/ts/interfaces/detailTransaction";
import RealtimeDatetime from "../components/RealtimeDatetime";
import { confirmAlert, dangerToast } from "@/app/libs/SweetAlert";
import { numberToIdr } from "@/app/utils/numberUtil";
import ChoosePaymentPopup from "../components/ChoosePaymentPopup";
import useUvicorn from "@/app/hooks/useUvicorn";
import { twMerge } from "tailwind-merge";
import {
  CashPrintPayload,
  UnikPrintPayload,
} from "@/app/ts/interfaces/printPayload.interface";
import EmergencyPopup from "../components/EmergencyPopup";
import useTransactionPayloadStore from "@/app/stores/transactionPayloadStore";
import MissingTicketPopup, {
  MissingTicketPayload,
} from "../components/MissingTicketPopup";
import ManualTicketPopup, {
  ManualTicketPayload,
} from "../components/ManualTicket";
import {
  AlreadyPaidWithQRISPopup,
  CashierMemberPopup,
  InvalidMemberPopup,
  ValidMemberPopup,
} from "../components/MemberPopup";
import useKeyListenerStore from "@/app/stores/keyListenerStore";
import { useRefStore } from "@/app/stores/RefStore";
import { PanelMenu } from "@/app/components/Menu";
import { ConfigProps } from "@/app/ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";
import { emit } from "@tauri-apps/api/event";
import { AxiosError } from "axios";

interface Popup {
  emergency: boolean;
  manualTicket: boolean;
  missingTicket: boolean;
  invalidMember: boolean;
  validMember: boolean;
  choosePayment: boolean;
  cashierMember: boolean;
  alreadyPaidWithQris: boolean;
}

type ValidateCashierMember = {
    status: string,
    status_code: number,
    data: {
      diskon: boolean,
      nama: string,
      total_discount: number
    }
}

const defaulCashierMember = {
      diskon: false,
      nama: "",
      total_discount: 0
  }

const Main: React.FC = () => {
  const [config] = useLocalStorageState<ConfigProps>("config", {
    defaultValue: {},
    listenStorageChange: true,
  });
  const { apiInstance } = useApi();
  const { uvicornInstance } = useUvicorn();
  const { visitor, vehicle, setVehicle, setVisitor } = usePanelStore(
    (state) => state
  );
  const indicator = useIndicatorStore((state) => state.indicators);
  const { payload, setPayload } = useTransactionPayloadStore((a) => a);
  const { enableKeyListener, setEnableKeyListener } = useKeyListenerStore(
    (a) => a
  );

  const [showCam, setShowCam] = useState<boolean>(false);
  const [disableBtnOpenGate, setDisableBtnOpenGate] = useState<boolean>(true);
  const [cashPay, setCashPay] = useState<number>(0);
  const [changeMoney, setChangeMoney] = useState<number>(0);
  const [showChoosePayment, setShowChoosePayment] = useState<boolean>(false);
  const [cashierMember, setCashierMember] = useState<ValidateCashierMember['data']>(defaulCashierMember)

  const { setRef } = useRefStore((a) => a);

  const [popup, setPopup] = useState<Popup>({
    emergency: false,
    manualTicket: false,
    missingTicket: false,
    invalidMember: false,
    validMember: false,
    choosePayment: false,
    cashierMember: false,
    alreadyPaidWithQris: false,
  });

  const [invalidMemberMessage, setInvalidMemberMessage] = useState<string>("");

  const [detailTransaction, setDetailTransaction] = useState<DetailTransaction>(
    {
      vehicle_id: "",
      vehicle_name: "",
      transaction_code: "",
      cam_in: "",
      cam_out: "",
      time_checkin: "-",
      time_checkout: "-",
      duration: "-",
      total: 0,
    }
  );

  const [printPayload, setPrintPayload] = useState<CashPrintPayload>({
    transaction_id: "",
    police_number: "",
    staff: config?.staff ?? "",
    check_in: "",
    check_out: "",
    rate: 0,
    duration: "",
  });

  const detailTransactionRef = useRef(detailTransaction);
  const cashierMemberRef = useRef(defaulCashierMember);
  const printPayloadRef = useRef(printPayload);

  const openGateBtnRef = useRef<HTMLButtonElement>(null);
  const cashPaymentRef = useRef<HTMLInputElement>(null);
  const policeNumberRef = useRef<HTMLInputElement>(null);
  const transactionCodeRef = useRef<HTMLInputElement>(null);

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "police_number") {
      if (value.length > 9) {
        return;
      }
    }
    setPayload({
      ...payload,
      [name]: value,
    });
  };

  const policeNumberValidation = (e: any) => {
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      if (vehicle === 0) {
        dangerToast({
          title: "Pilih Kendaraan",
          text: "Harap pilih kendaraan terlebih dahulu",
        });
      } else if (payload.police_number.length < 3) {
        dangerToast({
          title: "Plat Kendaraan Tidak Valid",
          text: "Nomor plat kendaraan minimal 3 digit",
        });
      } else if (
        !/^[A-Za-z]{1,2}\d{1,4}[A-Za-z]{1,3}$/.test(payload.police_number) //* validasi pola plat kendaraan menggunakan regex
      ) {
        dangerToast({
          title: "Plat kendaraan tidak valid",
          text: "Format plat kendaraan salah",
        });
      } else {
        transactionCodeRef.current?.focus();
        if (transactionCodeRef.current) {
          transactionCodeRef.current.readOnly = false;
        }
      }
    }
  };
// console.log(cashierMember, cashierMemberRef.current);
  // * fungsi untuk mengaktifkan tombol bayar dan open gate ketika transaksi berhasil di verikasi
  const readyToPay = (amount: number) => {
    if (policeNumberRef.current) {
      policeNumberRef.current.disabled = true;
    }

    if (transactionCodeRef.current) {
      transactionCodeRef.current.disabled = true;
    }

    if (cashPaymentRef.current) {
      cashPaymentRef.current.disabled = false;
    }

    if (openGateBtnRef.current) {
      openGateBtnRef.current.disabled = false;
    }

    if (amount <= 0) {
      //* jika amount = 0 maka langsung open gate
      directOpenGate();
    } else {
      //* jika amount > 0 maka tampil popup untuk memilih metode pembayaran
      setCashPay(amount); //* set jumlah pembayaran
      setShowChoosePayment(true); //* tampilkan popup pilih metode pembayaran
      setEnableKeyListener(false); //* disable key listener
    }

    setShowCam(true);

    // console.log("apakah enable", enableKeyListener);
    // console.log("data haha", amount);
  };

  // * mengambil detail transaksi dari scan tiket dengan beberapa inputan yang dibutuhkan
  const getDetailTransaction = () => {
    const tempPayload = {
      transaction_code: payload.transaction_code,
      vehicle_id: vehicle,
      ipcam: config?.cam_ip_address,
      gate_out: config?.pos_id,
      admin_id: config?.admin_id,
      shift_id: config?.shift_id,
      police_number: payload.police_number.toUpperCase(),
    };

    apiInstance
      .post("gateout/detailtransaction", tempPayload)
      .then(({ data: responseData }) => {
        // console.log(responseData);
        const { status, transaction, message = "", data } = responseData;

        // setdetail transaction
        setDetailTransaction(data);

        // * set print payload
        setPrintPayload({
          ...printPayload,
          transaction_id: data?.transaction_code,
          police_number: payload.police_number,
          check_in: data?.time_checkin,
          check_out: data?.time_checkout,
          rate: data?.total,
          duration: data?.duration,
        });

        if (transaction === "member") {
          // console.log("response data", responseData);

          if (message !== "no_gatein" && message !== "member_not_found") {
            setEnableKeyListener(false);
          } else if (message !== "success_member") {
            // console.log("message", message);
          }

          switch (message) {
            case "success_member":
              setPopup({ ...popup, validMember: true });
              setShowCam(true);
              break;
            case "failed_vehicle":
              setPopup({ ...popup, invalidMember: true });
              setInvalidMemberMessage(
                "Kendaraan tidak sesuai dengan data member"
              );
              setPayload({
                ...payload,
                transaction_code: data?.transaction_code,
              });
              break;
            case "failed_police_number":
              setPopup({ ...popup, invalidMember: true });
              setInvalidMemberMessage(
                "Nomor plat tidak sesuai dengan data member"
              );
              setPayload({
                ...payload,
                transaction_code: data?.transaction_code,
              });
              break;
            case "failed_expired":
              setPopup({ ...popup, invalidMember: true });
              setInvalidMemberMessage(
                "Masa berlaku member telah habis, silahkan hubungi admin"
              );
              setPayload({
                ...payload,
                transaction_code: data?.transaction_code,
              });
              break;
            case "no_gatein":
              dangerToast({
                title: "Kendaraan Tidak Terdaftar",
                text: "Kendaraan ini tidak terdaftar di sistem",
                timer: 1500,
                willClose: () => {
                  setPayload({
                    ...payload,
                    transaction_code: "",
                  });
                },
              });
              break;
            case "member_not_found":
              dangerToast({
                title: "Member Tidak Terdaftar",
                text: "Nomor kartu ini tidak terdaftar di sistem",
                timer: 1500,
                willClose: () => {
                  setPayload({
                    ...payload,
                    transaction_code: "",
                  });
                },
              });
              break;
            default:
              dangerToast({
                title: "Terjadi Kesalahan",
                text: message,
                timer: 1500,
                willClose: () => {
                  setPayload({
                    ...payload,
                    transaction_code: "",
                  });
                },
              });
              break;
          }
        } else if (transaction === "not_member") {
          if (status == "success") {
            if (data?.total > 0) {
              setPopup({...popup, cashierMember: true})

              // * show detail in second monitor
              emit("show-detail-transaction", {
                show: true,
                detailTransaction: data,
              });

              setPayload({
                ...payload,
                transaction_code: data?.transaction_code,
              });
            } else {
              if (policeNumberRef.current) {
                policeNumberRef.current.disabled = true;
              }

              if (transactionCodeRef.current) {
                transactionCodeRef.current.disabled = true;
              }

              confirmAlert({
                title: "Buka Palang?",
                showCancelButton: false,
                confirmButtonColor: "#2A50D9",
                confirmButtonText: "Buka",
                allowOutsideClick: false,
                onOk() {
                  saveTransaction("cash"); //!save transacation when 0 rupiah, but will be deprecated
                  uvicornInstance.post("open-gate");
                  resetTransaction();
                },
              });
            }
          } else if (status == "notfound") {
            dangerToast({
              title: "Transaksi Tidak Ditemukan",
              text: "Periksa kembali kode transaksi yang anda masukkan",
              timer: 1500,
              willClose: () => {
                setPayload({
                  ...payload,
                  transaction_code: "",
                });
              },
            });
          } else if (status === "already_paid") {
            dangerToast({
              title: "Transaksi Sudah Digunakan",
              text: "Gunakan kode transaksi yang lain",
              timer: 1500,
              willClose: () => {
                setPayload({
                  ...payload,
                  transaction_code: "",
                });
              },
            });
          }
        } else if (transaction === "payment_kiosk") {
          if (policeNumberRef.current) {
            policeNumberRef.current.disabled = true;
          }

          if (transactionCodeRef.current) {
            transactionCodeRef.current.disabled = true;
          }

          // * palang akan otomatis langsung terbuka jika transaksi menggunakan KiosK
          confirmAlert({
            title: "Buka Palang?",
            text: "Transaksi ini sudah di bayar melalui KiosK",
            showCancelButton: false,
            confirmButtonColor: "#2A50D9",
            confirmButtonText: "Buka",
            allowOutsideClick: false,
            onOk() {
              uvicornInstance.post("open-gate");
              resetTransaction();
            },
          });
        } else if (transaction === 'payment_qris') {
          if (policeNumberRef.current) {
            policeNumberRef.current.disabled = true;
          }

          if (transactionCodeRef.current) {
            transactionCodeRef.current.disabled = true;
          }

          setPayload({
            ...payload,
            transaction_code: data?.transaction_code,
          });

          setCashPay(data.total)

          setShowCam(true);

          setPopup({...popup, alreadyPaidWithQris: true})
          // // * palang akan otomatis langsung terbuka jika transaksi menggunakan KiosK
          // confirmAlert({
          //   title: "Buka Palang?",
          //   text: "Transaksi ini sudah di bayar melalui QRIS",
          //   showCancelButton: false,
          //   confirmButtonColor: "#2A50D9",
          //   confirmButtonText: "Buka",
          //   allowOutsideClick: false,
          //   onOk() {
          //     uvicornInstance.post("open-gate");
          //     resetTransaction();
          //   },
          // });
        } else {
          if (status === "already_paid") {
            dangerToast({
              title: "Transaksi Sudah Digunakan",
              text: "Gunakan kode transaksi yang lain",
              willClose: () => {
                setPayload({
                  ...payload,
                  transaction_code: "",
                });
              },
            });
          }
        }
      })
      .catch((err) => {
        // console.log("err", err);
        dangerToast({
          title: "Terjadi Kesalahan",
          text: err.message,
          timer: 1500,
          willClose: () => {
            setPayload({
              ...payload,
              transaction_code: "",
            });
          },
        });
      })
  };

  // * reset semua inputan setelah berhasil transaksi
  const resetTransaction = () => {
    setShowCam(false);
    setEnableKeyListener(true);
    setDisableBtnOpenGate(true);
    setVehicle(0);
    setVisitor(0);
    setCashPay(0);
    setChangeMoney(0);
    setPayload({
      ...payload,
      police_number: config?.prefix_police_number ?? "DD",
      transaction_code: "",
      cashier_code: "",
    });
    // setCashierMember({
    //   diskon: false,
    //   nama: "",
    //   total_discount: 0,
    // })

    setDetailTransaction({
      vehicle_id: "",
      vehicle_name: "",
      transaction_code: "",
      cam_in: "",
      cam_out: "",
      time_checkin: "-",
      time_checkout: "-",
      duration: "-",
      total: 0,
    });

    if (openGateBtnRef.current) {
      openGateBtnRef.current.disabled = true;
    }

    if (cashPaymentRef.current) {
      cashPaymentRef.current.disabled = true;
    }

    if (transactionCodeRef.current) {
      transactionCodeRef.current.disabled = false;
    }

    if (policeNumberRef.current) {
      policeNumberRef.current.disabled = false;
      policeNumberRef.current.focus();
    }
  };

  // * print struk menggunakan api python uvicorn
  const printReceipt = (type: "cash" | "unik" | 'qris', payload: any) => {
    setShowChoosePayment(false);
    setShowCam(false);
    if (type == "cash") {
      uvicornInstance
        .post("print-receipt", {
          ...payload,
          type,
        })
        .then(({ data }) => {
          // console.log("receipt", data);
        })
        .catch((err) => {
          // console.log("err", err);
        });
    } else if (type == "unik") {
      uvicornInstance
        .post("print-receipt", {
          ...payload,
          type,
        })
        .then(({ data }) => {
          // console.log("receipt", data);
        })
        .catch((err) => {
          // console.log("err", err);
        });
    } else if (type == "qris") {
      uvicornInstance
        .post("print-receipt", {
          ...payload,
          type,
        })
        .then(({ data }) => {
          // console.log("receipt", data);
        })
        .catch((err) => {
          // console.log("err", err);
        });
    }
  };

  // * simpan transaksi ke database
  const saveTransaction = (
    type: "cash" | "unik" | "qris",
    saveTransactionPayload: any | undefined = {}
  ) => {
    if (type == "cash") {
      const tempPayload = {
        transaction_code: payload.transaction_code,
        discount_card: cashierMemberRef.current.diskon,
        total_discount: cashierMemberRef.current.total_discount,
        gate_out: config?.pos_id,
        admin_id: config?.admin_id,
        shift_id: config?.shift_id,
        vehicle_id: vehicle,
        police_number: payload.police_number.toUpperCase(),
        ipcam: config?.cam_ip_address,
        ...saveTransactionPayload,
      };
      setCashierMember(defaulCashierMember);
      // console.log("print payloadd", tempPayload);
      
      
      apiInstance
        .put("gateout/gateoutKasir", tempPayload, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        })
        .then(({ data: responseData }) => {
          // console.log("berhasil", responseData);
        })
        .catch((err) => {
          // console.log("err", err);
          dangerToast({
            title: "Gagal",
            text: err.response.data.status,
            timer: 1500,
            willClose: () => {
              resetTransaction();
            },
          });
        });
    } else if (type == "qris") {
      const tempPayload = {
        transaction_code: detailTransactionRef.current?.transaction_code,
        gate_out: config?.pos_id,
        admin_id: config?.admin_id,
        shift_id: config?.shift_id,
        vehicle_id: detailTransactionRef.current?.vehicle_id,
        police_number: printPayloadRef.current?.police_number?.toUpperCase(),
        ipcam: config?.cam_ip_address,
      };

      // console.log("ceritanya mau save dari qris", tempPayload);

      apiInstance
        .put("gateout/gateoutKasir", tempPayload, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        })
        .then(({ data: responseData }) => {
          // console.log("berhasil", responseData);
          const { data } = responseData;
        })
        .catch((err) => {
          // console.log("err", err);
          dangerToast({
            title: "Gagal",
            text: err.response.data.status,
            timer: 1500,
            willClose: () => {
              resetTransaction();
            },
          });
        });
    } else if (type == "unik") {
      const tempPayload = {
        transaction_code: payload.transaction_code,
        gate_out: config?.pos_id,
        admin_id: config?.admin_id,
        shift_id: config?.shift_id,
        vehicle_id: vehicle,
        police_number: payload.police_number.toUpperCase(),
        ipcam: config?.cam_ip_address,
        ...saveTransactionPayload,
      };

      // console.log("unik payload", tempPayload);

      apiInstance
        .post("gateout/GateoutKasirCashless", tempPayload)
        .then(({ data }) => {
          // console.log("berbayar", data);
        })
        .catch((err) => {
          // console.log("err", err);
        });
    }
  };

  const validateCashierMember = async () => {
    if (cashierMember.diskon) {
      return
    }

    try {
      const { data: responseData } = await apiInstance.post<ValidateCashierMember>('gateout/cekdiscountcard', {
        transaction_code: payload.transaction_code,
        card: payload.cashier_code,
      })

      const { data } = responseData

      if (data.diskon && data.nama === "discount_card") {
        setDetailTransaction({
          ...detailTransaction,
          total: detailTransaction.total - data.total_discount,
        })
        setCashierMember(data)
        setPopup({ ...popup, cashierMember: false });
        readyToPay(detailTransaction.total - data.total_discount);
      } else if (!data.diskon && !data.nama) {
          dangerToast({
            title: "Gagal",
            text: "Kode Member tidak ditemukan",
            timer: 1500,
            willClose: () => {
              setPayload({
                ...payload,
                cashier_code: "",
              });
            },
          });
      }
    } catch (e) {
      const error = e as AxiosError

      // console.log("validate cashier member", error);

      setCashierMember({
        diskon: false,
        nama: "",
        total_discount: 0
      })

      dangerToast({
        title: "Gagal",
        text: error.message,
        timer: 1500,
        willClose: () => {
          setPayload({
            ...payload,
            cashier_code: "",
          });
        },
      });
    }
  }

  // * buka palang secara langsung
  const directOpenGate = () => {
    confirmAlert({
      title: "Buka Palang?",
      showCancelButton: false,
      confirmButtonColor: "#2A50D9",
      confirmButtonText: "Buka",
      allowOutsideClick: false,
      onOk() {
        saveTransaction("cash");
      },
      willClose() {
        uvicornInstance.post("open-gate");
        resetTransaction();

        // * hidden detail transaction and show intro video
        emit("show-detail-transaction", { show: false });
      },
    });
  };

  // * buka palang dengan pertanyaan cetak struk atau tidak
  const openGate = (
    paymentType: "cash" | "unik" | 'qris' = "cash",
    toSave: boolean = true
  ) => {
    if (toSave) {
      saveTransaction(paymentType);
    }

    if (cashPay > 0) {
      confirmAlert({
        text: "Apakah Anda Ingin Cetak Struk?",
        focusCancel: true,
        icon: "question",
        confirmButtonText: "Ya",
        cancelButtonText: "Tidak",
        allowOutsideClick: false,
        onOk: () => {
          printReceipt(paymentType, printPayload);
        },
        willClose() {
          uvicornInstance.post("open-gate");
          resetTransaction();

          // * hidden detail transaction and show intro video
          emit("show-detail-transaction", { show: false });
        },
      });
    } else {
      uvicornInstance.post("open-gate");
      resetTransaction();
      // * hidden detail transaction and show intro video
      emit("show-detail-transaction", { show: false });
    }
  };

  // * fungsi untuk handel transaksi emergency
  const emergencyHandler = (information: string) => {
    const emergencyPayload = {
      admin_id: config?.admin_id,
      shift_id: config?.shift_id,
      ipcam: config?.cam_ip_address,
      gate_out: config?.pos_id,
      vehicle_id: vehicle,
      keterangan: information,
    };

    apiInstance
      .post("emergency", emergencyPayload)
      .then(({ data: responseData }) => {
        uvicornInstance.post("open-gate").then(() => {
          resetTransaction();
        });
      })
      .catch((err) => {
        dangerToast({
          title: "Gagal",
          text: "Terjadi kesalahan",
        });
      });
  };

  // * fungsi untuk handle tiket manual
  const manualTicketHandler = ({
    checkin,
    name,
    phone,
    ktp,
  }: ManualTicketPayload) => {
    const manualTicketPyload = {
      police_number: payload.police_number,
      admin_id: config?.admin_id,
      shift_id: config?.shift_id,
      ipcam: config?.cam_ip_address,
      vehicle_id: vehicle,
      time_checkin: checkin,
      gate_out: config?.pos_id,
      name,
      phone,
      ktp,
    };

    // console.log("payload manual tiket", manualTicketPyload);

    apiInstance
      .put("gateout/gateoutmanual", manualTicketPyload, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })
      .then(({ data: responseData }) => {
        // console.log(responseData);
        const { status, data } = responseData;

        if (status === "success") {
          setDetailTransaction(data);
          readyToPay(data?.total);
          setPayload({
            ...payload,
            transaction_code: data?.transaction_code,
          });

          // * set print payload
          setPrintPayload({
            ...printPayload,
            transaction_id: data?.transaction_code,
            police_number: payload.police_number,
            check_in: data?.time_checkin,
            check_out: data?.time_checkout,
            rate: data?.total,
            duration: data?.duration,
          });

          setPopup({ ...popup, manualTicket: false });


          // * show detail in second monitor
          emit("show-detail-transaction", {
            show: true,
            detailTransaction: data,
          });
        }
      })
      .catch((err) => {
        dangerToast({
          title: "Gagal",
          text: "Terjadi kesalahan",
        });
      });
  };

  // * fungsi untuk handle tiket hilang
  const missingTicketHandler = ({ ktp, name, phone }: MissingTicketPayload) => {
    const missingTicketPayload = {
      police_number: payload.police_number,
      admin_id: config?.admin_id,
      shift_id: config?.shift_id,
      ipcam: config?.cam_ip_address,
      vehicle_id: vehicle,
      gate_out: config?.pos_id,
      name,
      phone,
      ktp,
    };

    // console.log("payload missing tiket", missingTicketPayload);
    // readyToPay({total: 90})

    apiInstance
      .put("gateout/gateoutlost", missingTicketPayload, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })
      .then(({ data: responseData }) => {
        // console.log(responseData);
        const { status, data } = responseData;

        if (status === "success") {
          setDetailTransaction(data);
          readyToPay(data?.total);
          setPayload({
            ...payload,
            transaction_code: data?.transaction_code,
          });

          // * set print payload
          setPrintPayload({
            ...printPayload,
            transaction_id: data?.transaction_code,
            police_number: payload.police_number,
            check_in: data?.time_checkin,
            check_out: data?.time_checkout,
            rate: data?.total,
            duration: data?.duration,
          });

          setPopup({ ...popup, missingTicket: false });


          // * show detail in second monitor
          emit("show-detail-transaction", {
            show: true,
            detailTransaction: data,
          });
        }
        // console.log("detail transaction", responseData);
      })
      .catch((err) => {
        dangerToast({
          title: "Gagal",
          text: "Terjadi kesalahan",
        });
      });
  };

  useKeyHandler(); //* halaman ini akan di pasangkan hook key listener untuk menangkap tombol F1-F12

  // * handle key listener according to popup
  useEffect(() => {
    if (
      popup.emergency ||
      popup.manualTicket ||
      popup.missingTicket ||
      popup.invalidMember ||
      popup.validMember ||
      popup.choosePayment ||
      popup.cashierMember ||
      popup.alreadyPaidWithQris
    ) {
      setEnableKeyListener(false);
    } else {
      setEnableKeyListener(true);
    }
  }, [popup, setEnableKeyListener]);

  // * handle panel popup
  useEffect(() => {
    setPopup((rest) => {
      return {
        ...rest,
        emergency: visitor === 7,
        manualTicket: visitor === 9,
        missingTicket: visitor === 10,
      };
    });
  }, [visitor]);

  useEffect(() => {
    setRef("policeNumber", policeNumberRef);
  }, [setRef]);

  useEffect(() => {
    // console.log("print payload from get detail use effect", printPayload);
    printPayloadRef.current = printPayload;
  }, [printPayload]);

  useEffect(() => {
    detailTransactionRef.current = detailTransaction;
  }, [detailTransaction]);

  useEffect(() => {
    cashierMemberRef.current = cashierMember;
    // console.log(cashierMemberRef.current);
  }, [cashierMember]);


  return (
    <>
      <main className="flex-grow w-full grid grid-rows-2 grid-cols-5 gap-5">
        <div className="col-span-3 row-span-2 flex flex-col gap-5">
          <div className="flex flex-col rounded-xl flex-grow bg-aubergine-200 border border-aubergine-100 overflow-hidden">
            <div className="p-5 bg-aubergine-100">
              <div className=" flex items-center gap-2 mb-4">
                <span className="text-aubergine-50">Pilih Kendaraan</span>
                <Badge.Label text="Gunakan tombol F1-F10 pada keyboard" />
              </div>
              <PanelMenu className="flex gap-3 flex-wrap" />
            </div>
            <div className="p-5 grid grid-cols-7 flex-grow gap-5">
              <div className="col-span-4 flex flex-col justify-between">
                <div className="flex gap-3">
                  <Input
                    ref={policeNumberRef}
                    label="No. Plat Kendaraan"
                    autoComplete="off"
                    pattern="[A-Za-z0-9]*"
                    placeholder="DD"
                    value={payload.police_number}
                    className="uppercase"
                    autoFocus
                    name="police_number"
                    onChange={inputHandler}
                    onKeyDown={policeNumberValidation}
                  />
                  <Input
                    ref={transactionCodeRef}
                    type="text"
                    autoComplete="off"
                    name="transaction_code"
                    label="Kode Tiket"
                    placeholder="Scan tiket masuk"
                    onChange={inputHandler}
                    value={payload.transaction_code}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        getDetailTransaction();
                      }
                    }}
                    onClick={() => {
                      if (
                        payload.transaction_code === "" &&
                        payload.police_number.length < 4
                      ) {
                        dangerToast({
                          title: "Nomor Plat Kendaraan Harus Diisi",
                          text: "Nomor plat kendaraan minimal 8 digit",
                          timer: 1000,
                        });
                        policeNumberRef.current?.focus();
                      } else if (vehicle === 0) {
                        dangerToast({
                          title: "Pilih Kendaraan",
                          text: "Harap pilih kendaraan terlebih dahulu",
                        });
                        policeNumberRef.current?.focus();
                      } else {
                        transactionCodeRef.current?.focus();
                        if (transactionCodeRef.current) {
                          transactionCodeRef.current.readOnly = false;
                        }
                      }
                    }}
                    readOnly
                  />
                </div>
                <Input
                  disabled
                  label="Waktu Masuk"
                  value={detailTransaction?.time_checkin}
                />
                <Input
                  disabled
                  label="Waktu Keluar"
                  value={detailTransaction?.time_checkout}
                />
                <Input
                  disabled
                  label="Durasi Parkir"
                  value={detailTransaction?.duration}
                />
              </div>
              <div className="col-span-3 p-4 bg-aubergine-100 rounded-xl flex flex-col justify-between">
                <div className="">
                  <span className="block text-aubergine-50 mb-1">
                    Tarif Parkir (Rp)
                  </span>
                  <span className="block text-2xl text-primary">
                    {numberToIdr(detailTransaction?.total || 0)}
                  </span>
                </div>
                <div>
                  <span className="block text-aubergine-50 mb-1">
                    Jumlah Pembayaran (Rp)
                  </span>
                  <input
                    ref={cashPaymentRef}
                    disabled
                    className="px-3 py-2 rounded-lg bg-aubergine-300 text-2xl text-white w-full outline-none"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value;
                      if (!/^(\d+)?$/.test(value)) return;
                      setCashPay(Number(value));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (cashPay < (detailTransaction?.total || 0)) {
                          dangerToast({
                            title: "Pembayaran Kurang",
                            text: "Jumlah pembayaran kurang dari total bayar",
                          });
                        } else {
                          setChangeMoney(
                            cashPay - (detailTransaction?.total || 0)
                          );

                          setDisableBtnOpenGate(false);
                          if (openGateBtnRef.current) {
                            // console.log("berhasil");
                            openGateBtnRef.current.disabled = false;
                            openGateBtnRef.current?.focus();
                          }
                        }
                      }
                    }}
                    value={cashPay}
                  />
                </div>
                <div className="">
                  <span className="block text-aubergine-50 mb-1">
                    Total Kembalian (Rp)
                  </span>
                  <span className="block text-2xl text-primary">
                    {numberToIdr(changeMoney)}
                  </span>
                </div>
                <button
                  ref={openGateBtnRef}
                  onClick={() => openGate()}
                  disabled={disableBtnOpenGate}
                  className={twMerge(
                    "w-full text-2xl text-white duration-150 rounded-xl p-3 outline-none focus:ring-1 focus:ring-aubergine-50",
                    disableBtnOpenGate
                      ? "bg-info/40 cursor-not-allowed text-white/50"
                      : "bg-info hover:bg-info/50"
                  )}
                >
                  Cetak Struk
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-5">
            <div className="flex gap-5">
              <Badge.Indicator
                status={indicator.payment}
                icon={<CreditCard size={25} />}
              />
              <Badge.Indicator
                status={indicator.barrier}
                icon={<Cable size={25} />}
              />
              <Badge.Indicator
                status={indicator.cam}
                icon={<Cctv size={25} />}
              />
              <Badge.Indicator
                status={indicator.printer}
                icon={<Printer size={25} />}
              />
            </div>
            <div className="flex-grow">
              <RealtimeDatetime />
            </div>
          </div>
        </div>
        <div className="row-span-1 col-span-2 overflow-hidden">
          <CctvCam
            open={showCam}
            label="Cctv Cam In"
            src={`http://${config?.server_ip_address}/${detailTransaction?.cam_in}`}
          />
        </div>
        <div className="row-span-1 col-span-2 bg-aubergine-200 border border-aubergine-100 rounded-xl relative overflow-hidden flex justify-center items-center">
          <CctvCam
            open={showCam}
            label="Cctv Cam Out"
            src={`http://${config?.server_ip_address}/${detailTransaction?.cam_out}`}
          />
        </div>
      </main>
      <ChoosePaymentPopup
        open={showChoosePayment}
        detailTransaction={detailTransaction}
        cashAction={() => {
          if (cashPaymentRef.current) {
            cashPaymentRef.current.focus();
          }

          setEnableKeyListener(false);
          setShowChoosePayment(false);
        }}
        unikAction={(result: any) => {
          setEnableKeyListener(false);
          const unikPrintPayload: UnikPrintPayload = {
            ...printPayload,
            card_number: result.data.card_number,
            bank: result.data.bank,
            beginning_balance: result.data.beginning_balance,
            ending_balance: result.data.ending_balance,
            mid: result.data.mid,
            tid: result.data.tid,
            rate: result.data.amount,
          };

          saveTransaction("unik", {
            transaction_data: result.data.response_as_hex,
            transaction_status: result.status,
            discount: result.discount,
          });

          confirmAlert({
            text: "Apakah Anda Ingin Cetak Struk?",
            focusCancel: true,
            icon: "question",
            confirmButtonText: "Ya",
            cancelButtonText: "Tidak",
            allowOutsideClick: false,
            onOk: () => {
              printReceipt("unik", unikPrintPayload);
            },
            willClose() {
              uvicornInstance.post("open-gate");
              resetTransaction();
              setShowChoosePayment(false);

              // * hidden detail transaction and show intro video
              emit("show-detail-transaction", { show: false });
            },
          });
        }}
        unikFailedAction={(result) => {
          saveTransaction("unik", {
            transaction_data: result.data.response_as_hex,
            transaction_status: result.status,
          });
        }}
        qrisSuccessAction={() => {
          // console.log("dari qris ini untuk save", printPayloadRef.current);
          setEnableKeyListener(false);

          // * save transaction to database
          saveTransaction("qris"); //todo uncmment later

          confirmAlert({
            text: "Apakah Anda Ingin Cetak Struk?",
            focusCancel: true,
            icon: "question",
            confirmButtonText: "Ya",
            cancelButtonText: "Tidak",
            allowOutsideClick: false,
            onOk: () => {
              printReceipt("cash", printPayloadRef.current);
            },
            willClose() {
              uvicornInstance.post("open-gate");
              resetTransaction();
              setShowChoosePayment(false);

              // * hidden detail transaction and show intro video
              emit("show-detail-transaction", { show: false });
            },
          });
        }}
      />

      <ValidMemberPopup
        open={popup.validMember}
        setOpen={(open) => {
          setPopup({ ...popup, validMember: open });
        }}
        data={detailTransaction}
        onOk={() => {
          setPopup({ ...popup, validMember: false });
          openGate("cash", true); //todo: change later -> not save transaction
        }}
        onCancel={() => {
          transactionCodeRef.current?.focus();
          setEnableKeyListener(true);
          setPopup({ ...popup, validMember: false });
          setPayload({ ...payload, transaction_code: "" });
        }}
      />

      <CashierMemberPopup
        open={popup.cashierMember}
        setOpen={(open) => {
          setPopup({ ...popup, cashierMember: open });
        }}
        data={detailTransaction}
        onOk={() => {
          setPopup({ ...popup, cashierMember: false });
          readyToPay(detailTransaction?.total);
        }}
        onValidate={validateCashierMember}
        onCancel={() => {
          transactionCodeRef.current?.focus();
          setEnableKeyListener(true);
          setPopup({ ...popup, cashierMember: false });
          setPayload({ ...payload, transaction_code: "", cashier_code: "" });
        }}
      />

      <AlreadyPaidWithQRISPopup
        open={popup.alreadyPaidWithQris}
        setOpen={(open) => {
          setPopup({ ...popup, alreadyPaidWithQris: open });
        }}
        data={detailTransaction}
        onOk={() => {
          setPopup({ ...popup, alreadyPaidWithQris: false });

          openGate('qris')
        }}
        onValidate={validateCashierMember}
        onCancel={() => {
          // setPopup({ ...popup, alreadyPaidWithQris: false });
          // transactionCodeRef.current?.focus();
          // resetTransaction()
          if (policeNumberRef.current) {
            policeNumberRef.current.disabled = false;
          }

          if (transactionCodeRef.current) {
            transactionCodeRef.current.disabled = false;
          }

          transactionCodeRef.current?.focus();
          setEnableKeyListener(true);
          setPopup({ ...popup, alreadyPaidWithQris: false });
          setPayload({ ...payload, transaction_code: "", cashier_code: "" });
        }}
      />

      <InvalidMemberPopup
        open={popup.invalidMember}
        setOpen={(open) => {
          setPopup({ ...popup, invalidMember: open });
        }}
        data={detailTransaction}
        text={invalidMemberMessage}
        onOk={() => {
          setPopup({ ...popup, invalidMember: false });
          readyToPay(detailTransaction?.total);
        }}
        onCancel={() => {
          setPayload({ ...payload, transaction_code: "" });
          transactionCodeRef.current?.focus();
          setPopup({ ...popup, invalidMember: false });
        }}
      />

      <EmergencyPopup open={popup.emergency} onOk={emergencyHandler} />
      <MissingTicketPopup
        open={popup.missingTicket}
        onOk={missingTicketHandler}
      />
      <ManualTicketPopup open={popup.manualTicket} onOk={manualTicketHandler} />
    </>
  );
};

export default Main;
