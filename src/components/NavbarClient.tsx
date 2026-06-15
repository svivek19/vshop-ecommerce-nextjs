"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useNotificationStore } from "@/store/notificationStore";
import { handleSignOut } from "@/app/actions";
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  Bell,
  X,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Menu,
  ChevronDown,
  LogOut,
  Sliders,
  UserCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AISearchModal from "./AISearchModal";

interface NavbarClientProps {
  session: any;
  initialNotifications: any[];
}

export default function NavbarClient({ session, initialNotifications }: NavbarClientProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  
  // Stores
  const { items: cartItems, updateQuantity, removeItem, getTotals } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { addToast } = useNotificationStore();

  // Component UI State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);
  
  // Local Notifications state
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totals = getTotals();
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const handleMarkNotificationRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    try {
      await fetch(`/api/notifications/read?id=${id}`, { method: "POST" });
    } catch (e) {
      // silent fail
    }
  };

  const notifyCheckoutRedirect = () => {
    setIsCartOpen(false);
    if (cartItems.length === 0) {
      addToast("Your cart is empty.", "error");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-[40] bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                  <span className="h-6 w-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-[10px] font-black font-mono">V</span>
                  V-SHOP
                </span>
              </Link>

              {/* Main Nav Items */}
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  href="/products"
                  className={`text-sm font-medium transition-colors hover:text-indigo-600 ${
                    pathname === "/products" ? "text-indigo-600 font-semibold" : "text-slate-600"
                  }`}
                >
                  Shop
                </Link>
                <Link
                  href="/products?category=audio"
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
                >
                  Audio
                </Link>
                <Link
                  href="/products?category=devices"
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
                >
                  Devices
                </Link>
                <Link
                  href="/products?category=wearables"
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
                >
                  Wearables
                </Link>
                <Link
                  href="/products?category=accessories"
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
                >
                  Accessories
                </Link>
              </nav>
            </div>

            {/* Utility Actions */}
            <div className="flex items-center gap-4">
              
              {/* AI Search Assistant Trigger */}
              <button
                onClick={() => setIsAISearchOpen(true)}
                className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 rounded-full px-3 py-1.5 text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer font-medium"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <span>AI Search</span>
              </button>

              {/* Standard Search Toggle (routes to products with search active) */}
              <Link
                href="/products"
                className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors hidden sm:block"
                title="Browse Products"
              >
                <Search className="h-5 w-5" />
              </Link>

              {/* Wishlist Link */}
              <Link
                href="/wishlist"
                className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors relative"
              >
                <Heart className="h-5 w-5" />
                {mounted && wishlistItems.length > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Cart Toggle */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors relative cursor-pointer"
              >
                <ShoppingBag className="h-5 w-5" />
                {mounted && cartCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {session && (
                <div className="relative">
                  <button
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors relative cursor-pointer"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadNotifications > 0 && (
                      <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-rose-500 border-2 border-white rounded-full" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isNotificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-xl shadow-xl z-50 py-2 max-h-96 overflow-y-auto"
                      >
                        <div className="px-4 py-2 border-b border-slate-50 font-semibold text-sm text-slate-900 flex justify-between items-center">
                          <span>Notifications</span>
                          {unreadNotifications > 0 && (
                            <span className="text-xs font-normal text-slate-400">
                              {unreadNotifications} unread
                            </span>
                          )}
                        </div>
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-400">No notifications yet.</div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => handleMarkNotificationRead(n.id)}
                              className={`p-3 text-xs border-b border-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer ${
                                !n.read ? "bg-indigo-50/20 font-medium" : ""
                              }`}
                            >
                              <div className="flex items-center justify-between font-semibold text-slate-800">
                                <span>{n.title}</span>
                                {!n.read && <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full" />}
                              </div>
                              <p className="text-slate-500 mt-1">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* User Menu Dropdown */}
              <div className="relative">
                {session ? (
                  <>
                    <button
                      onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                      className="flex items-center gap-1 cursor-pointer focus:outline-none"
                    >
                      <div className="h-8 w-8 rounded-full border border-slate-200 overflow-hidden shadow-sm hover:border-slate-300 transition-colors">
                        <img
                          src={session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name || "User")}&background=E0E7FF&color=4F46E5`}
                          alt={session.user.name || "Avatar"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <ChevronDown className="h-3 w-3 text-slate-500 hidden sm:block" />
                    </button>

                    <AnimatePresence>
                      {isUserDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-xl shadow-xl z-50 py-1"
                        >
                          <div className="px-4 py-2.5 border-b border-slate-50">
                            <p className="text-xs text-slate-400">Signed in as</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">{session.user.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{session.user.email}</p>
                          </div>
                          
                          {session.user.role === "admin" && (
                            <Link
                              href="/admin"
                              onClick={() => setIsUserDropdownOpen(false)}
                              className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 hover:text-indigo-600 transition-colors"
                            >
                              <Sliders className="h-4 w-4" />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}
                          
                          <Link
                            href="/dashboard"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 hover:text-indigo-600 transition-colors"
                          >
                            <UserCheck className="h-4 w-4" />
                            <span>My Dashboard</span>
                          </Link>
                          
                          <button
                            onClick={async () => {
                              setIsUserDropdownOpen(false);
                              await handleSignOut();
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-slate-50 flex items-center gap-2 border-t border-slate-50 cursor-pointer"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Sign Out</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Link>
                )}
              </div>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors md:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white border-b border-slate-100 md:hidden overflow-hidden"
            >
              <div className="px-4 pt-2 pb-6 flex flex-col gap-3">
                <Link
                  href="/products"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5 border-b border-slate-50 text-slate-800 hover:text-indigo-600"
                >
                  Shop Catalog
                </Link>
                <Link
                  href="/products?category=audio"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5 border-b border-slate-50 text-slate-600 hover:text-indigo-600"
                >
                  Audio Equipment
                </Link>
                <Link
                  href="/products?category=devices"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5 border-b border-slate-50 text-slate-600 hover:text-indigo-600"
                >
                  Handhelds & Laptops
                </Link>
                <Link
                  href="/products?category=wearables"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5 border-b border-slate-50 text-slate-600 hover:text-indigo-600"
                >
                  Smart Wearables
                </Link>
                <Link
                  href="/products?category=accessories"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5 border-b border-slate-50 text-slate-600 hover:text-indigo-600"
                >
                  Desk Accessories
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Slide Out Cart Drawer Overlay */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col pointer-events-auto"
            >
              {/* Cart Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-indigo-600" />
                  Your Shopping Cart
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {!mounted || cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <ShoppingBag className="h-12 w-12 text-slate-200 mb-3" />
                    <p className="text-sm">Your cart is empty.</p>
                    <Link
                      href="/products"
                      onClick={() => setIsCartOpen(false)}
                      className="mt-4 text-xs font-semibold text-indigo-600 border border-indigo-100 px-4 py-2 rounded-lg hover:bg-indigo-50/50"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 bg-slate-50/50 border border-slate-100 p-3 rounded-xl hover:shadow-sm transition-shadow"
                    >
                      <div className="h-16 w-16 bg-white rounded-lg border border-slate-100 overflow-hidden flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-grow min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">{item.name}</h4>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-xs font-bold text-indigo-600">
                            INR {(item.price * (1 - item.discountPercentage / 100)).toLocaleString()}
                          </span>
                          {item.discountPercentage > 0 && (
                            <span className="text-[10px] text-slate-400 line-through">
                              INR {item.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                        
                        {/* Qty incrementors */}
                        <div className="flex items-center gap-2.5 mt-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 border border-slate-200 rounded hover:bg-slate-100 text-slate-600 transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-medium w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 border border-slate-200 rounded hover:bg-slate-100 text-slate-600 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-slate-100 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer Details */}
              {mounted && cartItems.length > 0 && (
                <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal</span>
                      <span>INR {totals.subtotal.toLocaleString()}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-rose-500">
                        <span>Discount Coupon</span>
                        <span>- INR {totals.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-slate-900 border-t border-slate-100 pt-2 text-base">
                      <span>Total Amount</span>
                      <span>INR {totals.total.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/cart"
                      onClick={() => setIsCartOpen(false)}
                      className="w-full text-center border border-slate-200 text-slate-700 text-sm font-medium py-3 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      View Cart
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={notifyCheckoutRedirect}
                      className="w-full text-center bg-indigo-600 text-white text-sm font-semibold py-3 rounded-xl hover:bg-indigo-700 hover:shadow-lg shadow-indigo-600/10 transition-all"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              )}

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* AI Assistant Search Overlay Modal */}
      <AISearchModal isOpen={isAISearchOpen} onClose={() => setIsAISearchOpen(false)} />
    </>
  );
}
