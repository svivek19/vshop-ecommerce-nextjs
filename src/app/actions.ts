"use server";

import * as queries from "@/db/queries";
import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "@/auth";

// ==========================================
// AUTH ACTIONS
// ==========================================

export async function registerUser(data: any) {
  try {
    const existing = await queries.getUserByEmail(data.email);
    if (existing) {
      return { error: "A user with this email already exists." };
    }
    const user = await queries.createUser(data);
    return { success: true, user };
  } catch (error: any) {
    return { error: error.message || "Failed to register user." };
  }
}

export async function handleSignOut() {
  await signOut({ redirectTo: "/" });
}

// ==========================================
// ADMIN USER ACTIONS
// ==========================================

export async function blockUserAction(userId: string, blocked: boolean) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    await queries.blockUser(userId, blocked);
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to update user status." };
  }
}

export async function updateUserAction(id: string, data: any) {
  try {
    const user = await queries.updateUser(id, data);
    revalidatePath("/dashboard");
    revalidatePath("/admin/users");
    return user;
  } catch (error) {
    return null;
  }
}

// ==========================================
// CATEGORY ACTIONS
// ==========================================

export async function createCategoryAction(data: any) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const category = await queries.createCategory(data);
    revalidatePath("/admin/categories");
    return { success: true, category };
  } catch (error: any) {
    return { error: error.message || "Failed to create category." };
  }
}

export async function updateCategoryAction(id: string, data: any) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const category = await queries.updateCategory(id, data);
    revalidatePath("/admin/categories");
    return { success: true, category };
  } catch (error: any) {
    return { error: error.message || "Failed to update category." };
  }
}

export async function deleteCategoryAction(id: string) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    await queries.deleteCategory(id);
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete category." };
  }
}

// ==========================================
// PRODUCT ACTIONS
// ==========================================

export async function createProductAction(data: any) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const product = await queries.createProduct(data);
    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true, product };
  } catch (error: any) {
    return { error: error.message || "Failed to create product." };
  }
}

export async function updateProductAction(id: string, data: any) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const product = await queries.updateProduct(id, data);
    revalidatePath("/admin/products");
    revalidatePath(`/products/${product?.slug}`);
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true, product };
  } catch (error: any) {
    return { error: error.message || "Failed to update product." };
  }
}

export async function deleteProductAction(id: string) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    await queries.deleteProduct(id);
    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete product." };
  }
}

// ==========================================
// ADDRESS ACTIONS
// ==========================================

export async function createAddressAction(data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  try {
    const address = await queries.createAddress({
      ...data,
      userId: (session.user as any).id
    });
    revalidatePath("/dashboard");
    revalidatePath("/checkout");
    return { success: true, address };
  } catch (error: any) {
    return { error: error.message || "Failed to save address." };
  }
}

export async function deleteAddressAction(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  try {
    await queries.deleteAddress(id);
    revalidatePath("/dashboard");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete address." };
  }
}

// ==========================================
// COUPON ACTIONS
// ==========================================

export async function validateCouponAction(code: string) {
  try {
    const coupon = await queries.getCouponByCode(code);
    if (!coupon) return { error: "Invalid coupon code." };
    
    // Check expiry
    if (new Date(coupon.expiryDate).getTime() < Date.now()) {
      return { error: "Coupon has expired." };
    }
    
    // Check usage limits
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return { error: "Coupon usage limit reached." };
    }

    return { success: true, coupon: { code: coupon.code, type: coupon.type, value: coupon.value, id: coupon.id } };
  } catch (error: any) {
    return { error: "Failed to validate coupon." };
  }
}

export async function createCouponAction(data: any) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const coupon = await queries.createCoupon(data);
    revalidatePath("/admin/coupons");
    return { success: true, coupon };
  } catch (error: any) {
    return { error: error.message || "Failed to create coupon." };
  }
}

export async function deleteCouponAction(id: string) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    await queries.deleteCoupon(id);
    revalidatePath("/admin/coupons");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete coupon." };
  }
}

// ==========================================
// ORDER ACTIONS
// ==========================================

export async function createOrderAction(data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized. Please log in." };
  try {
    const order = await queries.createOrder({
      ...data,
      userId: (session.user as any).id
    });
    
    if (data.couponCode) {
      await queries.incrementCouponUsage(data.couponCode);
    }
    
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { success: true, order };
  } catch (error: any) {
    return { error: error.message || "Failed to place order." };
  }
}

