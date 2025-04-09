import Badge from "./Badge";
import usePanelStore from "../stores/panelStore";
import { dangerToast } from "../libs/SweetAlert";
import useTransactionPayloadStore from "../stores/transactionPayloadStore";
import useVehicleVisitorStore from "../stores/vehicleVisitorStore";
import { PanelItem } from "../ts/interfaces/menu.interface";

const policeNumberLength = 4;

export const PanelMenu: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  ...props
}) => {
  const policeNumber = useTransactionPayloadStore(
    (a) => a.payload.police_number
  );
  const { vehitors } = useVehicleVisitorStore((state) => state);

  const { visitor, vehicle, setVehicle, setVisitor } = usePanelStore(
    (state) => state
  );
  const vehicleAction = (vehicle: number) => {
    setVehicle(vehicle);
    if (visitor === 7 || visitor === 8) setVisitor(0);
  };

  const visitorAction: Record<PanelItem["id"], () => void> = {
    7: () => {
      setVehicle(0);
      setVisitor(7);
    },
    // 8: () => {
    //   setVehicle(0);
    //   setVisitor(8);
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
      } else {
        visitor === 9 ? setVisitor(0) : setVisitor(9);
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
      } else {
        visitor === 10 ? setVisitor(0) : setVisitor(10);
      }
    },
  };

  return (
    <div {...props}>
      {vehitors.map((item, index) => (
        <Badge.Panel
          key={index}
          onClick={() => {
            console.log("item clicked", item);
            if (item.isActive) {
              item.type === "vehicle"
                ? vehicleAction(item.id)
                : visitorAction[item.id]();
            }
          }}
          active={
            item.type === "vehicle" ? vehicle === item.id : visitor === item.id
          }
          disabled={!item.isActive}
          label={item.label}
          text={item.name}
        />
      ))}
    </div>
  );
};
