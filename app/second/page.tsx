"use client";

import IntroVideo from "./components/IntroVideo";
import { useLocalStorageState } from "ahooks";
import Header from "./fragments/Header";
import Main from "./fragments/Main";
import { useEffect, useState } from "react";
import { DetailTransaction } from "../ts/interfaces/detailTransaction";
import { listen } from "@tauri-apps/api/event";

export default function SecondDisplay() {
  const [detailTransaction, setDetailTransaction] =
    useState<DetailTransaction>();

  const [showTransaction, setShowTransaction] = useState<boolean>(false);

  const listenShowDetailTransaction = async () => {
    await listen(
      "show-detail-transaction",
      ({
        payload,
      }: {
        payload: {
          show: boolean
          detailTransaction: DetailTransaction;
        };
      }) => {
        console.log("emit dari detail transaction", payload.detailTransaction);
        setDetailTransaction(payload.detailTransaction);
        setShowTransaction(payload.show);
      }
    );
  };

  useEffect(() => {
    listenShowDetailTransaction();
  }, []);

  if (showTransaction) {
    return (
      <>
        <div className="w-full h-full flex flex-col justify-between gap-5">
          <Header />
          <Main data={detailTransaction!} />
        </div>
        ;
      </>
    );
  }

  return (
    <>
      <div className="w-full h-full flex flex-col justify-between gap-5">
        <Header />
        <div className="flex-grow bg-white rounded-3xl overflow-hidden">
          <IntroVideo />
        </div>
      </div>
    </>
  );
}
