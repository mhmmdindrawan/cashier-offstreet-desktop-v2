import { useEffect } from "react";
import usePanelStore from "../stores/panelStore";
import { dangerToast } from "../libs/SweetAlert";
import useTransactionPayloadStore from "../stores/transactionPayloadStore";
import useKeyListenerStore from "../stores/keyListenerStore";
import useVehicleStore from "../stores/vehicleVisitorStore";
import { PanelItem } from "../ts/interfaces/menu.interface";

const policeNumberLength = 4;


/**
 * @description
 * Menangani key event dari keyboard berfungsi untuk memilih jenis kendaraan dengan menggunakan tombol keyboard.
 * 
 */
const useKeyHandler = () => {
  const policeNumber = useTransactionPayloadStore(
    (a) => a.payload.police_number
  );

  const { visitor, vehicle, setVisitor, setVehicle } = usePanelStore(
    (state) => state
  );
  const { vehitors } = useVehicleStore((state) => state);

  const { enableKeyListener } = useKeyListenerStore((state) => state);

  useEffect(() => {
    const handleVehicleSelection = (vehicleType: number) => {
      setVehicle(vehicleType);
      if (visitor === 7 || visitor === 8) setVisitor(0);
    };

    const toggleVisitorState = (visitorType: number) => {
      visitor === visitorType ? setVisitor(0) : setVisitor(visitorType);
    };

    const handleVisitorSelection: Record<PanelItem["id"], () => void> = {
      7: () => {
        setVehicle(0);
        toggleVisitorState(7);
      },
      // 8: () => {
      //   setVehicle(0);
      //   toggleVisitorState(8);
      // },
      9: () => {
        if (vehicle === 0) {
          dangerToast({
            title: "Pilih Kendaraan",
            text: "Harap pilih kendaraan terlebih dahulu",
          });
        } else if (policeNumber.length < policeNumberLength) {
          dangerToast({
            title: "Nomor Plat Tidak Boleh Kosong",
            text: "Harap isi nomot plat kendaraan terlebih dahulu",
          });
        } else if (!/^[A-Za-z]{1,2}\d{1,4}[A-Za-z]{1,3}$/.test(policeNumber)) {
          dangerToast({
            title: "Nomor Plat Tidak Valid",
            text: "Format plat kendaraan tidak sesuai",
          });
        } else {
          toggleVisitorState(9);
        }
      },
      10: () => {
        if (vehicle === 0) {
          dangerToast({
            title: "Pilih Kendaraan",
            text: "Harap pilih kendaraan terlebih dahulu",
          });
        } else if (policeNumber.length < policeNumberLength) {
          dangerToast({
            title: "Nomor Plat Tidak Boleh Kosong",
            text: "Harap isi nomot plat kendaraan terlebih dahulu",
          });
        } else if (!/^[A-Za-z]{1,2}\d{1,4}[A-Za-z]{1,3}$/.test(policeNumber)) {
          dangerToast({
            title: "Nomor Plat Tidak Valid",
            text: "Format plat kendaraan tidak sesuai",
          });
        } else {
          toggleVisitorState(10);
        }
      },
    };

    const keyboardHandler = (key: number) => {
      vehitors.forEach((item) => {
        if (key === item.id && item.isActive) {
          item.type === "vehicle"
            ? handleVehicleSelection(item.id)
            : handleVisitorSelection[item.id]();
        }
      });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event) {
        if (
          event.key?.startsWith("F") &&
          !isNaN(Number(event.key.slice(1))) &&
          Number(event.key.slice(1)) !== 0
        ) {
          event.preventDefault(); // Prevent default behavior for function keys
          if (enableKeyListener) {
            keyboardHandler(Number(event.key.slice(1)));
            console.log("enable");
          } else {
            console.log("disable");
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    visitor,
    setVisitor,
    setVehicle,
    enableKeyListener,
    vehicle,
    policeNumber,
    vehitors,
  ]);
};

export default useKeyHandler;
