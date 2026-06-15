"use client";

import { useState } from "react";
import { useCompareStore } from "@/store/compareStore";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import { X, ArrowUpDown, Check, AlertCircle, ShoppingBag, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function ProductCompareShelf() {
  const { items, removeItem, clearCompare } = useCompareStore();
  const { addItem } = useCartStore();
  const { addToast } = useNotificationStore();
  const [isOpen, setIsOpen] = useState(false);

  if (items.length === 0) return null;

  const handleAddToCart = (product: any) => {
    addItem(product);
    addToast(`${product.name} added to cart!`, "success");
  };

  return (
    <>
      {/* Floating Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 shadow-2xl z-40 p-4 select-none animate-slide-up pointer-events-auto">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <ArrowUpDown className="h-4 w-4 text-indigo-600" />
            <span className="font-semibold text-slate-800">Compare products</span>
            <span className="hidden sm:inline">({items.length} of 3 selected)</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Items display */}
            <div className="flex items-center gap-2">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="h-10 w-10 border border-slate-100 bg-slate-50 rounded-lg overflow-hidden relative group"
                >
                  <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
                  <button
                    onClick={() => removeItem(it.id)}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={clearCompare}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 px-3 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => setIsOpen(true)}
                className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                Compare Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="fixed inset-x-4 bottom-[5%] top-[10%] max-w-5xl mx-auto bg-white border border-slate-200/50 rounded-2xl shadow-2xl z-[101] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <ArrowUpDown className="h-4.5 w-4.5 text-indigo-600" />
                  Product Specifications Matrix
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Matrix Table */}
              <div className="flex-1 overflow-auto p-6">
                <table className="w-full text-left border-collapse table-fixed min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="w-1/4 pb-4 font-medium text-slate-400 text-xs uppercase tracking-wider">Specs</th>
                      {items.map((it) => (
                        <th key={it.id} className="pb-4 px-4 font-semibold text-slate-900 text-sm">
                          <div className="h-24 w-24 border border-slate-100 rounded-xl overflow-hidden mb-3">
                            <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
                          </div>
                          <div className="truncate font-bold">{it.name}</div>
                        </th>
                      ))}
                      {/* Blank placeholders if less than 3 */}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <th key={`empty-th-${idx}`} className="pb-4 px-4 text-xs font-normal text-slate-300 italic">
                          Slot empty. Add product to compare.
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                    {/* Price Row */}
                    <tr>
                      <td className="py-4 font-semibold text-slate-800">Final Price</td>
                      {items.map((it) => (
                        <td key={`price-${it.id}`} className="py-4 px-4">
                          <span className="font-bold text-indigo-600 text-base">
                            INR {(it.price * (1 - it.discountPercentage / 100)).toLocaleString()}
                          </span>
                          {it.discountPercentage > 0 && (
                            <span className="text-xs text-slate-400 line-through block mt-0.5">
                              INR {it.price.toLocaleString()}
                            </span>
                          )}
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-pr-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>
                    
                    {/* Star Rating Row */}
                    <tr>
                      <td className="py-4 font-semibold text-slate-800">Rating score</td>
                      {items.map((it) => (
                        <td key={`rating-${it.id}`} className="py-4 px-4">
                          <span className="font-bold text-slate-900">{it.rating} / 5.0</span>
                          <span className="text-amber-500 ml-1.5 font-bold">★</span>
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-rat-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>

                    {/* Stock Row */}
                    <tr>
                      <td className="py-4 font-semibold text-slate-800">Availability</td>
                      {items.map((it) => (
                        <td key={`stock-${it.id}`} className="py-4 px-4">
                          {it.stock > 0 ? (
                            <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold bg-emerald-50/50 px-2 py-1 rounded-md border border-emerald-100/50 w-max">
                              <Check className="h-3 w-3" />
                              <span>{it.stock} In Stock</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-rose-600 text-xs font-semibold bg-rose-50/50 px-2 py-1 rounded-md border border-rose-100/50 w-max">
                              <AlertCircle className="h-3 w-3" />
                              <span>Out of Stock</span>
                            </span>
                          )}
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-st-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>

                    {/* Tags / Features Row */}
                    <tr>
                      <td className="py-4 font-semibold text-slate-800">Core Tags</td>
                      {items.map((it) => (
                        <td key={`tags-${it.id}`} className="py-4 px-4">
                          <div className="flex flex-wrap gap-1">
                            {it.tags.map(t => (
                              <span key={t} className="bg-slate-100 text-[10px] px-2 py-0.5 rounded text-slate-600 capitalize">
                                {t}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-t-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>

                    {/* Description Row */}
                    <tr className="align-top">
                      <td className="py-4 font-semibold text-slate-800">Details Summary</td>
                      {items.map((it) => (
                        <td key={`desc-${it.id}`} className="py-4 px-4 text-xs leading-5 text-slate-500">
                          {it.description}
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-de-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>

                    {/* Actions Row */}
                    <tr>
                      <td className="py-4 font-semibold text-slate-800">Actions</td>
                      {items.map((it) => (
                        <td key={`actions-${it.id}`} className="py-4 px-4">
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => handleAddToCart(it)}
                              disabled={it.stock === 0}
                              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1 shadow-md shadow-indigo-600/10 transition-colors cursor-pointer w-max"
                            >
                              <ShoppingBag className="h-3 w-3" />
                              Add to Cart
                            </button>
                            <Link
                              href={`/products/${it.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="text-indigo-600 hover:underline text-xs flex items-center gap-1 font-medium"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Page
                            </Link>
                          </div>
                        </td>
                      ))}
                      {Array.from({ length: 3 - items.length }).map((_, idx) => (
                        <td key={`empty-ac-${idx}`} className="py-4 px-4 text-slate-300">-</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
