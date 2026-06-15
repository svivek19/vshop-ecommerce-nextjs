import { Sparkles } from "lucide-react";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in w-full select-none">
      {/* Top Shimmer Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-indigo-600 shimmer-green animate-shimmer z-[9999]" />

      {/* Floating Center Brand Spinner */}
      <div className="fixed inset-0 bg-white/60 backdrop-blur-xs flex flex-col items-center justify-center z-[100] gap-4 pointer-events-none">
        <div className="relative flex items-center justify-center">
          {/* Animated Spinner Ring */}
          <div className="h-16 w-16 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          {/* Center V Symbol */}
          <div className="absolute h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-[12px] font-black font-mono shadow-md shadow-indigo-600/20">
            V
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-black text-slate-800 tracking-wider">V-SHOP</p>
          <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-indigo-500 animate-pulse" />
            Loading catalog
          </p>
        </div>
      </div>

      {/* Banner Skeleton */}
      <div className="mb-10 text-center sm:text-left">
        <div className="h-8 w-48 rounded-xl shimmer animate-shimmer" />
        <div className="h-3.5 w-72 rounded-lg shimmer animate-shimmer mt-3" />
      </div>

      {/* Content Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side Filters Sidebar Skeleton */}
        <div className="lg:col-span-1 space-y-6 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl h-max">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="h-4 w-20 rounded shimmer animate-shimmer" />
            <div className="h-3.5 w-10 rounded shimmer animate-shimmer" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-28 rounded shimmer animate-shimmer" />
            <div className="h-9 w-full rounded-xl shimmer animate-shimmer" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-20 rounded shimmer animate-shimmer" />
            <div className="flex flex-col gap-2">
              <div className="h-8 w-full rounded-lg shimmer animate-shimmer" />
              <div className="h-8 w-full rounded-lg shimmer animate-shimmer" />
              <div className="h-8 w-full rounded-lg shimmer animate-shimmer" />
              <div className="h-8 w-full rounded-lg shimmer animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Right Side Catalog Cards Skeleton Grid */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-100 rounded-3xl p-3 space-y-4 shadow-sm"
              >
                {/* Image Area Skeleton */}
                <div className="h-48 rounded-2xl shimmer animate-shimmer w-full relative" />
                
                {/* Details Skeletons */}
                <div className="space-y-2.5 px-1 py-2">
                  <div className="flex justify-between items-center">
                    <div className="h-3.5 w-1/3 rounded-lg shimmer animate-shimmer" />
                    <div className="h-3.5 w-8 rounded-lg shimmer animate-shimmer" />
                  </div>
                  <div className="h-4 w-3/4 rounded-lg shimmer animate-shimmer" />
                  <div className="h-3.5 w-full rounded-lg shimmer animate-shimmer" />
                  <div className="h-3.5 w-2/3 rounded-lg shimmer animate-shimmer" />
                  <div className="flex justify-between items-center pt-2">
                    <div className="h-4 w-1/4 rounded-lg shimmer animate-shimmer" />
                    <div className="h-8 w-20 rounded-xl shimmer animate-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
