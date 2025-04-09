import Button from "@/app/components/Button";
import Card from "@/app/components/Card";
import InputWithSubComponents from "@/app/components/Input";
import usePanelStore from "@/app/stores/panelStore";
import { createRef, useEffect, useState } from "react";

interface Props {
  open: boolean;
  onOk?: (value: string) => void;
}


/**
 * @external https://github.com/rezaafaisal
 * @description
 * Popup untuk transaksi emergency (F7)
 * @param open: boolean
 * @param onOk: (value: string) => void
 * @returns 
 */
const EmergencyPopup: React.FC<Props> = ({ open, onOk }) => {
  const inputRef = createRef<HTMLTextAreaElement>();
  const [information, setInformation] = useState<string>("");
  const { setVisitor } = usePanelStore((state) => state);
  
  
  useEffect(() => {
    open && inputRef.current?.focus();
  }, [open]);

  if (!open) return <></>;
  return (
    <div className="absolute top-0 bottom-0 left-0 right-0 z-10 bg-aubergine-100/30 backdrop-blur-[1px] flex justify-center items-center">
      <Card title="Transaksi Emergency" className="space-y-5">
        <InputWithSubComponents.Textarea
          ref={inputRef}
          rows={5}
          label="Keterangan"
          labelClassName="text-start"
          onChange={e => setInformation(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-5">
          <Button
            onClick={() => {
              setVisitor(0);
              //  setDisplay("choose-payment")
            }}
          >
            Batalkan
          </Button>
          <Button variant="primary" onClick={()=>{
            onOk && onOk(information);
          }}>Buka Palang</Button>
        </div>
      </Card>
    </div>
  );
};

export default EmergencyPopup;
