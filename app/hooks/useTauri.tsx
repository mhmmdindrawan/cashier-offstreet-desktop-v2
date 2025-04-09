import axios from "axios";
import { confirmAlert } from "../libs/SweetAlert";
import useUvicorn from "./useUvicorn";

const useTauri = () => {
  const { uvicornInstance } = useUvicorn();

  const closeApp = async () => {
    const { appWindow } = await import("@tauri-apps/api/window");
    appWindow.close();
  };

  const listenClose = async ({ onClose }: { onClose: () => void }) => {
    const { appWindow } = await import("@tauri-apps/api/window");

    appWindow.listen("tauri://close-requested", async function (event: any) {
      onClose();
    });
  };

  const exitApp = async () => {
    const { exit } = await import("@tauri-apps/api/process");
    await exit(1);
  };

  const messageDialog = async ({
    title,
    text,
    type,
  }: {
    title: string;
    text: string;
    type: "info" | "warning" | "error";
  }) => {
    const { dialog } = await import("@tauri-apps/api");
    await dialog.message(text, { title, type });
  };

  // const confirmDialog = async ({
  //   title,
  //   text,
  //   type,
  //   onOk,
  //   onCancel,
  // }: {
  //   title: string;
  //   text: string;
  //   type: "info" | "warning" | "error";
  //   onOk?: () => void;
  //   onCancel?: () => void;
  // }) => {
  //   const { dialog } = await import("@tauri-apps/api");
  //   const confirmed = await dialog.confirm(text, { title, type });
  //   if (confirmed && onOk) {
  //     onOk();
  //   }

  //   if (!confirmed && onCancel) {
  //     onCancel();
  //   }
  // };

  // * close app confirm dialog
  const dialogCloseApp = () => {
    confirmAlert({
      title: "Yakin Keluar?",
      text: "Anda akan keluar dari aplikasi",
      focusDeny: true,
      onOk() {
        // closeApp();
        exitApp()

        // * kill python service
        uvicornInstance.get("kill");
      },
      onCancel() {
        console.log("batal");
      },
    });
  };

  return { closeApp, listenClose, messageDialog, dialogCloseApp, exitApp };
};

export default useTauri;
