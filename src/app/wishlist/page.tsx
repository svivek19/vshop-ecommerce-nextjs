"use client";

import { useState, useEffect } from "react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import { Heart, Trash2, ShoppingBag, ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const { addItem } = useCartStore();
  const { addToast } = useNotificationStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMoveToCart = (item: any) => {
    addItem(item);
    removeItem(item.id);
    addToast(`${item.name} moved to cart!`, "success");
  };

  const handleRemove = (id: string, name: string) => {
    removeItem(id);
    addToast(`${name} removed from wishlist.`, "info");
  };

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow animate-fade-in select-none">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-100 pb-5 mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center sm:justify-start gap-2">
            <Heart className="h-6 w-6 text-rose-500 fill-rose-500" />
            <span>Saved Wishlist</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 text-center sm:text-left">Your private collection of minimal tech favorites.</p>
        </div>
        
        {items.length > 0 && (
          <button
            onClick={() => {
              clearWishlist();
              addToast("Wishlist cleared.", "info");
            }}
            className="text-xs font-semibold text-rose-600 border border-rose-100 bg-rose-50/50 px-4 py-2 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200/40 rounded-3xl p-16 text-center max-w-xl mx-auto text-slate-500">
          <Heart className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="font-bold text-slate-800">Your wishlist is empty</p>
          <p className="text-xs text-slate-400 mt-1">Bookmark items from the shop catalog to save them here.</p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-1 bg-slate-950 text-white text-xs font-semibold px-5 py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
          >
            <span>Browse Collections</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            const discountedPrice = item.price * (1 - (item.discountPercentage || 0) / 100);
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm flex flex-col group relative"
              >
                
                {/* Image */}
                <Link href={`/products/${item.slug}`} className="block relative aspect-square overflow-hidden bg-slate-50 border-b border-slate-50">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  
                  {/* Remove Floating Button */}
                  <button
                    onClick={() => handleRemove(item.id, item.name)}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-white/80 hover:bg-white border border-slate-100 shadow-md text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </Link>

                {/* Details */}
                <div className="p-4 flex flex-col flex-1">
                  <Link href={`/products/${item.slug}`}>
                    <h3 className="text-sm font-bold text-slate-800 truncate hover:text-indigo-600 transition-colors">
                      {item.name}
                    </h3>
                  </Link>

                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-sm font-black text-slate-900">
                      INR {discountedPrice.toLocaleString()}
                    </span>
                    {item.discountPercentage > 0 && (
                      <span className="text-xs text-slate-400 line-through">
                        INR {item.price.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-50 flex flex-col gap-2">
                    <button
                      onClick={() => handleMoveToCart(item)}
                      disabled={item.stock === 0}
                      className="w-full bg-slate-900 text-white text-xs font-semibold py-2.5 rounded-xl hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Move to Cart</span>
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
