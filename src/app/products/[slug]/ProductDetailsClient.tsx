"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCompareStore } from "@/store/compareStore";
import { useNotificationStore } from "@/store/notificationStore";
import { createReviewAction } from "@/app/actions";
import { Heart, ShoppingBag, ArrowUpDown, Star, Share2, Check, ArrowLeft, Send, Plus, Minus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";

interface ProductDetailsClientProps {
  product: any;
  reviews: any[];
  relatedProducts: any[];
}

export default function ProductDetailsClient({ product, reviews, relatedProducts }: ProductDetailsClientProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [selectedImage, setSelectedImage] = useState(product.images?.[0] || "");
  const [qty, setQty] = useState(1);
  
  // Image zoom state
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZooming, setIsZooming] = useState(false);

  // Review state
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [localReviews, setLocalReviews] = useState(reviews);

  // Recently Viewed state
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);

  // Stores
  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, hasItem: isInWishlist } = useWishlistStore();
  const { addItem: addToCompare, removeItem: removeFromCompare, hasItem: isInCompare } = useCompareStore();
  const { addToast } = useNotificationStore();

  useEffect(() => {
    setMounted(true);
    // Track recently viewed in localStorage
    try {
      const itemsStr = localStorage.getItem("recently_viewed_aura");
      let items = itemsStr ? JSON.parse(itemsStr) : [];
      
      // Filter out this product if already exists, then unshift
      items = items.filter((x: any) => x.id !== product.id);
      items.unshift({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountPercentage: product.discountPercentage,
        image: product.images?.[0]
      });
      
      // Limit to 4 items
      const trimmed = items.slice(0, 4);
      localStorage.setItem("recently_viewed_aura", JSON.stringify(trimmed));
      setRecentlyViewed(trimmed.filter((x: any) => x.id !== product.id)); // hide current
    } catch (e) {
      // ignore
    }
  }, [product]);

  const discountedPrice = product.price * (1 - (product.discountPercentage || 0) / 100);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handleAddToCart = () => {
    addItem(product, qty);
    addToast(`${product.name} (${qty} items) added to cart!`, "success");
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      addToast("Product page link copied to clipboard!", "success");
    }
  };

  const handleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      addToast(`${product.name} removed from wishlist.`, "info");
    } else {
      addToWishlist(product);
      addToast(`${product.name} saved to wishlist!`, "success");
    }
  };

  const handleCompare = () => {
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userComment.trim()) return;

    setReviewLoading(true);
    try {
      const res = await createReviewAction({
        productId: product.id,
        rating: userRating,
        comment: userComment,
        productSlug: product.slug,
        verifiedPurchase: true // simulate buyer validation
      });

      if (res.error) {
        addToast(res.error, "error");
      } else {
        addToast("Review submitted successfully!", "success");
        setLocalReviews(prev => [res.review, ...prev]);
        setUserComment("");
        setUserRating(5);
        router.refresh();
      }
    } catch (err) {
      addToast("Failed to post review.", "error");
    } finally {
      setReviewLoading(false);
    }
  };

  const wishlisted = mounted && isInWishlist(product.id);
  const compared = mounted && isInCompare(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow animate-fade-in select-none">
      
      {/* Return Catalog link */}
      <Link href="/products" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6 bg-slate-50 border border-slate-200/50 px-3 py-1.5 rounded-lg">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Return Catalog</span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start border-b border-slate-100 pb-16">
        
        {/* Left Side: Images Gallery */}
        <div className="space-y-4">
          
          {/* Main Zoomable Image */}
          <div
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
            className="relative aspect-square overflow-hidden bg-slate-50 rounded-3xl border border-slate-200/50 cursor-zoom-in select-none"
          >
            <img
              src={selectedImage}
              alt={product.name}
              style={{
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                transform: isZooming ? "scale(1.8)" : "scale(1)"
              }}
              className="h-full w-full object-cover transition-transform duration-75 ease-out"
            />
          </div>

          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-1">
              {product.images.map((img: string) => (
                <button
                  key={img}
                  onClick={() => setSelectedImage(img)}
                  className={`h-16 w-16 rounded-xl border-2 overflow-hidden flex-shrink-0 cursor-pointer transition-colors ${
                    selectedImage === img ? "border-indigo-600" : "border-slate-100 hover:border-slate-300"
                  }`}
                >
                  <img src={img} alt="Product Thumbnail" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Configuration Box */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold tracking-widest uppercase">
              <span>{product.categoryName || "Premium"}</span>
              <div className="flex items-center gap-0.5 text-slate-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating?.toFixed(1) || "5.0"} ({localReviews.length} reviews)</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">{product.name}</h1>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 bg-slate-50 border border-slate-100 p-4 rounded-2xl w-max">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              INR {discountedPrice.toLocaleString()}
            </span>
            {product.discountPercentage > 0 && (
              <span className="text-sm text-slate-400 line-through">
                INR {product.price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Details */}
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{product.description}</p>

          {/* Specs / Tags */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Device Tags</h4>
            <div className="flex flex-wrap gap-2">
              {product.tags && product.tags.map((t: string) => (
                <span key={t} className="bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-md font-medium capitalize">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-1 text-xs">
            <span className="font-bold text-slate-400 block">STOCK LEVELS:</span>
            {product.stock > 0 ? (
              <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100/50 inline-block mt-0.5">
                {product.stock} Units In Stock (Immediate Shipping)
              </span>
            ) : (
              <span className="text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100/50 inline-block mt-0.5">
                Out of Stock
              </span>
            )}
          </div>

          {/* Selection quantities & Actions */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold w-6 text-center">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-grow bg-slate-950 text-white font-semibold py-3 px-6 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Configure & Add to Cart</span>
              </button>
            </div>
          )}

          {/* Wishlist, Compare, Share actions row */}
          <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
            <button
              onClick={handleWishlist}
              className={`border border-slate-200 py-3 rounded-xl flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer ${
                wishlisted ? "text-rose-600 bg-rose-50/20 border-rose-100" : ""
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
              <span>{wishlisted ? "Saved" : "Save List"}</span>
            </button>
            
            <button
              onClick={handleCompare}
              className={`border border-slate-200 py-3 rounded-xl flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer ${
                compared ? "text-indigo-600 bg-indigo-50/20 border-indigo-100" : ""
              }`}
            >
              <ArrowUpDown className="h-4 w-4" />
              <span>{compared ? "Comparing" : "Compare Specs"}</span>
            </button>
            
            <button
              onClick={handleShare}
              className="border border-slate-200 py-3 rounded-xl flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Share link</span>
            </button>
          </div>

        </div>
      </div>

      {/* Reviews and Product Discussion Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 py-16 border-b border-slate-100">
        
        {/* Post a Review column */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Post a Review</h3>
          <p className="text-xs text-slate-400">Share your hardware setup configuration experience.</p>
          
          <form onSubmit={handleReviewSubmit} className="space-y-4 pt-2">
            
            {/* Stars */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setUserRating(star)}
                    className="p-1 text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    <Star className={`h-6 w-6 ${star <= userRating ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Review comments</label>
              <textarea
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
                placeholder="Write your experience..."
                rows={4}
                required
                disabled={reviewLoading}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 bg-slate-50/20"
              />
            </div>

            <button
              type="submit"
              disabled={reviewLoading || !userComment.trim()}
              className="bg-indigo-600 text-white font-semibold text-xs px-4 py-3 rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-1 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Review</span>
            </button>
          </form>
        </div>

        {/* Existing reviews listings */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Verified Client Reviews</h3>
          
          {localReviews.length === 0 ? (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-xs italic">
              No reviews for this product yet. Be the first to share your thoughts.
            </div>
          ) : (
            <div className="space-y-4">
              {localReviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full overflow-hidden border border-slate-100 bg-slate-50">
                        <img
                          src={rev.userAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.userName || "Customer")}&background=E0E7FF&color=4F46E5`}
                          alt={rev.userName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800">{rev.userName || "Verified Buyer"}</h5>
                        <div className="flex items-center gap-1">
                          <span className="bg-emerald-50 text-emerald-600 text-[9px] font-bold px-1.5 py-0.5 rounded border border-emerald-100/30">Verified Purchase</span>
                          <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Rating display */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Related items slide rows */}
      {relatedProducts.length > 0 && (
        <div className="py-12 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900 mb-6">Related Products</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Recently Viewed items panel */}
      {recentlyViewed.length > 0 && (
        <div className="py-12">
          <h3 className="text-base font-bold text-slate-950 mb-6">Recently Viewed</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentlyViewed.map((p) => (
              <Link
                key={`recent-${p.id}`}
                href={`/products/${p.slug}`}
                className="bg-white border border-slate-100 p-2.5 rounded-xl flex gap-2.5 hover:shadow-md transition-shadow group cursor-pointer"
              >
                <div className="h-12 w-12 border border-slate-50 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-grow self-center">
                  <h4 className="text-[11px] font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                    {p.name}
                  </h4>
                  <span className="text-[10px] font-extrabold text-slate-900 block mt-0.5">
                    INR {(p.price * (1 - (p.discountPercentage || 0) / 100)).toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
