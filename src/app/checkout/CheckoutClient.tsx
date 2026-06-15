"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useNotificationStore } from "@/store/notificationStore";
import { createOrderAction, createAddressAction } from "@/app/actions";
import { Check, ArrowRight, ArrowLeft, ShieldCheck, CreditCard, Landmark, Truck, Eye, QrCode } from "lucide-react";
import confetti from "canvas-confetti";

interface CheckoutClientProps {
  initialAddresses: any[];
}

export default function CheckoutClient({ initialAddresses }: CheckoutClientProps) {
  const router = useRouter();
  const { items, coupon, getTotals, clearCart } = useCartStore();
  const { addToast } = useNotificationStore();

  // Step state: 1 = Address, 2 = Shipping, 3 = Payment & Review, 4 = Gateway Simulation
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Address State
  const [addresses, setAddresses] = useState(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(
    initialAddresses.find((a) => a.isDefault)?.id || initialAddresses[0]?.id || ""
  );
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  // Shipping State
  const [shippingMethod, setShippingMethod] = useState("Standard Shipping");
  const [shippingCost, setShippingCost] = useState(0);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState("UPI_QR"); // COD, UPI_QR, PhonePe

  // Active Sim Timer
  const [simTimer, setSimTimer] = useState(180);
  const [orderInProgress, setOrderInProgress] = useState<any>(null);

  useEffect(() => {
    if (items.length === 0 && step < 4) {
      router.push("/cart");
    }
  }, [items, step, router]);

  // UPI Countdown timer hook
  useEffect(() => {
    if (step === 4 && paymentMethod === "UPI_QR" && simTimer > 0) {
      const interval = setInterval(() => {
        setSimTimer((t) => t - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, paymentMethod, simTimer]);

  const totals = getTotals();
  const netTotal = totals.total + shippingCost;

  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.postalCode) {
      addToast("Please fill all address details.", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await createAddressAction(newAddress);
      if (res.error) {
        addToast(res.error, "error");
      } else if (res.address) {
        setAddresses((prev) => [...prev, res.address]);
        setSelectedAddressId(res.address.id);
        setShowNewAddressForm(false);
        addToast("New shipping address saved!", "success");
      }
    } catch (err) {
      addToast("Failed to save address.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectShipping = (method: string, cost: number) => {
    setShippingMethod(method);
    setShippingCost(cost);
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      // Assemble order contents
      const orderPayload = {
        addressId: selectedAddressId,
        couponId: coupon?.id || null,
        couponCode: coupon?.code || null,
        shippingMethod,
        paymentMethod,
        totalAmount: netTotal,
        discountAmount: totals.discount,
        items: items.map((it) => ({
          productId: it.id,
          quantity: it.quantity,
          priceAtPurchase: it.price * (1 - it.discountPercentage / 100),
        })),
      };

      const res = await createOrderAction(orderPayload);
      if (res.error) {
        addToast(res.error, "error");
      } else if (res.order) {
        setOrderInProgress(res.order);
        if (paymentMethod === "COD") {
          // COD completes immediately with pending payment
          triggerSuccessConfetti();
        } else {
          // Open UPI/PhonePe simulator
          setStep(4);
        }
      }
    } catch (err) {
      addToast("Failed to register order.", "error");
    } finally {
      setLoading(false);
    }
  };

  const triggerSuccessConfetti = () => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });
    addToast("Congratulations! Order placed successfully.", "success");
    clearCart();
    setTimeout(() => {
      router.push("/dashboard");
    }, 1500);
  };

  const handleSimulatePaymentSuccess = async () => {
    if (!orderInProgress) return;
    setLoading(true);
    try {
      const txId = `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;
      const res = await fetch(`/api/checkout/verify?orderId=${orderInProgress.id}&status=Paid&txId=${txId}`, {
        method: "POST"
      });
      const data = await res.json();
      if (data.success) {
        triggerSuccessConfetti();
      } else {
        addToast("Payment verification failed.", "error");
      }
    } catch (e) {
      addToast("Simulator connection failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePaymentCancel = () => {
    addToast("Payment authorization was declined.", "info");
    router.push("/dashboard");
  };

  const formatTimer = (sec: number) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${min}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow animate-fade-in select-none">
      
      {/* Checkout Progress Stepper (Hidden on Simulator) */}
      {step < 4 && (
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-8">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setStep(1)}
              className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step >= 1 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
              }`}
            >
              1
            </button>
            <span className={`text-xs font-semibold ${step >= 1 ? "text-slate-900" : "text-slate-400"}`}>Shipping</span>
            
            <div className="h-px w-6 sm:w-10 bg-slate-200" />
            
            <button
              onClick={() => step > 1 && setStep(2)}
              className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step >= 2 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
              }`}
            >
              2
            </button>
            <span className={`text-xs font-semibold ${step >= 2 ? "text-slate-900" : "text-slate-400"}`}>Method</span>
            
            <div className="h-px w-6 sm:w-10 bg-slate-200" />
            
            <button
              onClick={() => step > 2 && setStep(3)}
              className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step >= 3 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
              }`}
            >
              3
            </button>
            <span className={`text-xs font-semibold ${step >= 3 ? "text-slate-900" : "text-slate-400"}`}>Review</span>
          </div>

          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Secure Checkout</span>
        </div>
      )}

      {/* STEP 1: ADDRESS DETAILS */}
      {step === 1 && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Choose Shipping Address</h2>

          {addresses.length > 0 && !showNewAddressForm && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`border rounded-2xl p-4 cursor-pointer hover:shadow-sm transition-all relative ${
                    selectedAddressId === addr.id
                      ? "border-indigo-600 bg-indigo-50/10"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 capitalize bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{addr.label}</span>
                    {selectedAddressId === addr.id && (
                      <span className="h-5 w-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px]">✓</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-3 leading-5">{addr.street}</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">{addr.city}, {addr.state} - {addr.postalCode}</p>
                </div>
              ))}
            </div>
          )}

          {showNewAddressForm ? (
            <form onSubmit={handleAddNewAddress} className="bg-white border border-slate-200/60 rounded-3xl p-5 space-y-4 max-w-lg">
              <h3 className="text-sm font-bold text-slate-800">Add New Address</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Address Type</label>
                  <select
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                  >
                    <option value="Home">Home Address</option>
                    <option value="Work">Office/Work</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Postal Pin Code</label>
                  <input
                    type="text"
                    placeholder="560001"
                    required
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Street Details</label>
                <input
                  type="text"
                  placeholder="Apartment, building, street, landmark..."
                  required
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">City</label>
                  <input
                    type="text"
                    placeholder="Bengaluru"
                    required
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">State</label>
                  <input
                    type="text"
                    placeholder="Karnataka"
                    required
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(false)}
                  className="bg-white border border-slate-200 text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800 cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowNewAddressForm(true)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-white border border-dashed border-slate-200 hover:border-indigo-200 rounded-2xl px-5 py-4 w-full text-center cursor-pointer transition-colors"
            >
              + Add A New Shipping Address
            </button>
          )}

          {addresses.length > 0 && !showNewAddressForm && (
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(2)}
                disabled={!selectedAddressId}
                className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-xs px-6 py-3 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Continue to Shipping</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: SHIPPING METHODS */}
      {step === 2 && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Choose Shipping Speed</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div
              onClick={() => handleSelectShipping("Standard Shipping", 0)}
              className={`border rounded-2xl p-5 cursor-pointer hover:shadow-sm transition-all flex items-start gap-4 ${
                shippingMethod === "Standard Shipping"
                  ? "border-indigo-600 bg-indigo-50/10"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="mt-0.5 p-2.5 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
                <Truck className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800">Standard Delivery</h4>
                <p className="text-xs text-slate-400 mt-1">Delivered within 3-5 business days.</p>
                <span className="text-xs font-bold text-emerald-600 block mt-2">FREE SHIPPING</span>
              </div>
            </div>

            <div
              onClick={() => handleSelectShipping("Express Courier", 250)}
              className={`border rounded-2xl p-5 cursor-pointer hover:shadow-sm transition-all flex items-start gap-4 ${
                shippingMethod === "Express Courier"
                  ? "border-indigo-600 bg-indigo-50/10"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="mt-0.5 p-2.5 bg-indigo-50/50 rounded-xl text-indigo-600 border border-indigo-100/50">
                <Truck className="h-5 w-5 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800">Express Courier Air</h4>
                <p className="text-xs text-slate-400 mt-1">Priority handling. Delivered within 24-48 hours.</p>
                <span className="text-xs font-extrabold text-indigo-600 block mt-2">INR 250</span>
              </div>
            </div>

          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setStep(1)}
              className="bg-white border border-slate-200 text-slate-500 font-semibold text-xs px-5 py-3 rounded-xl flex items-center gap-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PAYMENT METHOD & REVIEW */}
      {step === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Payment & billing options */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-lg font-bold text-slate-900">Configure Payment</h2>

            <div className="flex flex-col gap-3">
              
              {/* UPI QR */}
              <div
                onClick={() => setPaymentMethod("UPI_QR")}
                className={`border rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-sm transition-all relative ${
                  paymentMethod === "UPI_QR" ? "border-indigo-600 bg-indigo-50/10" : "border-slate-200"
                }`}
              >
                <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                  <QrCode className="h-5 w-5" />
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-slate-800">Simulated UPI QR Scan</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Scans standard intent QR to simulate fast mock payments.</p>
                </div>
                {paymentMethod === "UPI_QR" && (
                  <span className="h-5 w-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px]">✓</span>
                )}
              </div>

              {/* PhonePe simulator */}
              <div
                onClick={() => setPaymentMethod("PhonePe")}
                className={`border rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-sm transition-all relative ${
                  paymentMethod === "PhonePe" ? "border-indigo-600 bg-indigo-50/10" : "border-slate-200"
                }`}
              >
                <div className="h-10 w-10 bg-violet-50 border border-violet-100 rounded-xl flex items-center justify-center text-violet-600">
                  <Landmark className="h-5 w-5" />
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-slate-800">PhonePe payment links</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Launches external PhonePe web simulator to authorize transaction.</p>
                </div>
                {paymentMethod === "PhonePe" && (
                  <span className="h-5 w-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px]">✓</span>
                )}
              </div>

              {/* Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod("COD")}
                className={`border rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-sm transition-all relative ${
                  paymentMethod === "COD" ? "border-indigo-600 bg-indigo-50/10" : "border-slate-200"
                }`}
              >
                <div className="h-10 w-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-slate-800">Cash on Delivery (COD)</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Pay in cash on physical item delivery to your address.</p>
                </div>
                {paymentMethod === "COD" && (
                  <span className="h-5 w-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px]">✓</span>
                )}
              </div>

            </div>

            <div className="flex gap-2 pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(2)}
                className="bg-white border border-slate-200 text-slate-500 font-semibold text-xs px-5 py-3 rounded-xl flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            </div>
          </div>

          {/* Right Summary column */}
          <div className="lg:col-span-1 space-y-6 bg-slate-50/50 border border-slate-100 p-5 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
              <span>Review Details</span>
            </h3>

            <div className="space-y-4 max-h-48 overflow-y-auto pr-1">
              {items.map((it) => (
                <div key={it.id} className="flex gap-3 text-xs">
                  <div className="h-10 w-10 bg-white border rounded overflow-hidden flex-shrink-0">
                    <img src={itemImage(it)} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800 truncate">{it.name}</p>
                    <p className="text-slate-400 mt-0.5">Qty {it.quantity} × INR {((it.price * (1 - it.discountPercentage / 100))).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200/50 pt-4 space-y-2.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>INR {totals.subtotal.toLocaleString()}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-rose-500">
                  <span>Coupon Discount</span>
                  <span>- INR {totals.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping cost</span>
                <span>{shippingCost > 0 ? `INR ${shippingCost.toLocaleString()}` : "FREE"}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200/50 pt-3 text-sm">
                <span>Total net amount</span>
                <span>INR {netTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 text-xs cursor-pointer"
            >
              <span>Place Order & Pay</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      )}

      {/* STEP 4: GATEWAY SIMULATIONS (UPI OR PHONEPE) */}
      {step === 4 && (
        <div className="max-w-md mx-auto py-4 select-none">
          
          {/* UPI QR Code Simulator */}
          {paymentMethod === "UPI_QR" && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xl text-center space-y-6 relative overflow-hidden animate-slide-up">
              
              {/* Simulator Header */}
              <div className="space-y-1.5 bg-indigo-50/50 border border-indigo-100/50 p-4 rounded-2xl">
                <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block">Unified Payments Intent (UPI)</span>
                <h3 className="text-base font-extrabold text-slate-900">Scan & Simulate Success</h3>
                <p className="text-[11px] text-slate-500">Scan intent code or tap button to mock verify payment status.</p>
              </div>

              {/* Dummy QR canvas */}
              <div className="h-56 w-56 mx-auto bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center relative p-3 shadow-inner">
                <div className="h-full w-full bg-slate-100/50 rounded-xl flex items-center justify-center text-slate-400 font-mono text-xs flex-col gap-2">
                  <QrCode className="h-20 w-20 text-indigo-600/20" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Aura Merchant QR</span>
                </div>
                {/* Simulated Overlay */}
                <div className="absolute inset-0 bg-transparent flex items-center justify-center" />
              </div>

              {/* Amount and Timer */}
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-medium">AMOUNT REQUESTED</p>
                <p className="text-2xl font-black text-slate-900 font-mono">INR {netTotal.toLocaleString()}</p>
                <div className="text-xs font-bold text-slate-400 pt-2 flex items-center justify-center gap-1.5">
                  <span className="h-2 w-2 bg-indigo-600 rounded-full animate-ping" />
                  <span>Intent timer expires in: <strong className="text-slate-800 font-mono">{formatTimer(simTimer)}</strong></span>
                </div>
              </div>

              {/* Confirm simulated transaction */}
              <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={handleSimulatePaymentSuccess}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-1 text-xs shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  Simulate Payment Success
                </button>
                <button
                  onClick={handleSimulatePaymentCancel}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 py-2.5 transition-colors cursor-pointer"
                >
                  Decline transaction
                </button>
              </div>
            </div>
          )}

          {/* PhonePe Redirect Overlay Simulator */}
          {paymentMethod === "PhonePe" && (
            <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden animate-slide-up">
              
              {/* PhonePe simulated logo header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-8 w-8 bg-violet-600 text-white rounded-xl flex items-center justify-center font-bold tracking-tight text-xs font-sans">PP</span>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-100 tracking-tight">PhonePe Secure Gateway</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Redirect URL: api.phonepe.com/pay</p>
                  </div>
                </div>
                <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-md border border-emerald-500/20">Active Session</span>
              </div>

              {/* Details grid */}
              <div className="bg-slate-950 border border-slate-800/60 p-4 rounded-2xl text-xs space-y-3 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Merchant account</span>
                  <span className="text-slate-100">AURA STORE INC</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Payment reference</span>
                  <span className="text-slate-100">REF-{orderInProgress?.code?.split('-')?.[1]}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Billing currency</span>
                  <span className="text-slate-100">INR (Indian Rupee)</span>
                </div>
                <div className="flex justify-between text-slate-350 border-t border-slate-800/80 pt-3 text-sm font-bold">
                  <span>Billing Amount</span>
                  <span className="text-white text-base font-black">INR {netTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={handleSimulatePaymentSuccess}
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-xl transition-all text-xs shadow-md shadow-violet-600/10 cursor-pointer"
                >
                  Authorize PhonePe Payment Link
                </button>
                <button
                  onClick={handleSimulatePaymentCancel}
                  className="w-full bg-transparent hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold py-3 rounded-xl transition-all cursor-pointer"
                >
                  Decline payment authorization
                </button>
              </div>

              <div className="text-[10px] text-slate-500 text-center leading-4 pt-2">
                By clicking Authorize, you verify a mock PhonePe transaction and redirect to checkout success hooks.
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

// helper image retrieval
function itemImage(item: any) {
  return item.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800";
}
