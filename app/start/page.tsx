"use client";

import Header from "./fragments/Header";
import Footer from "./fragments/Footer";
import Main from "./fragments/Main";
import { useEffect, useState } from "react";
import { AuthPopup } from "../components/AuthPopup";
import ConfigPopup from "../components/ConfigPopup";
import useUvicorn from "../hooks/useUvicorn";
import { useIndicatorStore } from "../stores/indicatorStore";
import { succesAlert } from "../libs/SweetAlert";
import ReprintPopup from "./components/ReprintPopup";
import useKeyListenerStore from "../stores/keyListenerStore";
import useTauri from "../hooks/useTauri";
import { useRefStore } from "../stores/RefStore";
import { ConfigProps } from "../ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

interface ShowModal {
  auth: boolean;
  config: boolean;
  reprint: boolean;
}

const StartPage = () => {
  const { uvicornInstance } = useUvicorn();
  const [config, setConfig] = useLocalStorageState<ConfigProps>("config", {
    defaultValue: {},
  });
  const { dialogCloseApp } = useTauri();
  const { updateIndicator } = useIndicatorStore((state) => state);
  const { setEnableKeyListener } = useKeyListenerStore((state) => state);
  const { refs } = useRefStore((state) => state);
  const [showModal, setShowModal] = useState<ShowModal>({
    auth: false,
    config: false,
    reprint: false,
  });

  const setFocusPoliceNumber = () => {
    if (refs.policeNumber?.current) {
      refs.policeNumber.current.focus();
    }
  };

  const refresh = async (setLoading: (loading: boolean) => void) => {
    setLoading(true);
    uvicornInstance
      .post("/initialization", config)
      .then(({ data }) => {
        const inicatorStatus = data.data.status;
        console.log("status", inicatorStatus);

        updateIndicator(inicatorStatus);

        // setLocalValue(inicatorStatus);

        succesAlert({
          icon: "success",
          title: "Berhasil",
          text: "Aplikasi berhasil terintegrasi!",
          position: "top",
          showConfirmButton: false,
          toast: true,
          timer: 2000,
          timerProgressBar: true,
        });
      })
      .catch(({ response }) => {
        console.log(response);
      })
      .finally(() => {
        setLoading(false);
        setFocusPoliceNumber();
      });
  };

  useEffect(() => {
    uvicornInstance
      .post("/initialization", config)
      .then(({ data }) => {
        const inicatorStatus = data.data.status;
        console.log("status", inicatorStatus);

        updateIndicator(inicatorStatus);
      })
      .catch(({ response }) => {
        console.log(response);
      });
  }, []);

  useEffect(() => {
    setEnableKeyListener(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="bg-transparent w-full h-full flex gap-5 flex-col justify-between items-center">
        <Header
          onRefreshClick={refresh}
          onSettingsClick={() => setShowModal({ ...showModal, auth: true })}
          onLogoutClick={dialogCloseApp}
          onReprintClick={() => setShowModal({ ...showModal, reprint: true })}
        />
        <Main />
        <Footer />
      </div>
      <AuthPopup
        open={showModal.auth}
        onCancel={() => {
          setShowModal({ ...showModal, auth: false });
          setFocusPoliceNumber();
        }}
        onOk={() =>
          setShowModal({
            ...showModal,
            config: true,
            auth: false,
          })
        }
      />
      ;
      <ConfigPopup
        open={showModal.config}
        onOk={(config) => console.log("data config", config)}
        onCancel={() => {
          setShowModal({ ...showModal, config: false });
          setFocusPoliceNumber();
        }}
      />
      <ReprintPopup
        open={showModal.reprint}
        onCancel={() => setShowModal({ ...showModal, reprint: false })}
      />
    </>
  );
};

export default StartPage;
