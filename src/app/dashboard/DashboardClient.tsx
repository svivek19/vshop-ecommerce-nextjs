"use client";

import { useState } from "react";
import Link from "next/link";
import { useNotificationStore } from "@/store/notificationStore";
import { createAddressAction, deleteAddressAction, updateUserAction } from "@/app/actions";
import {
  ShoppingBag,
  MapPin,
  User,
  Download,
  CheckCircle,
  Truck,
  Package,
  Calendar,
  X,
  Star,
  ShieldCheck,
  Map
} from "lucide-react";

interface DashboardClientProps {
  user: any;
  orders: any[];
  addresses: any[];
}

export default function DashboardClient({ user, orders, addresses: initialAddresses }: DashboardClientProps) {
  const { addToast } = useNotificationStore();
  const [activeTab, setActiveTab] = useState("orders"); // orders, addresses, profile

  // Profile Form States
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // Address Form States
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    isDefault: true
  });
  const [addrLoading, setAddrLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const payload: any = { name: profileName, avatar: profileAvatar };
      if (profilePassword) payload.password = profilePassword;

      const res = await updateUserAction(user.id, payload);
      if (res) {
        addToast("Profile details updated successfully!", "success");
        setProfilePassword("");
      } else {
        addToast("Failed to update profile.", "error");
      }
    } catch (err) {
      addToast("Update failed.", "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.street || !newAddr.city || !newAddr.state || !newAddr.postalCode) {
      addToast("Please fill all address fields.", "error");
      return;
    }

    setAddrLoading(true);
    try {
      const res = await createAddressAction(newAddr);
      if (res.error) {
        addToast(res.error, "error");
      } else if (res.address) {
        setAddresses(prev => [...prev, res.address]);
        setShowAddressForm(false);
        setNewAddr({
          label: "Home",
          street: "",
          city: "",
          state: "",
          postalCode: "",
          country: "India",
          isDefault: false
        });
        addToast("Address added successfully!", "success");
      }
    } catch (err) {
      addToast("Failed to save address.", "error");
    } finally {
      setAddrLoading(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      const res = await deleteAddressAction(id);
      if (res.success) {
        setAddresses(prev => prev.filter(a => a.id !== id));
        addToast("Address deleted successfully.", "info");
      }
    } catch (err) {
      addToast("Failed to delete address.", "error");
    }
  };

  const handleDownloadInvoice = (order: any) => {
    window.location.href = `/api/orders/${order.id}/invoice`;
    addToast(`Downloading invoice INV-${order.code.split("-")[1] || order.code}.pdf`, "success");
  };

  // Order state tracker visual maps
  const getOrderProgressIndex = (status: string) => {
    const list = ["Pending", "Paid", "Processing", "Shipped", "Delivered"];
    return list.indexOf(status);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow animate-fade-in select-none">
      
      {/* Dashboard Top Banner */}
      <div className="mb-10 flex flex-col sm:flex-row items-center gap-4 bg-slate-50 border border-slate-200/50 p-6 rounded-3xl">
        <div className="h-16 w-16 rounded-full overflow-hidden border border-slate-200 shadow-sm flex-shrink-0 bg-white">
          <img
            src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "Customer")}&background=E0E7FF&color=4F46E5`}
            alt={user.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Welcome back, {user.name}</h1>
          <p className="text-xs text-slate-400 mt-1">Manage orders, update shipping addresses, and customize your profile.</p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side Tab Navigation */}
        <div className="lg:col-span-1 space-y-1 bg-white border border-slate-200/60 p-3.5 rounded-2xl h-max shadow-sm">
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "orders" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" : "text-slate-650 hover:bg-slate-50"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Orders History</span>
          </button>
          
          <button
            onClick={() => setActiveTab("addresses")}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "addresses" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" : "text-slate-650 hover:bg-slate-50"
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span>My Addresses</span>
          </button>
          
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "profile" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10" : "text-slate-650 hover:bg-slate-50"
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile settings</span>
          </button>
        </div>

        {/* Right Side Contents Panel */}
        <div className="lg:col-span-3">
          
          {/* TAB 1: ORDERS HISTORY */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3">Purchased Orders</h2>
              
              {orders.length === 0 ? (
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-12 text-center text-slate-400 text-xs">
                  <ShoppingBag className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                  <p>You haven't placed any orders yet.</p>
                  <Link href="/products" className="text-indigo-600 font-bold hover:underline mt-2 inline-block">Shop catalog now</Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => {
                    const progressIdx = getOrderProgressIndex(order.status);
                    return (
                      <div
                        key={order.id}
                        className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden flex flex-col"
                      >
                        {/* Order Header info */}
                        <div className="bg-slate-50/50 p-4 border-b border-slate-150 flex flex-wrap items-center justify-between gap-4 text-xs">
                          <div className="flex flex-wrap gap-4 sm:gap-8">
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order Placed</span>
                              <p className="font-semibold text-slate-700 mt-0.5 flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total cost</span>
                              <p className="font-bold text-slate-900 mt-0.5">INR {order.totalAmount.toLocaleString()}</p>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order Code</span>
                              <p className="font-bold text-slate-700 mt-0.5 font-mono">{order.code}</p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDownloadInvoice(order)}
                            className="bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-slate-400" />
                            <span>Invoice PDF</span>
                          </button>
                        </div>

                        {/* Order Items */}
                        <div className="p-5 flex-grow space-y-4">
                          {order.items.map((item: any) => (
                            <div key={item.id} className="flex gap-4 items-center">
                              <div className="h-12 w-12 border rounded-lg bg-slate-50 overflow-hidden flex-shrink-0">
                                <img src={item.productImage} alt="" className="h-full w-full object-cover" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.productName}</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5">Qty {item.quantity} × INR {item.priceAtPurchase.toLocaleString()}</p>
                              </div>
                              
                              <Link
                                href={`/products/${item.productId.includes("-") ? "aura-studio-headphones" : item.productId}`} // Fallback simple redirect or link
                                className="text-[10px] font-bold text-indigo-600 hover:underline bg-indigo-50/50 border border-indigo-100/50 px-2.5 py-1 rounded"
                              >
                                Review Item
                              </Link>
                            </div>
                          ))}
                        </div>

                        {/* Dynamic Order Tracker progress bar */}
                        {order.status !== "Cancelled" ? (
                          <div className="bg-slate-50 border-t border-slate-100 p-5 space-y-4">
                            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              <span>Order tracking progress</span>
                              <span className="text-indigo-600 font-extrabold">{order.status}</span>
                            </div>

                            <div className="relative flex items-center justify-between">
                              {/* Horizontal lines */}
                              <div className="absolute inset-x-0 h-1 bg-slate-200 z-0" />
                              <div
                                className="absolute left-0 h-1 bg-indigo-600 z-0 transition-all duration-500"
                                style={{ width: `${(Math.max(0, progressIdx) / 4) * 100}%` }}
                              />

                              {/* Nodes */}
                              {["Pending", "Paid", "Processing", "Shipped", "Delivered"].map((st, i) => {
                                const active = i <= progressIdx;
                                return (
                                  <div key={st} className="flex flex-col items-center z-10 relative">
                                    <div
                                      className={`h-6 w-6 rounded-full flex items-center justify-center border-2 transition-all ${
                                        active
                                          ? "bg-indigo-600 border-indigo-600 text-white shadow"
                                          : "bg-white border-slate-200 text-slate-400"
                                      }`}
                                    >
                                      {active ? <CheckCircle className="h-3.5 w-3.5" /> : <Package className="h-3 w-3" />}
                                    </div>
                                    <span className={`text-[9px] font-semibold mt-1 bg-slate-50 px-1 rounded-md ${
                                      active ? "text-slate-900 font-bold" : "text-slate-400"
                                    }`}>
                                      {st}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                            {order.trackingNumber && (
                              <p className="text-[10px] text-slate-400 font-mono mt-2 text-center sm:text-left">
                                Courier tracking code: <strong>{order.trackingNumber}</strong>
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="bg-rose-50/20 border-t border-rose-100/30 p-4 text-center text-xs font-semibold text-rose-500">
                            This order was cancelled.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ADDRESS MANAGEMENT */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-800">My Shipping Addresses</h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="text-xs font-semibold text-indigo-600 border border-indigo-100 bg-indigo-50/50 px-3 py-1.5 rounded-xl hover:bg-indigo-50 transition-all cursor-pointer"
                  >
                    + Add Address
                  </button>
                )}
              </div>

              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 max-w-lg shadow-sm">
                  <h3 className="text-sm font-bold text-slate-800">New Address Details</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type</label>
                      <select
                        value={newAddr.label}
                        onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Office</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pin Code</label>
                      <input
                        type="text"
                        placeholder="560001"
                        required
                        value={newAddr.postalCode}
                        onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Street Address</label>
                    <input
                      type="text"
                      placeholder="Apartment, Street info..."
                      required
                      value={newAddr.street}
                      onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">City</label>
                      <input
                        type="text"
                        placeholder="Bengaluru"
                        required
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">State</label>
                      <input
                        type="text"
                        placeholder="Karnataka"
                        required
                        value={newAddr.state}
                        onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="bg-white border border-slate-200 text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addrLoading}
                      className="bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800"
                    >
                      Add Address
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative flex flex-col justify-between min-h-[140px]">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100/50 capitalize">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[9px] font-semibold text-slate-400 border px-1.5 py-0.5 rounded">Default</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-650 mt-3 leading-5">{addr.street}</p>
                      <p className="text-xs text-slate-450 mt-0.5 font-medium">{addr.city}, {addr.state} - {addr.postalCode}</p>
                    </div>

                    <div className="flex justify-end pt-3 mt-3 border-t border-slate-50">
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer"
                      >
                        Delete Card
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PROFILE MANAGEMENT */}
          {activeTab === "profile" && (
            <div className="space-y-6 max-w-lg bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-1">
                <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
                <span>Account Credentials</span>
              </h2>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">User Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Profile Avatar URL</label>
                  <input
                    type="text"
                    value={profileAvatar}
                    onChange={(e) => setProfileAvatar(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">New password (optional)</label>
                  <input
                    type="password"
                    placeholder="Enter to change password..."
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Save Account Updates
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
