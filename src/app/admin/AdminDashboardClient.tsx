"use client";

import { useState } from "react";
import { exportToCSV } from "@/utils/csvExporter";
import { useNotificationStore } from "@/store/notificationStore";
import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  createCategoryAction,
  deleteCategoryAction,
  updateOrderStatusAction,
  blockUserAction,
  createCouponAction,
  deleteCouponAction
} from "@/app/actions";
import {
  Users,
  DollarSign,
  ShoppingBag,
  Layers,
  ArrowDownToLine,
  Trash2,
  Edit,
  TrendingUp,
  AlertCircle,
  Truck,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  Plus,
  Bookmark,
  Activity,
  UserX
} from "lucide-react";

interface AdminDashboardClientProps {
  analytics: {
    totalUsers: number;
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
  };
  salesTrend: any[];
  products: any[];
  categories: any[];
  orders: any[];
  users: any[];
  coupons: any[];
  logs: any[];
}

export default function AdminDashboardClient({
  analytics,
  salesTrend,
  products: initialProducts,
  categories: initialCategories,
  orders: initialOrders,
  users: initialUsers,
  coupons: initialCoupons,
  logs
}: AdminDashboardClientProps) {
  const { addToast } = useNotificationStore();
  const [activeTab, setActiveTab] = useState("overview"); // overview, products, categories, orders, coupons, users

  // Lists state
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [orders, setOrders] = useState(initialOrders);
  const [users, setUsers] = useState(initialUsers);
  const [coupons, setCoupons] = useState(initialCoupons);

  // Forms Dialog States
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productPayload, setProductPayload] = useState({
    name: "",
    price: "",
    discountPercentage: "0",
    stock: "10",
    categoryId: "",
    featured: false,
    description: "",
    tags: "",
    images: ""
  });

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [catPayload, setCatPayload] = useState({ name: "", description: "", image: "" });

  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponPayload, setCouponPayload] = useState({
    code: "",
    type: "percentage",
    value: "",
    expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    usageLimit: "100"
  });

  // Track state transition loads
  const [loading, setLoading] = useState(false);

  // ==========================================
  // PRODUCTS CRUD
  // ==========================================
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productPayload.name || !productPayload.price || !productPayload.description) {
      addToast("Please fill in name, price, and description.", "error");
      return;
    }

    setLoading(true);
    const tagsArr = productPayload.tags ? productPayload.tags.split(",").map(t => t.trim()) : [];
    const imgsArr = productPayload.images ? productPayload.images.split(",").map(i => i.trim()) : [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"
    ];

    const data = {
      ...productPayload,
      tags: tagsArr,
      images: imgsArr,
      price: Number(productPayload.price),
      discountPercentage: Number(productPayload.discountPercentage),
      stock: Number(productPayload.stock)
    };

    try {
      if (editingProduct) {
        const res = await updateProductAction(editingProduct.id, data);
        if (res.success && res.product) {
          setProducts(prev => prev.map(p => p.id === editingProduct.id ? res.product : p));
          addToast("Product updated successfully!", "success");
          closeProductModal();
        }
      } else {
        const res = await createProductAction(data);
        if (res.success && res.product) {
          setProducts(prev => [res.product, ...prev]);
          addToast("Product created successfully!", "success");
          closeProductModal();
        }
      }
    } catch (err) {
      addToast("Failed to save product.", "error");
    } finally {
      setLoading(false);
    }
  };

  const editProduct = (p: any) => {
    setEditingProduct(p);
    setProductPayload({
      name: p.name,
      price: String(p.price),
      discountPercentage: String(p.discountPercentage),
      stock: String(p.stock),
      categoryId: p.categoryId || "",
      featured: !!p.featured,
      description: p.description,
      tags: p.tags ? p.tags.join(",") : "",
      images: p.images ? p.images.join(",") : ""
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const res = await deleteProductAction(id);
      if (res.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
        addToast("Product deleted successfully.", "info");
      }
    } catch (e) {
      addToast("Failed to delete product.", "error");
    }
  };

  const closeProductModal = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    setProductPayload({
      name: "",
      price: "",
      discountPercentage: "0",
      stock: "10",
      categoryId: "",
      featured: false,
      description: "",
      tags: "",
      images: ""
    });
  };

  // ==========================================
  // CATEGORIES CRUD
  // ==========================================
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catPayload.name) return;

    setLoading(true);
    try {
      const res = await createCategoryAction(catPayload);
      if (res.success && res.category) {
        setCategories(prev => [...prev, res.category]);
        addToast("Category created successfully!", "success");
        setShowCategoryForm(false);
        setCatPayload({ name: "", description: "", image: "" });
      }
    } catch (e) {
      addToast("Failed to save category.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      const res = await deleteCategoryAction(id);
      if (res.success) {
        setCategories(prev => prev.filter(c => c.id !== id));
        addToast("Category removed.", "info");
      }
    } catch (e) {
      addToast("Failed to delete category.", "error");
    }
  };

  // ==========================================
  // ORDER CMS UPDATES
  // ==========================================
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    let tracking = "";
    if (status === "Shipped") {
      tracking = `TRK-${Math.floor(100000 + Math.random() * 900000)}`;
    }

    try {
      const res = await updateOrderStatusAction(orderId, status, tracking || undefined);
      if (res.success && res.order) {
        setOrders(prev => prev.map(o => o.id === orderId ? res.order : o));
        addToast(`Order transitioned to ${status}!`, "success");
      }
    } catch (e) {
      addToast("Failed to transition status.", "error");
    }
  };

  // ==========================================
  // VOUCHER COUPON ENGINE
  // ==========================================
  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponPayload.code || !couponPayload.value) return;

    setLoading(true);
    try {
      const res = await createCouponAction(couponPayload);
      if (res.success && res.coupon) {
        setCoupons(prev => [res.coupon, ...prev]);
        addToast(`Coupon Code "${res.coupon.code}" active!`, "success");
        setShowCouponForm(false);
        setCouponPayload({
          code: "",
          type: "percentage",
          value: "",
          expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          usageLimit: "100"
        });
      }
    } catch (e) {
      addToast("Failed to register coupon.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCoupon = async (id: string, code: string) => {
    try {
      const res = await deleteCouponAction(id);
      if (res.success) {
        setCoupons(prev => prev.filter(c => c.id !== id));
        addToast(`Coupon "${code}" deleted.`, "info");
      }
    } catch (e) {
      addToast("Failed to remove coupon.", "error");
    }
  };

  // ==========================================
  // USERS CRM MANAGEMENT
  // ==========================================
  const handleToggleBlockUser = async (userId: string, currentStatus: string) => {
    const isBlocking = currentStatus === "active";
    try {
      const res = await blockUserAction(userId, isBlocking);
      if (res.success) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: isBlocking ? "blocked" : "active" } : u));
        addToast(isBlocking ? "Customer has been BLOCKED." : "Customer has been restored.", "info");
      }
    } catch (e) {
      addToast("Failed to block user.", "error");
    }
  };

  // ==========================================
  // CSV DATA EXPORT CMS
  // ==========================================
  const handleExportCSV = (type: "orders" | "users" | "sales") => {
    if (type === "orders") {
      const headers = ["id", "code", "status", "totalAmount", "discountAmount", "shippingMethod", "trackingNumber", "createdAt"];
      const data = orders.map(o => ({
        ...o,
        totalAmount: String(o.totalAmount),
        discountAmount: String(o.discountAmount),
      }));
      exportToCSV(data, headers, `aura_orders_report_${Date.now()}`);
      addToast("Orders report CSV exported!", "success");
    } else if (type === "users") {
      const headers = ["id", "name", "email", "role", "status", "createdAt"];
      exportToCSV(users, headers, `aura_users_crm_${Date.now()}`);
      addToast("Users CRM CSV exported!", "success");
    } else {
      const headers = ["name", "sales", "revenue", "orders"];
      exportToCSV(salesTrend, headers, `aura_sales_trends_${Date.now()}`);
      addToast("Sales trends data CSV exported!", "success");
    }
  };

  // ==========================================
  // DYNAMIC SVG sales/revenue analytics chart (inspired by Stripe)
  // ==========================================
  const maxRevenueVal = Math.max(...salesTrend.map(s => s.revenue), 1000);
  const chartHeight = 120;
  const chartWidth = 500;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow animate-fade-in select-none">
      
      {/* Top Header Controls bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-150 pb-5 mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="h-6 w-6 bg-slate-900 rounded-lg flex items-center justify-center text-white text-[9px] font-black font-mono">ADM</span>
            Aura Admin Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage stock inventory, process buyer payments, create coupon codes, and view sales metrics.</p>
        </div>
        
        {/* CSV export shortcut button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV("orders")}
            className="bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
            <span>Export Orders</span>
          </button>
        </div>
      </div>

      {/* Main Grid with Sidebar Nav */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-3.5 rounded-2xl space-y-1 shadow-sm">
          {[
            { id: "overview", label: "Dashboard Metrics", icon: TrendingUp },
            { id: "products", label: "Products CRUD", icon: ShoppingBag },
            { id: "categories", label: "Categories CMS", icon: Layers },
            { id: "orders", label: "Orders Manager", icon: Truck },
            { id: "coupons", label: "Coupon Vouchers", icon: Bookmark },
            { id: "users", label: "Users & Security", icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === tab.id ? "bg-slate-900 text-white shadow" : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* TAB 1: OVERVIEW & ANALYTICS */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Revenue", val: `INR ${analytics.totalRevenue.toLocaleString()}`, color: "text-emerald-500", icon: DollarSign },
                  { label: "Sales Orders", val: analytics.totalOrders, color: "text-indigo-500", icon: Truck },
                  { label: "Active Users", val: analytics.totalUsers, color: "text-violet-500", icon: Users },
                  { label: "Products Listed", val: analytics.totalProducts, color: "text-amber-500", icon: ShoppingBag }
                ].map(card => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex items-start gap-3 justify-between">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{card.label}</span>
                        <p className="text-base sm:text-lg font-black text-slate-900 mt-2 truncate">{card.val}</p>
                      </div>
                      <div className={`p-2 bg-slate-50 border border-slate-100 rounded-xl ${card.color}`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stripe-style SVG Line & Bar Sales Chart */}
              <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4 mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Monthly Sales Trends</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Visualization of order rates and net revenue.</p>
                  </div>
                  
                  <button
                    onClick={() => handleExportCSV("sales")}
                    className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <ArrowDownToLine className="h-3 w-3" />
                    <span>Download data CSV</span>
                  </button>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full h-44 select-none font-mono"
                  >
                    {/* Grid lines */}
                    <line x1="0" y1={chartHeight - 20} x2={chartWidth} y2={chartHeight - 20} stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="20" x2={chartWidth} y2="20" stroke="#f8fafc" strokeWidth="1" />
                    
                    {/* Bars and points */}
                    {salesTrend.map((s, idx) => {
                      const stepX = chartWidth / (salesTrend.length || 1);
                      const x = stepX * idx + stepX / 2;
                      const barValHeight = (s.revenue / maxRevenueVal) * (chartHeight - 40);
                      const y = chartHeight - 20 - barValHeight;

                      return (
                        <g key={`chart-pt-${idx}`}>
                          {/* Revenue Bar */}
                          <rect
                            x={x - 12}
                            y={y}
                            width="24"
                            height={Math.max(2, barValHeight)}
                            rx="5"
                            className="fill-indigo-600/10 hover:fill-indigo-600/25 transition-colors cursor-pointer"
                          />
                          
                          {/* Active point indicator */}
                          <circle cx={x} cy={y} r="3.5" className="fill-indigo-600" />

                          {/* Line connectors */}
                          {idx < salesTrend.length - 1 && (() => {
                            const nextY = chartHeight - 20 - ((salesTrend[idx + 1].revenue / maxRevenueVal) * (chartHeight - 40));
                            const nextX = stepX * (idx + 1) + stepX / 2;
                            return (
                              <line
                                x1={x}
                                y1={y}
                                x2={nextX}
                                y2={nextY}
                                stroke="#4f46e5"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            );
                          })()}

                          {/* Labels */}
                          <text
                            x={x}
                            y={chartHeight - 4}
                            textAnchor="middle"
                            fontSize="8"
                            className="fill-slate-400 font-semibold"
                          >
                            {s.name}
                          </text>
                          
                          <text
                            x={x}
                            y={y - 5}
                            textAnchor="middle"
                            fontSize="8"
                            className="fill-slate-800 font-bold"
                          >
                            ₹{Math.round(s.revenue / 1000)}k
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Activity Logs (CRM Security tracking) */}
              <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-50 pb-3 mb-4 flex items-center gap-1.5">
                  <Activity className="h-4.5 w-4.5 text-indigo-600" />
                  <span>CRM System Activity Logs</span>
                </h3>

                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {logs.map((log) => (
                    <div key={log.id} className="flex items-start justify-between gap-4 p-2.5 rounded-xl bg-slate-50 border border-slate-50 text-[11px]">
                      <div className="min-w-0">
                        <span className="font-bold text-slate-700 bg-white border border-slate-100 rounded px-1.5 py-0.5">{log.action}</span>
                        <p className="text-slate-500 mt-1 leading-4">{log.details}</p>
                      </div>
                      <div className="text-right text-slate-400 flex-shrink-0 font-mono text-[9px]">
                        <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: PRODUCTS CRUD LIST */}
          {activeTab === "products" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-850">Catalog Products list</h2>
                <button
                  onClick={() => setShowProductForm(true)}
                  className="text-xs font-semibold bg-slate-900 text-white px-3 py-1.5 rounded-xl hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create product</span>
                </button>
              </div>

              {/* Product Creator Form Modal */}
              {showProductForm && (
                <form onSubmit={handleProductSubmit} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 max-w-xl shadow-md">
                  <h3 className="text-sm font-bold text-slate-800">{editingProduct ? "Update Product Details" : "Create New Catalog Product"}</h3>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Name</label>
                      <input
                        type="text"
                        placeholder="Aura Charger"
                        required
                        value={productPayload.name}
                        onChange={(e) => setProductPayload({ ...productPayload, name: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                      <select
                        value={productPayload.categoryId}
                        onChange={(e) => setProductPayload({ ...productPayload, categoryId: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      >
                        <option value="">Select Category...</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Price (INR)</label>
                      <input
                        type="number"
                        placeholder="2999"
                        required
                        value={productPayload.price}
                        onChange={(e) => setProductPayload({ ...productPayload, price: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Discount (%)</label>
                      <input
                        type="number"
                        placeholder="10"
                        value={productPayload.discountPercentage}
                        onChange={(e) => setProductPayload({ ...productPayload, discountPercentage: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock</label>
                      <input
                        type="number"
                        placeholder="10"
                        value={productPayload.stock}
                        onChange={(e) => setProductPayload({ ...productPayload, stock: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Images (Comma-separated URLs)</label>
                    <input
                      type="text"
                      placeholder="https://image1.com, https://image2.com..."
                      value={productPayload.images}
                      onChange={(e) => setProductPayload({ ...productPayload, images: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                    <textarea
                      placeholder="Enter specifications details..."
                      rows={3}
                      required
                      value={productPayload.description}
                      onChange={(e) => setProductPayload({ ...productPayload, description: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs p-3 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tags (Comma-separated)</label>
                    <input
                      type="text"
                      placeholder="wireless, premium, charger..."
                      value={productPayload.tags}
                      onChange={(e) => setProductPayload({ ...productPayload, tags: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="feat"
                      checked={productPayload.featured}
                      onChange={(e) => setProductPayload({ ...productPayload, featured: e.target.checked })}
                      className="accent-indigo-650"
                    />
                    <label htmlFor="feat" className="text-xs font-semibold text-slate-700 cursor-pointer">Mark as Featured Product</label>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={closeProductModal}
                      className="bg-white border border-slate-200 text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              )}

              {/* Products Table grid list */}
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-450 uppercase tracking-wider">
                      <th className="p-4">Product</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 flex items-center gap-3">
                          <div className="h-10 w-10 border bg-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={p.images?.[0]} alt="" className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 line-clamp-1">{p.name}</p>
                            <p className="text-[10px] text-indigo-600 mt-0.5 capitalize">{categories.find(c => c.id === p.categoryId)?.name || "Premium"}</p>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-semibold">INR {p.price.toLocaleString()}</td>
                        <td className="p-4">
                          {p.stock <= 5 ? (
                            <span className="flex items-center gap-1 text-amber-500 font-bold">
                              <AlertCircle className="h-3.5 w-3.5" />
                              <span>{p.stock} units</span>
                            </span>
                          ) : (
                            <span>{p.stock} units</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => editProduct(p)}
                              className="p-1.5 border border-slate-100 rounded-lg text-slate-450 hover:text-slate-800 bg-white hover:shadow-sm"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1.5 border border-slate-100 rounded-lg text-slate-450 hover:text-rose-500 bg-white hover:shadow-sm"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* TAB 3: CATEGORIES CMS */}
          {activeTab === "categories" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-850">Product Category Shelves</h2>
                {!showCategoryForm && (
                  <button
                    onClick={() => setShowCategoryForm(true)}
                    className="text-xs font-semibold bg-slate-900 text-white px-3 py-1.5 rounded-xl hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Category</span>
                  </button>
                )}
              </div>

              {showCategoryForm && (
                <form onSubmit={handleCategorySubmit} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 max-w-lg shadow-sm">
                  <h3 className="text-sm font-bold text-slate-800">Add Category Details</h3>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Name</label>
                    <input
                      type="text"
                      placeholder="Vibe Audio"
                      required
                      value={catPayload.name}
                      onChange={(e) => setCatPayload({ ...catPayload, name: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Banner Image URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com..."
                      value={catPayload.image}
                      onChange={(e) => setCatPayload({ ...catPayload, image: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                    <textarea
                      placeholder="Minimal catalog description..."
                      rows={2}
                      value={catPayload.description}
                      onChange={(e) => setCatPayload({ ...catPayload, description: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 text-xs p-3 rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCategoryForm(false)}
                      className="bg-white border border-slate-200 text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800"
                    >
                      Save Category
                    </button>
                  </div>
                </form>
              )}

              {/* Categories grid cards listing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((c) => (
                  <div key={c.id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-start gap-4 justify-between shadow-sm">
                    <div className="flex gap-3">
                      <div className="h-10 w-10 bg-slate-50 border rounded-lg overflow-hidden flex-shrink-0">
                        <img src={c.image} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{c.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{c.description || "Collection shelf"}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteCategory(c.id, c.name)}
                      className="p-1.5 border border-slate-100 rounded-lg text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 4: ORDERS CONTROL CMS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-850">Client Sales Orders</h2>
                <button
                  onClick={() => handleExportCSV("orders")}
                  className="text-xs font-semibold border border-slate-250 hover:bg-slate-50 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                  <span>Download Report</span>
                </button>
              </div>

              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
                    {/* Header info */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3 text-xs">
                      <div className="flex flex-wrap gap-4 sm:gap-6 font-semibold text-slate-500">
                        <span>Code: <strong className="text-slate-800 font-mono">{o.code}</strong></span>
                        <span>Date: <strong className="text-slate-800">{new Date(o.createdAt).toLocaleDateString()}</strong></span>
                        <span>Value: <strong className="text-slate-900">INR {o.totalAmount.toLocaleString()}</strong></span>
                        <span>Method: <strong className="text-slate-700 capitalize">{o.payment?.method || "COD"}</strong></span>
                      </div>

                      {/* Visual status pills */}
                      <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wider ${
                        o.status === "Delivered" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                        o.status === "Cancelled" ? "bg-rose-50 text-rose-500 border border-rose-100" :
                        "bg-indigo-50 text-indigo-600 border border-indigo-100"
                      }`}>
                        {o.status}
                      </span>
                    </div>

                    {/* Order Details items */}
                    <div className="space-y-2.5">
                      {o.items.map((item: any) => (
                        <div key={item.id} className="flex gap-3 text-xs">
                          <div className="h-8 w-8 rounded overflow-hidden bg-slate-50 border flex-shrink-0">
                            <img src={item.productImage} alt="" className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{item.productName}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Qty {item.quantity} × INR {item.priceAtPurchase.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Payment transaction details */}
                    {o.payment && (
                      <div className="bg-slate-50 border border-slate-50 p-3 rounded-2xl flex flex-wrap gap-4 text-[10px] font-mono text-slate-500">
                        <span>Payment Status: <strong className="text-slate-800">{o.payment.status}</strong></span>
                        {o.payment.transactionId && (
                          <span>Transaction reference ID: <strong className="text-slate-800">{o.payment.transactionId}</strong></span>
                        )}
                        <span>Total Paid: <strong className="text-slate-800">INR {o.payment.amount.toLocaleString()}</strong></span>
                      </div>
                    )}

                    {/* State controller transitions */}
                    {o.status !== "Cancelled" && o.status !== "Delivered" && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-50">
                        {o.status === "Pending" && (
                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, "Paid")}
                            className="bg-slate-900 hover:bg-slate-800 text-white text-[10.5px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Mark Paid</span>
                          </button>
                        )}
                        
                        {(o.status === "Paid" || o.status === "Pending") && (
                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, "Processing")}
                            className="bg-indigo-550 hover:bg-indigo-600 text-slate-700 text-[10.5px] font-semibold px-3 py-1.5 rounded-lg border border-indigo-150 flex items-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Process Order</span>
                          </button>
                        )}

                        {o.status === "Processing" && (
                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, "Shipped")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10.5px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>Ship order</span>
                          </button>
                        )}

                        {o.status === "Shipped" && (
                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, "Delivered")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Deliver Order</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Cancelled")}
                          className="text-rose-600 hover:bg-rose-50 text-[10.5px] font-semibold px-3 py-1.5 rounded-lg border border-rose-100 cursor-pointer flex items-center gap-1 ml-auto"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 5: COUPONS CONFIG CMS */}
          {activeTab === "coupons" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-850">Promo Vouchers list</h2>
                {!showCouponForm && (
                  <button
                    onClick={() => setShowCouponForm(true)}
                    className="text-xs font-semibold bg-slate-900 text-white px-3 py-1.5 rounded-xl hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create coupon</span>
                  </button>
                )}
              </div>

              {showCouponForm && (
                <form onSubmit={handleCouponSubmit} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 max-w-lg shadow-sm">
                  <h3 className="text-sm font-bold text-slate-800">New Coupon parameters</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Coupon Code</label>
                      <input
                        type="text"
                        placeholder="OFFER30"
                        required
                        value={couponPayload.code}
                        onChange={(e) => setCouponPayload({ ...couponPayload, code: e.target.value.toUpperCase() })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Discount Type</label>
                      <select
                        value={couponPayload.type}
                        onChange={(e) => setCouponPayload({ ...couponPayload, type: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Flat INR</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Discount Value</label>
                      <input
                        type="number"
                        placeholder="20"
                        required
                        value={couponPayload.value}
                        onChange={(e) => setCouponPayload({ ...couponPayload, value: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expiry Date</label>
                      <input
                        type="date"
                        required
                        value={couponPayload.expiryDate}
                        onChange={(e) => setCouponPayload({ ...couponPayload, expiryDate: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Usage Limit</label>
                      <input
                        type="number"
                        placeholder="50"
                        value={couponPayload.usageLimit}
                        onChange={(e) => setCouponPayload({ ...couponPayload, usageLimit: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCouponForm(false)}
                      className="bg-white border border-slate-200 text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800"
                    >
                      Add Coupon
                    </button>
                  </div>
                </form>
              )}

              {/* Coupons List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons.map((c) => (
                  <div key={c.id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-start justify-between shadow-sm">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 font-mono text-sm">{c.code}</span>
                        <span className="bg-indigo-50 text-indigo-600 text-[9px] font-bold px-1.5 py-0.5 rounded border border-indigo-100/30 capitalize">{c.type}</span>
                      </div>
                      <p className="text-slate-500 font-medium">Value: <strong className="text-slate-800">{c.type === "percentage" ? `${c.value}% Off` : `Flat INR ${c.value}`}</strong></p>
                      <p className="text-slate-400 text-[10px]">Used: <strong className="text-slate-700">{c.usageCount}</strong> / {c.usageLimit || "Unlimited"}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteCoupon(c.id, c.code)}
                      className="p-1.5 border border-slate-100 rounded-lg text-slate-455 hover:text-rose-500 bg-slate-50 hover:bg-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 6: USERS CONTROL PANEL */}
          {activeTab === "users" && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-850">Customer Registrations list</h2>
                <button
                  onClick={() => handleExportCSV("users")}
                  className="text-xs font-semibold border border-slate-250 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer hover:bg-slate-50"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                  <span>Export Users</span>
                </button>
              </div>

              {/* Users tables list */}
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-450 uppercase tracking-wider">
                      <th className="p-4">User</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Block Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-650 font-medium">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full overflow-hidden border bg-slate-50 flex-shrink-0">
                            <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "User")}`} alt="" className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{u.name}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                          </div>
                        </td>
                        <td className="p-4 capitalize">{u.role}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                            u.status === "active" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-500 border border-rose-100"
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {u.role !== "admin" ? (
                            <button
                              onClick={() => handleToggleBlockUser(u.id, u.status)}
                              className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
                                u.status === "active"
                                  ? "bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100"
                                  : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {u.status === "active" ? (
                                <span className="flex items-center gap-1"><UserX className="h-3.5 w-3.5" /> Block user</span>
                              ) : (
                                "Restore user"
                              )}
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic font-semibold">Protected Superadmin</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