export async function updateOrderStatusAction(orderId: string, status: any, trackingNumber?: string) {
  const session = await auth();
  if ((session?.user as any)?.role !== "admin") {
    return { error: "Unauthorized access." };
  }
  try {
    const order = await queries.updateOrderStatus(orderId, status, trackingNumber);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/dashboard");
    return { success: true, order };
  } catch (error: any) {
    return { error: error.message || "Failed to update order status." };
  }
}

export async function updateOrderPaymentAction(orderId: string, status: string, transactionId: string) {
  try {
    const order = await queries.updateOrderPayment(orderId, status, transactionId);
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    return { success: true, order };
  } catch (error: any) {
    return { error: error.message || "Failed to verify payment." };
  }
}

// ==========================================
// REVIEWS
// ==========================================

export async function createReviewAction(data: any) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };
  try {
    const review = await queries.createReview({
      ...data,
      userId: (session.user as any).id
    });
    revalidatePath(`/products/${data.productSlug}`);
    revalidatePath("/dashboard");
    return { success: true, review };
  } catch (error: any) {
    return { error: error.message || "Failed to submit review." };
  }
}

// ==========================================
// AI NATURAL LANGUAGE SEARCH PARSER (NLP)
// ==========================================

export async function parseAISearchAction(prompt: string) {
  if (!prompt || prompt.trim().length === 0) {
    return { error: "Please enter a valid search request." };
  }

  const queryClean = prompt.toLowerCase().trim();
  let category = "all";
  let maxPrice: number | undefined = undefined;
  let tags: string[] = [];
  let keywordQuery = "";

  // 1. Category extraction
  if (queryClean.includes("headphone") || queryClean.includes("earbud") || queryClean.includes("buds") || queryClean.includes("audio") || queryClean.includes("sound") || queryClean.includes("speaker")) {
    category = "audio";
  } else if (queryClean.includes("watch") || queryClean.includes("wearable") || queryClean.includes("fitness") || queryClean.includes("band")) {
    category = "wearables";
  } else if (queryClean.includes("phone") || queryClean.includes("laptop") || queryClean.includes("tablet") || queryClean.includes("screen") || queryClean.includes("devices") || queryClean.includes("notebook") || queryClean.includes("computer")) {
    category = "devices";
  } else if (queryClean.includes("case") || queryClean.includes("sleeve") || queryClean.includes("dock") || queryClean.includes("charger") || queryClean.includes("accessories") || queryClean.includes("mag-safe") || queryClean.includes("stand")) {
    category = "accessories";
  }

  // 2. Price extraction (looks for "under ₹3000", "below 10000", "< 5000", "under 1500", etc.)
  const priceRegexes = [
    /(?:under|below|less than|within|max|budget of|₹|\$)\s*([\d,]+)/,
    /(\d+)\s*(?:rupees|inr|usd|bucks|or less)/
  ];

  for (const regex of priceRegexes) {
    const match = queryClean.match(regex);
    if (match && match[1]) {
      const parsedPrice = parseInt(match[1].replace(/,/g, ""), 10);
      if (!isNaN(parsedPrice) && parsedPrice > 0) {
        maxPrice = parsedPrice;
        break;
      }
    }
  }

  // 3. Tag extraction
  const supportedTags = ["wireless", "anc", "charger", "magsafe", "fitness", "waterproof", "oled", "camera", "leather", "minimal", "ssd", "featured"];
  supportedTags.forEach(t => {
    if (queryClean.includes(t)) {
      tags.push(t);
    }
  });

  // 4. Keyword Query extraction - strip grammatical connectors and patterns
  let queryText = queryClean
    .replace(/(show me|search for|find me|looking for|i want|products?|items?)/g, "")
    .replace(/(under|below|less than|within|budget of|₹|\$)\s*([\d,]+)/g, "")
    .replace(/(\d+)\s*(?:rupees|inr|usd|bucks|or less)/g, "")
    .replace(/(audio|wearables?|devices?|accessories?)/g, "")
    .trim();

  // Strip common tags to avoid repeating
  supportedTags.forEach(t => {
    queryText = queryText.replace(new RegExp(`\\b${t}\\b`, "g"), "");
  });

  keywordQuery = queryText.replace(/\s+/g, " ").trim();

  // Run search query in database
  const filters: any = {
    category,
    maxPrice,
    query: keywordQuery || undefined
  };

  try {
    let results = await queries.getProducts(filters);
    
    // Additional filtering based on tags in code if needed
    if (tags.length > 0) {
      results = results.filter((p: any) => tags.every(t => p.tags.includes(t)));
    }

    return {
      success: true,
      parsedQuery: {
        category,
        maxPrice,
        tags,
        keyword: keywordQuery
      },
      resultsCount: results.length,
      results
    };
  } catch (e: any) {
    return { error: "Failed to execute search query." };
  }
}
