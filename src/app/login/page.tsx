"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useNotificationStore } from "@/store/notificationStore";
import Link from "next/link";
import { Lock, Mail, Sparkles, Loader2, ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { addToast } = useNotificationStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginValues) => {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        addToast("Invalid email or password credentials.", "error");
      } else {
        addToast("Logged in successfully!", "success");
        // Ensure Next.js middleware gets the new session cookie by forcing a full browser reload/redirect
        setTimeout(() => {
          window.location.href = callbackUrl;
        }, 150);
      }
    } catch (e) {
      addToast("An error occurred during authentication.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (role: "customer" | "admin") => {
    if (role === "customer") {
      setValue("email", "customer@example.com");
      setValue("password", "customer123");
    } else {
      setValue("email", "admin@example.com");
      setValue("password", "admin123");
    }
    addToast(`Pre-filled ${role} login credentials.`, "info");
  };

  return (
    <div className="flex-1 bg-slate-50 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative select-none animate-fade-in">
      
      {/* Return Home Button */}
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
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Welcome to V-SHOP Store</h2>
          <p className="text-xs text-slate-400 mt-1">Authenticate to access your workspace & checkout.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <Link href="#" className="text-[10px] font-bold text-indigo-600 hover:underline">Forgot?</Link>
            </div>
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
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-x-0 h-px bg-slate-100" />
          <span className="relative bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest z-10">
            Demo Credentials
          </span>
        </div>

        {/* Demo Fast Login buttons */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <button
            onClick={() => fillCredentials("customer")}
            disabled={loading}
            className="border border-slate-200 hover:border-slate-300 rounded-xl py-2.5 px-3 flex flex-col items-center justify-center gap-1 hover:bg-slate-50 transition-colors cursor-pointer text-center"
          >
            <span className="font-bold text-slate-800">Customer Panel</span>
            <span className="text-[9px] text-slate-400">customer@example.com</span>
          </button>
          
          <button
            onClick={() => fillCredentials("admin")}
            disabled={loading}
            className="border border-slate-200 hover:border-slate-300 rounded-xl py-2.5 px-3 flex flex-col items-center justify-center gap-1 hover:bg-slate-50 transition-colors cursor-pointer text-center"
          >
            <span className="font-bold text-slate-800">Admin Control</span>
            <span className="text-[9px] text-slate-400">admin@example.com</span>
          </button>
        </div>

        {/* Signup redirection */}
        <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          Don't have an account?{" "}
          <Link href="/register" className="font-bold text-indigo-600 hover:underline">
            Register now
          </Link>
        </div>

      </div>

      {/* Decorative Orbs */}
      <div className="absolute left-[15%] bottom-[15%] h-56 w-56 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute right-[15%] top-[15%] h-56 w-56 bg-violet-500/5 blur-[80px] rounded-full pointer-events-none" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 bg-slate-50 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full bg-white border border-slate-200/50 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/50 flex flex-col items-center justify-center space-y-4 animate-fade-in">
            <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
            <p className="text-sm text-slate-500 font-medium animate-pulse">Loading authentication...</p>
          </div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
