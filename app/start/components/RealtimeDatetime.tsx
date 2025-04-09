"use client";

import { useEffect, useState } from "react";

const RealtimeDatetime: React.FC = () => {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(new Date());
    }, 1000); // Update setiap detik

    return () => clearInterval(interval); // Bersihkan interval ketika komponen di-unmount
  }, []);

  const formatDate = (date: Date) => {
    const days = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${dayName}, ${day} ${month} ${year} - ${hours}:${minutes}:${seconds}`;
  };

  if (!dateTime) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 justify-center h-full bg-aubergine-200 border border-aubergine-100 rounded-xl text-aubergine-50">
      <div className="w-8/12">
        <p suppressHydrationWarning>{formatDate(dateTime)}</p>
      </div>
    </div>
  );
};

export default RealtimeDatetime;
