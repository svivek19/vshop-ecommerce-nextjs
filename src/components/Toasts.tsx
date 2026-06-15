"use client";

import { useNotificationStore } from "@/store/notificationStore";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export default function Toasts() {
  const { toasts, removeToast } = useNotificationStore();

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          let bgColor = "bg-white text-slate-800 border-slate-100 shadow-xl shadow-slate-100/50";
          let Icon = Info;
          let iconColor = "text-indigo-600";

          if (t.type === "success") {
            bgColor = "bg-white text-slate-900 border-emerald-50 shadow-xl shadow-emerald-50/30";
            Icon = CheckCircle;
            iconColor = "text-emerald-500";
          } else if (t.type === "error") {
            bgColor = "bg-white text-slate-900 border-rose-50 shadow-xl shadow-rose-50/30";
            Icon = AlertCircle;
            iconColor = "text-rose-500";
          }

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
              className={`pointer-events-auto border flex items-start gap-3 p-4 rounded-xl ${bgColor}`}
            >
              <div className="mt-0.5">
                <Icon className={`h-5 w-5 ${iconColor}`} />
              </div>
              <div className="flex-1 text-sm font-medium leading-5">{t.message}</div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded-lg hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
