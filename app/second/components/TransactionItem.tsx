const TransactionItem: React.FC<{
   title: string;
   value?: string;
 }> = ({ title, value }) => (
   <div>
     <span className="block mb-2 text-xl">{title}</span>
     <span className="block text-4xl font-semibold">{value || "-"}</span>
   </div>
 );

 export default TransactionItem