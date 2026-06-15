"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowUpDown, Star, Check } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCompareStore } from "@/store/compareStore";
import { useNotificationStore } from "@/store/notificationStore";

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [mounted, setMounted] = useState(false);
  const { addItem } = useCartStore();
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist, hasItem: isInWishlist } = useWishlistStore();
  const { addItem: addToCompare, removeItem: removeFromCompare, hasItem: isInCompare } = useCompareStore();
  const { addToast } = useNotificationStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const discountedPrice = product.price * (1 - (product.discountPercentage || 0) / 100);
  
  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      addToast(`${product.name} removed from wishlist.`, "info");
    } else {
      addToWishlist(product);
      addToast(`${product.name} saved to wishlist!`, "success");
    }
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInCompare(product.id)) {
      removeFromCompare(product.id);
      addToast(`${product.name} removed from comparison.`, "info");
    } else {
      const added = addToCompare(product);
      if (added) {
        addToast(`${product.name} added to comparison shelf.`, "success");
      } else {
        addToast("Compare list is full. Max 3 items.", "error");
      }
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    addToast(`${product.name} added to cart!`, "success");
  };

  // Safe checks for server/client sync
  const wishlisted = mounted && isInWishlist(product.id);
  const compared = mounted && isInCompare(product.id);

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full overflow-hidden relative">
      
      {/* Badges: Discount or Stock */}
      <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5 pointer-events-none select-none">
        {product.discountPercentage > 0 && (
          <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            -{product.discountPercentage}% Off
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            Only {product.stock} Left
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            Out of Stock
          </span>
        )}
      </div>

      {/* Product Image Area */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden bg-slate-50 border-b border-slate-50">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'}
          alt={product.name}
          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        
        {/* Interactive Floating Quick Actions */}
        <div className="absolute top-3.5 right-3.5 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWishlist}
            className={`p-2 rounded-xl shadow-md border border-slate-50 cursor-pointer ${
              wishlisted ? "bg-rose-50 border-rose-100 text-rose-500" : "bg-white text-slate-400 hover:text-slate-700"
            } transition-colors`}
            title="Add to Wishlist"
          >
            <Heart className={`h-4.5 w-4.5 ${wishlisted ? "fill-rose-500" : ""}`} />
          </button>
          
          <button
            onClick={handleCompare}
            className={`p-2 rounded-xl shadow-md border border-slate-50 cursor-pointer ${
              compared ? "bg-indigo-50 border-indigo-100 text-indigo-600" : "bg-white text-slate-400 hover:text-slate-700"
            } transition-colors`}
            title="Compare Specifications"
          >
            <ArrowUpDown className="h-4.5 w-4.5" />
          </button>
        </div>
      </Link>

      {/* Details Box */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category & Stars */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium capitalize">
          <span>{product.categoryName || "Premium"}</span>
          <div className="flex items-center gap-0.5 font-bold text-slate-700">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>{product.rating?.toFixed(1) || "5.0"}</span>
          </div>
        </div>

        {/* Title */}
        <Link href={`/products/${product.slug}`} className="mt-1 block">
          <h3 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Pricing Info */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-sm font-black text-slate-900">
            INR {discountedPrice.toLocaleString()}
          </span>
          {product.discountPercentage > 0 && (
            <span className="text-xs text-slate-400 line-through">
              INR {product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between gap-2">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex-1 bg-slate-900 text-white text-xs font-semibold py-2.5 rounded-xl hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-slate-900/5 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>

      </div>
    </div>
  );
}
