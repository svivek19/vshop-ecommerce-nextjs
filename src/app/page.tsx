import Link from "next/link";
import { getProducts, getCategories } from "@/db/queries";
import ProductCard from "@/components/ProductCard";
import FlashSaleTimer from "@/components/FlashSaleTimer";
import { ArrowRight, Sparkles, Star, Quote, ArrowUpRight } from "lucide-react";

export const revalidate = 3600; // Cache for 1 hour

export default async function Home() {
  const categories = await getCategories();
  const products = await getProducts();
  
  // Find featured products
  const featuredProducts = (products as any[]).filter((p: any) => p.featured).slice(0, 4);
  
  // Flash sale product (Aura Buds Pro)
  const flashSaleProduct = (products as any[]).find((p: any) => p.slug === "aura-buds-pro") || products[0];

  const testimonials = [
    {
      name: "Marcus Aurelius",
      role: "Lead Hardware Designer",
      quote: "The charging dock feels like a block of aluminum sculpted by Apple. Zero clutter, pure tactile feedback. A masterpiece.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60"
    },
    {
      name: "Sarah Jenkins",
      role: "Minimalist Architect",
      quote: "Instantly elevated my slate workspace. The Aura headphones are a sonic isolation chamber with a design that fades into the room.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60"
    }
  ];

  return (
    <div className="flex flex-col gap-16 md:gap-24 pb-20 animate-fade-in">
      
      {/* 1. Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-50 via-white to-white py-20 sm:py-28 overflow-hidden select-none border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center relative z-10">
          
          {/* Subtle Tag */}
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/50 rounded-full px-3.5 py-1 text-xs font-semibold text-indigo-700 animate-pulse-slow">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Introducing the Chronos Watch S4 Series</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 mt-6 max-w-3xl leading-[1.1]">
            Engineering Refined. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 bg-clip-text text-transparent">Design Perfected.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-slate-500 text-sm sm:text-lg mt-6 max-w-2xl leading-relaxed">
            Discover a curated collection of ultra-minimalist tech products, custom audio gear, and titanium wearables crafted for the ultimate creative setup.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-10">
            <Link
              href="/products"
              className="bg-slate-900 text-white font-semibold text-sm px-8 py-3.5 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 cursor-pointer"
            >
              <span>Explore Studio Store</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products/chronos-watch-s4"
              className="bg-white border border-slate-200 text-slate-700 font-semibold text-sm px-8 py-3.5 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Explore Watch S4</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Decorative Grid Patterns (inspired by Linear) */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />
      </section>

      {/* 2. Flash Sale Section with Countdown */}
      {flashSaleProduct && (
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-50 border border-slate-200/50 rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-sm relative overflow-hidden">
            <div className="flex-1 space-y-4 text-center lg:text-left relative z-10">
              <span className="bg-rose-500 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md">
                Flash Sale
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Midnight Drops: High-Fidelity Audio
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-md leading-relaxed">
                Save 15% on Aura Buds Pro. Premium active noise cancelation, custom sweatproof fit, and unified multi-device syncing. Limited stock remaining.
              </p>
              
              {/* Active Timer */}
              <div className="flex justify-center lg:justify-start pt-2">
                <FlashSaleTimer />
              </div>
            </div>

            {/* Product Promo Card */}
            <div className="bg-white border border-slate-100 p-5 rounded-2xl max-w-md w-full flex flex-col sm:flex-row gap-5 shadow-sm relative z-10 group">
              <div className="h-28 w-28 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 mx-auto sm:mx-0">
                <img
                  src={flashSaleProduct.images?.[0] || 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800'}
                  alt={flashSaleProduct.name}
                  className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </div>

              <div className="flex-grow min-w-0 text-center sm:text-left">
                <h4 className="text-sm font-bold text-slate-900 truncate">{flashSaleProduct.name}</h4>
                <div className="flex justify-center sm:justify-start items-baseline gap-2 mt-1">
                  <span className="text-sm font-black text-slate-800">
                    INR {(flashSaleProduct.price * (1 - (flashSaleProduct.discountPercentage || 0) / 100)).toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    INR {flashSaleProduct.price.toLocaleString()}
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                    <span>Stock Left</span>
                    <span className="text-rose-500">{flashSaleProduct.stock} items remaining</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full transition-all"
                      style={{ width: `${(flashSaleProduct.stock / 20) * 100}%` }}
                    />
                  </div>
                </div>

                <Link
                  href={`/products/${flashSaleProduct.slug}`}
                  className="mt-4 w-full block text-center bg-slate-950 text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                >
                  Buy Flash Offer
                </Link>
              </div>
            </div>

            {/* Glowing Accent */}
            <div className="absolute right-0 top-0 h-44 w-44 bg-indigo-500/10 blur-[60px] rounded-full pointer-events-none" />
          </div>
        </section>
      )}

      {/* 3. Categories Highlights */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-slate-100 pb-4 mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">Browse Collections</h2>
            <p className="text-xs text-slate-400 mt-1">Shop minimal design collections structured for your everyday work.</p>
          </div>
          <Link
            href="/products"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5"
          >
            <span>All Products</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(categories as any[]).map((cat: any) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group relative h-64 rounded-2xl overflow-hidden border border-slate-100 shadow-sm flex items-end p-5 select-none"
            >
              {/* Background image */}
              <div className="absolute inset-0 z-0">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10" />
              </div>

              {/* Title & Description */}
              <div className="relative z-20 text-white">
                <h3 className="text-base font-bold tracking-tight">{cat.name}</h3>
                <p className="text-[11px] text-slate-200/80 line-clamp-1 mt-1 font-medium">
                  {cat.description}
                </p>
              </div>

              {/* Arrow Icon */}
              <div className="absolute top-4 right-4 h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 text-white">
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Collections Grid */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-slate-100 pb-4 mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">Featured Releases</h2>
            <p className="text-xs text-slate-400 mt-1">Our flagship hardware and high-performance design utilities.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(featuredProducts as any[]).map((product: any) => {
            const cat = (categories as any[]).find((c: any) => c.id === product.categoryId);
            return (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  categoryName: cat?.name || "Premium"
                }}
              />
            );
          })}
        </div>
      </section>

      {/* 5. User Testimonial Carousel */}
      <section className="bg-slate-50 border-y border-slate-200/40 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Loved by Creative Professionals</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Read how designers, developers, and engineers streamline their physical environments with Aura.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((t, idx) => (
              <div
                key={`t-${idx}`}
                className="bg-white border border-slate-100 p-6 sm:p-8 rounded-2xl shadow-sm relative flex flex-col gap-5"
              >
                <Quote className="h-8 w-8 text-indigo-50/80 absolute top-4 right-4 pointer-events-none" />
                
                {/* Rating stars */}
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-slate-600 text-sm italic leading-relaxed">
                  "{t.quote}"
                </p>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-50">
                  <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-100">
                    <img src={t.avatar} alt={t.name} className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{t.name}</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Elegant Newsletter section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-950 border border-slate-900 rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="max-w-md mx-auto space-y-4 relative z-10">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Stay Updated on Drops</h2>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              We launch new collections in limited quantities. Join the register list to receive alerts and early pre-order passes.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <input
                type="email"
                placeholder="Enter email..."
                required
                className="bg-white/10 text-white placeholder:text-slate-500 text-sm px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-slate-400 flex-grow"
              />
              <button
                type="button"
                className="bg-white text-slate-950 text-xs sm:text-sm font-semibold px-6 py-3 rounded-xl hover:bg-slate-100 transition-colors shadow-lg cursor-pointer"
              >
                Register
              </button>
            </div>
            <p className="text-[10px] text-slate-500">Zero spam. Unsubscribe anytime.</p>
          </div>

          {/* Background Gradient Orbs */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none" />
        </div>
      </section>

    </div>
  );
}
