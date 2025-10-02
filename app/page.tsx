"use client";

import logo from "@/public/ui/logo.svg";
import logoType from "@/public/ui/logo_type.svg";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { ChangeEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Credential } from "./ts/interfaces/credential.interface";
import useApi from "./hooks/useApi";
import { TransactionPayload } from "./ts/interfaces/transactionPayload.interface";
import { dangerAlert, succesAlert } from "./libs/SweetAlert";
import { AuthPopup } from "./components/AuthPopup";
import ConfigPopup from "./components/ConfigPopup";
import ActivationPopup from "./components/ActivationPopup";
import { twMerge } from "tailwind-merge";
import CryptoJS from "crypto-js";
import * as Yup from "yup";
import useTauri from "./hooks/useTauri";
import { ConfigProps } from "./ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

interface ShowModal {
  auth: boolean;
  config: boolean;
  activation: boolean;
}

const schema = Yup.object().shape({
  username: Yup.string().required("Username tidak boleh kosong"),
  password: Yup.string().required("Password tidak boleh kosong"),
  shift: Yup.string().required("Shift tidak boleh kosong"),
});

export default function Login() {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [activated, setActivated] = useState<boolean>(true);
  const [appId, setAppId] = useState<string>("XXXX-XXXX-XXXX-XXXX");
  const [credential, setCredential] = useState<Credential>();
  const [shift, setShift] = useState<TransactionPayload["shift_id"]>("");
  const { apiInstance } = useApi();
  const { listenClose, dialogCloseApp } = useTauri();
  const [config, setConfig] = useLocalStorageState("config", {
    defaultValue: {},
    listenStorageChange: true,
  });

  const [profile, setProfile] = useLocalStorageState("profile", {});

  const router = useRouter();
  const [showModal, setShowModal] = useState<ShowModal>({
    auth: false,
    config: false,
    activation: false,
  });

  const getProfile = () => {
    apiInstance
      .get("master/location/1")
      .then(({ data }) => {
        setProfile({
          name: data.name,
          photo: data.image,
        });
      })
      .catch(({ response }) => {
        console.error("error get location", response);
      });
  };

  const inputHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredential({
      ...credential,
      [name]: value,
    });
  };

  const submitHandler = () => {
    if (shift === "") {
      dangerAlert({
        title: "Gagal",
        text: "Shift harus diisi",
        toast: true,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        position: "top",
      });
    } else {
      schema
        .validate({ ...credential, shift })
        .then(() => {
          console.log("berhasil");
          apiInstance
            .post("kasir/loginkasir", credential)
            .then(({ data }) => {
              console.log("berhasil", data);

              if (data.status !== "success") {
                dangerAlert({
                  title: "Gagal",
                  text: data.status,
                  toast: true,
                  showConfirmButton: false,
                  timer: 2000,
                  timerProgressBar: true,
                  position: "top",
                });
              } else {
                setConfig({
                  ...config,
                  admin_id: data.data.user_id,
                  location_name: data.data.lokasi,
                  staff: data.data.username,
                  shift_id: shift,
                });

                succesAlert({
                  title: "Berhasil",
                  text: "Login Berhasil",
                  toast: true,
                  showConfirmButton: false,
                  timer: 2000,
                  timerProgressBar: true,
                  position: "top",
                  willClose: () => {
                    router.push("/start");
                  },
                });

                //* get profile data
                getProfile();
              }
            })
            .catch((err) => {
              console.log(err);
              dangerAlert({
                title: "Gagal",
                text: err.message,
                toast: true,
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true,
                position: "top",
              });
            });
        })
        .catch((err) => {
          console.log(err);
          dangerAlert({
            title: "Gagal",
            text: err.message,
            toast: true,
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true,
            position: "top",
          });
        });
    }
  };

  const checkActivation = () => {
    if (typeof window !== "undefined") {
      const result = localStorage.getItem("activation-status") || "";
      if (!result) {
        setActivated(false);
      } else {
        const decrypted = CryptoJS.AES.decrypt(
          result,
          process.env.NEXT_PUBLIC_SECRET as string
        ).toString(CryptoJS.enc.Utf8);

        console.log("decrypted", result);

        if (decrypted === "activated") {
          apiInstance
            .post("activate/validateactivation", {
              app_id: appId,
            })
            .then(({ data: responseData }) => {
              const { status } = responseData;
              if (status === "success") {
                setActivated(true);
              } else if (status === "expired") {
                dangerAlert({
                  title: "Lisensi Aplikasi Kadaluwarsa",
                  text: "Silahkan hubungi pihak terkait untuk mengaktifkan aplikasi",
                });
                setActivated(false);
              } else {
                console.log("err", status);
              }
            })
            .catch((err) => {
              console.log(err);
              setActivated(false);
            });
        } else {
          setActivated(false);
        }
      }
    }
  };

  const generateAppId = () => {
    try {
      if (typeof window !== "undefined") {
        const result = localStorage.getItem("app-id") || "";

        if (!result) {
          throw new Error("No app-id found");
        }
        const decrypted = CryptoJS.AES.decrypt(
          result,
          process.env.NEXT_PUBLIC_SECRET as string
        ).toString(CryptoJS.enc.Utf8);

        console.log("result", decrypted);

        if (!decrypted) {
          dangerAlert({
            title: "Aplikasi ID Tidak Valid",
            text: "Silahkan hubungi pihak terkait untuk mengaktifkan aplikasi",
            allowEscapeKey() {
              return false;
            },
            allowOutsideClick() {
              return false;
            },
          });
        }

        setAppId(decrypted);
      }
    } catch (error) {
      console.log(error);
      const randomId = "xxxx-xxxx-xxxx-xxxx".replace(/x/g, function () {
        return Math.floor(Math.random() * 16)
          .toString(16)
          .toUpperCase();
      });
      const encrypted = CryptoJS.AES.encrypt(
        randomId,
        process.env.NEXT_PUBLIC_SECRET as string
      );
      localStorage.setItem("app-id", encrypted.toString());
      setAppId(randomId);
    }
  };

  // useKeyHandler();

  useEffect(() => {
    console.log(appId);
  }, [appId]);

  useEffect(() => {
    // checkActivation();
    generateAppId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // * listen close button alt+f4
  useEffect(() => {
    listenClose({
      onClose() {
        dialogCloseApp();
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listenClose]);

  return (
    <>
      <header className="flex justify-end absolute top-10 left-10 right-10 gap-5">
        {!activated && (
          <button
            onClick={() => setShowModal({ ...showModal, activation: true })}
            className="rounded-full px-4 py-2 bg-primary hover:bg-primary/50 text-sm text-dark-300 duration-150"
          >
            Aktifasi Aplikasi
          </button>
        )}
        <div className="px-4 py-2 bg-au bg-aubergine-500 border border-aubergine-100 rounded-full flex items-center gap-4">
          <button
            disabled={!activated}
            onClick={() => {
              setShowModal({
                ...showModal,
                auth: true,
              });
            }}
          >
            <Settings
              className={twMerge(
                activated ? "text-info hover:text-info/70" : "text-secondary"
              )}
            />
          </button>
          <button onClick={dialogCloseApp}>
            <LogOut className="text-danger hover:text-danger/70" />
          </button>
        </div>
      </header>
      <main className="flex gap-20">
        <div className="bg-white rounded-lg px-5 py-10 w-[367px] ring-8 ring-white/40">
          <span className="block text-lg font-semibold">Masuk Akun</span>

          {!activated && (
            <div className="text-danger text-xs">
              <span>Aplikasi belum di aktifasi,</span>
              <button
                onClick={() => setShowModal({ ...showModal, activation: true })}
                className="font-semibold ml-1.5"
              >
                Aktifasi disini
              </button>
            </div>
          )}
          <form onSubmit={submitHandler} className="mt-10">
            <label className="block mb-5">
              <span className="block text-xs">Username</span>
              <input
                disabled={!activated}
                type="text"
                name="username"
                onChange={inputHandler}
                className="p-3 text-sm border border-dark-100/40 focus:outline-none outline-none rounded-lg rounded-tl-none w-full focus:border-primary duration-150"
                placeholder="Masukkan username"
              />
            </label>
            <label className="block mb-7">
              <span className="block text-xs">Password</span>
              <div className="relative flex items-center">
                <input
                  disabled={!activated}
                  name="password"
                  onChange={inputHandler}
                  type={showPassword ? "text" : "password"}
                  className="p-3 text-sm border border-dark-100/40 focus:outline-none outline-none rounded-lg rounded-tl-none w-full focus:border-primary duration-150"
                  placeholder="Masukkan password"
                />
                <button
                  onClick={() => {
                    setShowPassword(!showPassword);
                  }}
                  type={"button"}
                  className="absolute right-4"
                >
                  {showPassword ? (
                    <EyeOff size={17} className="text-dark-200" />
                  ) : (
                    <Eye size={17} className="text-dark-200" />
                  )}
                </button>
              </div>
            </label>
            <div className="mb-7">
              <RadioGroup
                disabled={!activated}
                // defaultValue="1"
                name="shift"
                className="flex justify-between"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  const { value } = e.target;
                  setShift(value);
                }}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1" id="shift-one" />
                  <Label htmlFor="shift-one">Shift 1</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2" id="shift-two" />
                  <Label htmlFor="shift-two">Shift 2</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3" id="shift-three" />
                  <Label htmlFor="shift-three">Shift 3</Label>
                </div>
              </RadioGroup>
            </div>
            <Button
              disabled={!activated}
              type="button"
              onClick={submitHandler}
              className={twMerge(
                "w-full",
                activated
                  ? "bg-primary text-dark-300"
                  : "bg-primary/70 text-dark-100"
              )}
            >
              Masuk Akun
            </Button>
          </form>
        </div>
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex gap-4">
              <Image src={logo} alt="parkways logo" height={60} />
              <Image src={logoType} alt="parkways logo type" height={60} />
            </div>
            <h1 className="font-bold text-5xl text-white mt-7">
              Aplikasi Kasir Offstret
            </h1>
          </div>
          <div>
            <span className="text-primary block mb-3 font-semibold">
              Powered By
            </span>
            <span className="text-xl text-white">
              PT. Bahana Cipta Technology
            </span>
          </div>
        </div>
      </main>
      <footer className="text-white text-sm flex justify-between items-center absolute bottom-10 left-10 right-10">
        <div className="flex gap-10">
          <Link href={"/"} className="underline">
            Syarat & Ketentuan
          </Link>
          <Link href={"/"} className="underline">
            Kebijakan Privasi
          </Link>
        </div>
        <div className="flex gap-10 items-center">
          <div className="relative flex justify-center group py-2">
            <span className="absolute translate-y-1 text-xs duration-150 opacity-0 text-aubergine-50 group-hover:opacity-100 group-hover:-translate-y-5">
              Klik untuk menyalin teks
            </span>
            <span
              onClick={() => {
                if (typeof navigator !== undefined) {
                  navigator.clipboard.writeText(appId).then(() => {
                    succesAlert({
                      title: "Berhasil",
                      text: "ID Aplikasi telah disalin!",
                    });
                  });
                }
              }}
              className="cursor-pointer z-10"
            >
              ID Aplikasi : {appId || "XXXX-XXXX-XXXX-XXXX"}
            </span>
          </div>
          <Link href={"/"} className="underline">
            <span>{process.env.NEXT_PUBLIC_APPLICATION_VERSION}</span>
          </Link>
        </div>
      </footer>
      <AuthPopup
        open={showModal.auth}
        onCancel={() => setShowModal({ ...showModal, auth: false })}
        onOk={() =>
          setShowModal({
            ...showModal,
            config: true,
            auth: false,
          })
        }
      />
      <ConfigPopup
        open={showModal.config}
        onOk={(config: ConfigProps | undefined) =>
          console.log("data config", config)
        }
        onCancel={() => setShowModal({ ...showModal, config: false })}
      />
      <ActivationPopup
        appId={appId}
        onSuccess={(data) => {
          setActivated(true);
          apiInstance
            .post("activate/createactivation", {
              license_key: data.license_key,
              location_code: data.location_code,
              type: data.type,
              status: data.status,
              hashing_activation: data.hashing_activation,
              expired_at: data.expired_at,
            })
            .then((res) => {
              console.log(res);
            })
            .catch((err) => {
              console.log(err);
            });

          succesAlert({
            title: "Berhasil",
            text: "Akun anda telah aktif!",
          });

          setShowModal({ ...showModal, activation: false });
        }}
        open={showModal.activation}
        onOk={() => setShowModal({ ...showModal, activation: false })}
        onCancel={() => setShowModal({ ...showModal, activation: false })}
      />
    </>
  );
}
