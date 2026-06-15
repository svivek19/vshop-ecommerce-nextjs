"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { registerUser } from "@/app/actions";
import { useNotificationStore } from "@/store/notificationStore";
import Link from "next/link";
import { Lock, Mail, User, Loader2, ArrowLeft } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { addToast } = useNotificationStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setLoading(true);
    try {
      const res = await registerUser(data);
      if (res.error) {
        addToast(res.error, "error");
      } else {
        addToast("Account created successfully! Please log in.", "success");
        router.push("/login");
      }
    } catch (e) {
      addToast("Failed to create account. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative select-none animate-fade-in">
      
      {/* Return Home */}
      <Link
        href="/"
        className="absolute top-6 left-6 text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 bg-white border border-slate-200/50 rounded-lg px-3 py-1.5 hover:shadow-sm transition-all"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Return Home</span>
      </Link>

      <div className="max-w-md w-full bg-white border border-slate-200/50 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/50 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <span className="h-9 w-9 rounded-xl bg-indigo-600 inline-flex items-center justify-center text-white text-[12px] font-black font-mono shadow-md shadow-indigo-600/10 mb-3">
            V
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create your Account</h2>
          <p className="text-xs text-slate-400 mt-1">Get started with V-SHOP minimal tech workspace.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                {...register("name")}
                placeholder="Jane Doe"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/20 text-slate-900"
                disabled={loading}
              />
            </div>
            {errors.name && (
              <p className="text-[10px] text-rose-500 font-semibold">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/20 text-slate-900"
                disabled={loading}
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-rose-500 font-semibold">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                {...register("password")}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/20 text-slate-900"
                disabled={loading}
              />
            </div>
            {errors.password && (
              <p className="text-[10px] text-rose-500 font-semibold">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-950 text-white rounded-xl py-3 text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 transition-colors flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        {/* Login redirect */}
        <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-indigo-600 hover:underline">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}
