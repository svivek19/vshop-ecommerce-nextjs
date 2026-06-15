"use client";

import { useState, useEffect } from "react";

export default function FlashSaleTimer() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0); // Next midnight
      
      const diff = midnight.getTime() - now.getTime();
      
      if (diff <= 0) {
        return { hours: 0, minutes: 0, seconds: 0 };
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      
      return { hours, minutes, seconds };
    };

    setTimeLeft(calculateTimeLeft());
    
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="flex gap-2.5 sm:gap-4 select-none font-mono">
      <div className="flex flex-col items-center">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-xl h-11 w-11 sm:h-14 sm:w-14 flex items-center justify-center text-base sm:text-xl font-bold shadow-md shadow-indigo-600/5">
          {formatNumber(timeLeft.hours)}
        </div>
        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">Hrs</span>
      </div>
      <div className="text-slate-300 text-xl sm:text-2xl font-bold self-center -mt-4">:</div>
      <div className="flex flex-col items-center">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-xl h-11 w-11 sm:h-14 sm:w-14 flex items-center justify-center text-base sm:text-xl font-bold shadow-md shadow-indigo-600/5">
          {formatNumber(timeLeft.minutes)}
        </div>
        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">Min</span>
      </div>
      <div className="text-slate-300 text-xl sm:text-2xl font-bold self-center -mt-4">:</div>
      <div className="flex flex-col items-center">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-xl h-11 w-11 sm:h-14 sm:w-14 flex items-center justify-center text-base sm:text-xl font-bold shadow-md shadow-indigo-600/5">
          {formatNumber(timeLeft.seconds)}
        </div>
        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1.5 font-sans">Sec</span>
      </div>
    </div>
  );
}
