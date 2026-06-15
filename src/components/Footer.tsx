import Link from "next/link";
import { CreditCard, ShoppingBag, ShieldCheck, RefreshCw } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-200/60 mt-auto">
      {/* Brand Value Propositions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-slate-200/50 pb-12">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-indigo-600">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Curated Craftsmanship</h4>
              <p className="text-xs text-slate-500 mt-0.5">Strictly selected minimal tech.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-indigo-600">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Secure Payments</h4>
              <p className="text-xs text-slate-500 mt-0.5">UPI, Cards, and COD protection.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-indigo-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Buyer Protection</h4>
              <p className="text-xs text-slate-500 mt-0.5">Manual payments verification.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm text-indigo-600">
              <RefreshCw className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Seamless Returns</h4>
              <p className="text-xs text-slate-500 mt-0.5">7-day replacement window.</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12">
          <div className="flex flex-col gap-3">
            <h5 className="text-sm font-semibold text-slate-900">Catalog</h5>
            <Link href="/products?category=audio" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Audio Equipment</Link>
            <Link href="/products?category=wearables" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Wearables & Watches</Link>
            <Link href="/products?category=devices" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Handhelds & Laptops</Link>
            <Link href="/products?category=accessories" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Desk Accessories</Link>
          </div>
          <div className="flex flex-col gap-3">
            <h5 className="text-sm font-semibold text-slate-900">Support</h5>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Shipping & Delivery</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Order Tracking</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Warranty & Claims</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">FAQ Support</Link>
          </div>
          <div className="flex flex-col gap-3">
            <h5 className="text-sm font-semibold text-slate-900">Company</h5>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">About V-Shop</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Crafting Ethics</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Press & Media</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Contact Us</Link>
          </div>
          <div className="flex flex-col gap-4">
            <h5 className="text-sm font-semibold text-slate-900">Newsletter</h5>
            <p className="text-xs text-slate-500 leading-5">Receive design logs, release notes, and access to flash collection codes.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email..."
                required
                className="bg-white border border-slate-200 text-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 w-full"
              />
              <button
                type="button"
                className="bg-slate-900 text-white text-xs px-3 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="border-t border-slate-200/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} V-Shop Store Inc. Built as a resume showcase for full-stack architecture.
          </div>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:underline">Privacy Policy</Link>
            <Link href="#" className="hover:underline">Terms of Service</Link>
            <Link href="#" className="hover:underline">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
