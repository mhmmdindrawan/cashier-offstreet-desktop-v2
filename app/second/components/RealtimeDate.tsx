import { useEffect, useState } from "react"


export const formatDateTime = (date: Date): string => {
   const day = String(date.getDate()).padStart(2, '0');
   const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
   const year = date.getFullYear();
   const hours = String(date.getHours()).padStart(2, '0');
   const minutes = String(date.getMinutes()).padStart(2, '0');

   return `${day}-${month}-${year} ${hours}:${minutes}`;
};

const RealtimeDate = ({className}: {
   className?: string
}) => {
   const [datetime, setDatetime] = useState(new Date())
   useEffect(()=>{
      const intervalId = setInterval(() => {
         setDatetime(new Date());
     }, 1000);

     // Cleanup interval on component unmount
     return () => clearInterval(intervalId);
   }, [])

   return(
      <div className={`px-5 text-center text-xl ${className}`}>
         <span>{formatDateTime(datetime)}</span>
      </div>
   )
}

export default RealtimeDate