"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { SlidersHorizontal, Search, ArrowUpDown, Tag, RefreshCw, ArrowUp } from "lucide-react";

interface ProductsCatalogProps {
  initialProducts: any[];
  categories: any[];
}

export default function ProductsCatalog({ initialProducts, categories }: ProductsCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "all";
  const searchParam = searchParams.get("search") || "";

  // State
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [maxPrice, setMaxPrice] = useState(150000);
  const [sortBy, setSortBy] = useState("latest");
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Monitor scroll height to show/hide "jump to top" button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Sync category param change (from header nav clicks)
  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  // Sync search param change
  useEffect(() => {
    setSearchQuery(searchParam);
  }, [searchParam]);

  // Reset filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setMaxPrice(150000);
    setSortBy("latest");
    router.push("/products");
  };

  // Filter & Sort computation
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Category
    if (selectedCategory !== "all") {
      result = result.filter((p) => {
        const cat = categories.find((c) => c.id === p.categoryId);
        return (
          p.categoryId === selectedCategory ||
          (cat && cat.slug === selectedCategory) ||
          p.categorySlug === selectedCategory
        );
      });
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.tags && p.tags.some((t: string) => t.toLowerCase().includes(q)))
      );
    }

    // Max Price
    result = result.filter((p) => {
      const actualPrice = p.price * (1 - (p.discountPercentage || 0) / 100);
      return actualPrice <= maxPrice;
    });

    // Sorting
    if (sortBy === "price-low-high") {
      result.sort(
        (a, b) =>
          a.price * (1 - (a.discountPercentage || 0) / 100) -
          b.price * (1 - (b.discountPercentage || 0) / 100)
      );
    } else if (sortBy === "price-high-low") {
      result.sort(
        (a, b) =>
          b.price * (1 - (b.discountPercentage || 0) / 100) -
          a.price * (1 - (a.discountPercentage || 0) / 100)
      );
    } else if (sortBy === "popular") {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      // latest
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [initialProducts, selectedCategory, searchQuery, maxPrice, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      
      {/* Top Banner */}
      <div className="mb-10 text-center sm:text-left select-none">
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Studio Catalog</h1>
        <p className="text-xs text-slate-400 mt-1">Explore our range of premium minimalist gadgets and tools.</p>
      </div>

      {/* Filter and Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side Filters (Desktop) / Dropdowns (Mobile) */}
        <div className="lg:col-span-1 space-y-6 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl h-max">
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
              <span>Filters</span>
            </h3>
            <button
              onClick={resetFilters}
              className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-0.5 cursor-pointer"
            >
              <RefreshCw className="h-2.5 w-2.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Search */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Search Catalog</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type name, tag..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3 py-2 text-xs rounded-lg font-medium transition-colors cursor-pointer capitalize ${
                    selectedCategory === cat.id || selectedCategory === cat.slug
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Max Price</span>
              <span className="font-mono text-slate-700">INR {maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="150000"
              step="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
            />
          </div>

          {/* Sorting */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3" /> Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-white border border-slate-200 text-xs px-3 py-2 rounded-xl focus:outline-none"
            >
              <option value="latest">Latest Arrivals</option>
              <option value="popular">Best Sellers</option>
              <option value="price-low-high">Price: Low to High</option>
              <option value="price-high-low">Price: High to Low</option>
            </select>
          </div>

        </div>

        {/* Right Side Catalog Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200/40 rounded-3xl p-16 text-center text-slate-500">
              <Tag className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <p className="font-bold text-slate-800">No matching products found</p>
              <p className="text-xs text-slate-400 mt-1">Try relaxing your price constraints or clearing the search query.</p>
              <button
                onClick={resetFilters}
                className="mt-4 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const cat = categories.find((c) => c.id === product.categoryId);
                return (
                  <ProductCard
                    key={product.id}
                    product={{
                      ...product,
                      categoryName: cat?.name || "Premium",
                      categorySlug: cat?.slug,
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer animate-fade-in border border-indigo-500/20 flex items-center justify-center group"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5 text-white group-hover:animate-bounce" />
        </button>
      )}
    </div>
  );
}
