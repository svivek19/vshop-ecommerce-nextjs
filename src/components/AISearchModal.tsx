"use client";

import { useState } from "react";
import { parseAISearchAction } from "@/app/actions";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Tag,
  DollarSign,
  Layers,
  ArrowUpRight,
  ShoppingBag
} from "lucide-react";
import Link from "next/link";

interface AISearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AISearchModal({ isOpen, onClose }: AISearchModalProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { addItem } = useCartStore();
  const { addToast } = useNotificationStore();

  const handleAISearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const res = await parseAISearchAction(prompt);
      if (res.error) {
        addToast(res.error, "error");
      } else {
        setResult(res);
      }
    } catch (err) {
      addToast("Failed to connect to AI Assistant.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: any) => {
    addItem(product);
    addToast(`${product.name} added to cart!`, "success");
  };

  const suggestions = [
    "wireless audio under ₹15000",
    "premium desk accessories",
    "featured smartphone with oled",
    "magsafe charger and sleeves"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] cursor-pointer"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed inset-x-4 top-[10%] max-w-2xl mx-auto bg-white border border-slate-100 rounded-2xl shadow-2xl z-[101] overflow-hidden flex flex-col max-h-[75vh]"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                </div>
                <span className="text-sm font-bold text-slate-800">V-SHOP AI Search Assistant</span>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Input Form */}
            <div className="p-5 border-b border-slate-100">
              <form onSubmit={handleAISearch} className="flex gap-2">
                <div className="relative flex-grow">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe what tech you want: 'wireless headphone under 30000'..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/30 text-slate-900 placeholder:text-slate-400"
                    disabled={loading}
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 text-white rounded-xl px-5 py-3 text-sm font-semibold hover:bg-indigo-700 transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  <span>Query</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Suggestions */}
              {!result && !loading && (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3" /> Suggestions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setPrompt(s);
                          // Trigger search immediately
                          setTimeout(() => {
                            const btn = document.querySelector('button[type="submit"]') as HTMLButtonElement;
                            btn?.click();
                          }, 50);
                        }}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-200/40 text-slate-600 text-xs px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Results Content Area */}
            <div className="flex-1 overflow-y-auto p-5 bg-slate-50/30 min-h-[16rem]">
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full mb-3"
                  />
                  <p className="text-xs font-medium">V-SHOP NLP engine parsing constraints...</p>
                </div>
              )}

              {result && (
                <div className="space-y-4">
                  {/* Query Analysis Header */}
                  <div className="bg-white border border-slate-100 p-3.5 rounded-xl flex flex-wrap gap-3 items-center text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">NLP Target Match:</span>
                    <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" />
                      Category: <strong className="text-slate-800 capitalize">{result.parsedQuery.category}</strong>
                    </span>
                    {result.parsedQuery.maxPrice && (
                      <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
                        <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                        Price Limit: <strong className="text-slate-800">INR {result.parsedQuery.maxPrice.toLocaleString()}</strong>
                      </span>
                    )}
                    {result.parsedQuery.tags.length > 0 && (
                      <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
                        <Tag className="h-3.5 w-3.5 text-amber-500" />
                        Tags: <strong className="text-slate-800">{result.parsedQuery.tags.join(", ")}</strong>
                      </span>
                    )}
                  </div>

                  {/* Results Products Grid */}
                  {result.results.length === 0 ? (
                    <div className="bg-white border border-slate-100 p-8 rounded-xl text-center text-slate-500 text-sm">
                      <Sparkles className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                      <p>No products matched your exact filter parameters.</p>
                      <p className="text-xs text-slate-400 mt-1">Try widening your price range or simplifying the query keywords.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {result.results.map((product: any) => (
                        <div
                          key={product.id}
                          className="bg-white border border-slate-100 rounded-xl p-3 flex gap-3 shadow-sm hover:shadow-md transition-shadow relative group"
                        >
                          <div className="h-16 w-16 bg-slate-50 border border-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={product.images?.[0]}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                              {product.name}
                            </h4>
                            <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{product.description}</p>
                            
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-xs font-bold text-slate-800">
                                INR {(product.price * (1 - product.discountPercentage / 100)).toLocaleString()}
                              </span>
                              {product.discountPercentage > 0 && (
                                <span className="text-[9px] text-slate-400 line-through">
                                  INR {product.price.toLocaleString()}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-50">
                              <Link
                                href={`/products/${product.slug}`}
                                onClick={onClose}
                                className="text-[9px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5"
                              >
                                <span>Details</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                              
                              <button
                                onClick={() => handleAddToCart(product)}
                                className="text-[9px] font-bold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <ShoppingBag className="h-2.5 w-2.5" />
                                <span>Buy</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
