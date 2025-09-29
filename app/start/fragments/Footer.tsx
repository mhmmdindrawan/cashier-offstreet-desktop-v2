import Badge from "../../components/Badge";

const Footer: React.FC = () => {
  return (
    <footer className="flex justify-between w-full">
      <Badge.BottomBar content="Copyright BCT 2025" />
      <Badge.BottomBar content={process.env.NEXT_PUBLIC_APP_VERSION || ''} />
      <div className="flex gap-4">
        <Badge.BottomBar content="Bahana Cipta Teknologi" />
        <Badge.BottomBar content="BSS Parking" />
      </div>
    </footer>
  );
};

export default Footer;
