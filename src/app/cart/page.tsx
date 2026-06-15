"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import { validateCouponAction } from "@/app/actions";
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, ArrowLeft, Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { items, updateQuantity, removeItem, coupon, applyCoupon, getTotals } = useCartStore();
  const { addToast } = useNotificationStore();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (coupon) {
      setCouponCode(coupon.code);
    }
  }, [coupon]);

  const totals = getTotals();

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    try {
      const res = await validateCouponAction(couponCode);
      if (res.error) {
        addToast(res.error, "error");
        applyCoupon(null);
      } else if (res.coupon) {
        applyCoupon(res.coupon as any);
        addToast(`Coupon "${res.coupon.code}" applied successfully!`, "success");
      }
    } catch (err) {
      addToast("Failed to validate coupon code.", "error");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    applyCoupon(null);
    setCouponCode("");
    addToast("Coupon removed.", "info");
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
      <div className="border-b border-slate-100 pb-5 mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          <ShoppingBag className="h-6 w-6 text-indigo-600" />
          <span>Shopping Cart</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Review your hardware configuration and desk upgrades.</p>
      </div>

      {items.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200/40 rounded-3xl p-16 text-center max-w-xl mx-auto text-slate-500">
          <ShoppingBag className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="font-bold text-slate-800">Your cart is empty</p>
          <p className="text-xs text-slate-400 mt-1">Configure your digital accessories setup by exploring products.</p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-1 bg-slate-950 text-white text-xs font-semibold px-5 py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Go to Shop</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Cart items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const discountedPrice = item.price * (1 - item.discountPercentage / 100);
              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-shadow"
                >
                  {/* Thumbnail */}
                  <div className="h-20 w-20 border border-slate-100 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <Link href={`/products/${item.slug}`} className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1">
                      {item.name}
                    </Link>
                    <div className="flex justify-center sm:justify-start items-baseline gap-2 mt-1">
                      <span className="text-xs font-black text-slate-700">
                        INR {discountedPrice.toLocaleString()}
                      </span>
                      {item.discountPercentage > 0 && (
                        <span className="text-[10px] text-slate-400 line-through">
                          INR {item.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity and Actions */}
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px] hidden sm:block">
                      <span className="text-xs font-black text-slate-900 font-mono">
                        INR {(discountedPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        removeItem(item.id);
                        addToast(`${item.name} removed from cart.`, "info");
                      }}
                      className="p-2 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Totals summary sidebar */}
          <div className="lg:col-span-1 space-y-6 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl">
            
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Order Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Items Subtotal</span>
                <span>INR {totals.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping method</span>
                <span className="text-slate-700 font-medium">Free Shipping</span>
              </div>
              
              {totals.discount > 0 && (
                <div className="flex justify-between text-rose-500 bg-rose-50/20 p-2 rounded-lg border border-rose-100/30">
                  <span className="flex items-center gap-1">
                    <Ticket className="h-3.5 w-3.5 fill-rose-100" />
                    Coupon Applied
                  </span>
                  <span>- INR {totals.discount.toLocaleString()}</span>
                </div>
              )}
              
              <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200/50 pt-3">
                <span>Net Amount</span>
                <span>INR {totals.total.toLocaleString()}</span>
              </div>
            </div>

            {/* Coupon Application Box */}
            <div className="pt-3 border-t border-slate-100">
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Promo Coupon Code</label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. SAVE20"
                      disabled={couponLoading || !!coupon}
                      className="w-full pl-8.5 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white"
                    />
                  </div>
                  {coupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="bg-rose-50 text-rose-600 text-xs font-semibold px-4 rounded-xl hover:bg-rose-100 transition-colors border border-rose-100"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={couponLoading || !couponCode.trim()}
                      className="bg-slate-900 text-white text-xs font-semibold px-4 rounded-xl hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </form>
              {!coupon && (
                <p className="text-[9px] text-slate-400 mt-2">Try entering <strong>SAVE20</strong> (20% off) or <strong>WELCOME10</strong> (10% off).</p>
              )}
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={() => router.push("/checkout")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 text-sm cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>

          </div>

        </div>
      )}
    </div>
  );
}
