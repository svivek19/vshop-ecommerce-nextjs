import { db, isDbConfigured } from './index';
import * as schema from './schema';
import * as fallback from './fallback';
import { eq, and, desc, sql, lte, gte, like, or } from 'drizzle-orm';

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 9)}`;

// ==========================================
// USER QUERIES
// ==========================================

export async function getUserByEmail(email: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().users;
    const u = list.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    return u ? { ...u, password: u.passwordHash } : null;
  }
  const result = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  return result[0] || null;
}

export async function getUserById(id: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().users;
    const u = list.find(u => u.id === id) || null;
    return u ? { ...u, password: u.passwordHash } : null;
  }
  const result = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
  return result[0] || null;
}

export async function createUser(data: any) {
  const userId = data.id || generateId('user');
  const newUser = {
    id: userId,
    name: data.name,
    email: data.email.toLowerCase(),
    password: data.password || '', // fallback plain text for dev or hashed
    avatar: data.avatar || null,
    role: data.role || 'customer',
    status: 'active' as const,
    createdAt: new Date()
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    const fallbackUser: fallback.User = {
      ...newUser,
      passwordHash: newUser.password,
      createdAt: newUser.createdAt.toISOString()
    };
    state.users.push(fallbackUser);
    fallback.writeDB(state);
    fallback.addLog(userId, newUser.name, 'USER_REGISTERED', `User registered: ${newUser.email}`);
    return { ...fallbackUser, password: fallbackUser.passwordHash };
  }

  const result = await db.insert(schema.users).values(newUser).returning();
  await db.insert(schema.activityLogs).values({
    id: generateId('log'),
    userId: result[0].id,
    action: 'USER_REGISTERED',
    details: `User registered: ${result[0].email}`
  });
  return result[0];
}

export async function updateUser(id: string, data: any) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      state.users[idx] = {
        ...state.users[idx],
        name: data.name ?? state.users[idx].name,
        avatar: data.avatar ?? state.users[idx].avatar,
        role: data.role ?? state.users[idx].role,
        status: data.status ?? state.users[idx].status,
        passwordHash: data.password ?? state.users[idx].passwordHash
      };
      fallback.writeDB(state);
      fallback.addLog(id, state.users[idx].name, 'USER_UPDATED', `User details modified: ${id}`);
      return { ...state.users[idx], password: state.users[idx].passwordHash };
    }
    return null;
  }

  const result = await db.update(schema.users).set(data).where(eq(schema.users.id, id)).returning();
  return result[0] || null;
}

export async function blockUser(id: string, blocked: boolean) {
  const status = blocked ? 'blocked' : 'active';
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      state.users[idx].status = status;
      fallback.writeDB(state);
      fallback.addLog(id, state.users[idx].name, blocked ? 'USER_BLOCKED' : 'USER_UNBLOCKED', `Status updated to ${status}`);
      return { ...state.users[idx], password: state.users[idx].passwordHash };
    }
    return null;
  }
  const result = await db.update(schema.users).set({ status }).where(eq(schema.users.id, id)).returning();
  return result[0] || null;
}

export async function getUsers() {
  if (!isDbConfigured) {
    return fallback.readDB().users.map(u => ({ ...u, password: u.passwordHash }));
  }
  return await db.select().from(schema.users).orderBy(desc(schema.users.createdAt));
}

// ==========================================
// CATEGORY QUERIES
// ==========================================

export async function getCategories() {
  if (!isDbConfigured) {
    return fallback.readDB().categories;
  }
  return await db.select().from(schema.categories).orderBy(schema.categories.name);
}

export async function createCategory(data: any) {
  const categoryId = generateId('cat');
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const newCat = {
    id: categoryId,
    name: data.name,
    slug,
    description: data.description || null,
    image: data.image || null,
    createdAt: new Date()
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    const fbCat: fallback.Category = {
      ...newCat,
      description: newCat.description || '',
      image: newCat.image || '',
      createdAt: newCat.createdAt.toISOString()
    };
    state.categories.push(fbCat);
    fallback.writeDB(state);
    fallback.addLog(null, 'ADMIN', 'CATEGORY_CREATED', `Created category: ${newCat.name}`);
    return fbCat;
  }

  const result = await db.insert(schema.categories).values(newCat).returning();
  return result[0];
}

export async function updateCategory(id: string, data: any) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.categories.findIndex(c => c.id === id);
    if (idx !== -1) {
      state.categories[idx] = {
        ...state.categories[idx],
        name: data.name ?? state.categories[idx].name,
        slug: data.slug ?? state.categories[idx].slug,
        description: data.description ?? state.categories[idx].description,
        image: data.image ?? state.categories[idx].image
      };
      fallback.writeDB(state);
      return state.categories[idx];
    }
    return null;
  }
  const result = await db.update(schema.categories).set(data).where(eq(schema.categories.id, id)).returning();
  return result[0] || null;
}

export async function deleteCategory(id: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const filtered = state.categories.filter(c => c.id !== id);
    state.categories = filtered;
    fallback.writeDB(state);
    return true;
  }
  await db.delete(schema.categories).where(eq(schema.categories.id, id));
  return true;
}

// ==========================================
// PRODUCT QUERIES
// ==========================================

export async function getProducts(filters?: { category?: string; query?: string; minPrice?: number; maxPrice?: number; sortBy?: string }) {
  if (!isDbConfigured) {
    let list = [...fallback.readDB().products];
    if (filters) {
      if (filters.category && filters.category !== 'all') {
        const cat = fallback.readDB().categories.find(c => c.slug === filters.category || c.id === filters.category);
        if (cat) {
          list = list.filter(p => p.categoryId === cat.id);
        }
      }
      if (filters.query) {
        const q = filters.query.toLowerCase().trim();
        list = list.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q) || 
          p.tags.some(t => t.toLowerCase().includes(q))
        );
      }
      if (filters.minPrice !== undefined) {
        list = list.filter(p => (p.price * (1 - p.discountPercentage / 100)) >= filters.minPrice!);
      }
      if (filters.maxPrice !== undefined) {
        list = list.filter(p => (p.price * (1 - p.discountPercentage / 100)) <= filters.maxPrice!);
      }
      if (filters.sortBy) {
        if (filters.sortBy === 'price-low-high') {
          list.sort((a, b) => (a.price * (1 - a.discountPercentage / 100)) - (b.price * (1 - b.discountPercentage / 100)));
        } else if (filters.sortBy === 'price-high-low') {
          list.sort((a, b) => (b.price * (1 - b.discountPercentage / 100)) - (a.price * (1 - a.discountPercentage / 100)));
        } else if (filters.sortBy === 'popular') {
          list.sort((a, b) => b.rating - a.rating);
        } else {
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
      }
    }
    return list;
  }

  // Drizzle execution
  let queryBuilder = db.select().from(schema.products);
  // Simple full products pull + client filters for Drizzle ORM in Neon for compatibility
  let list: any[] = await queryBuilder;
  // Apply the same filters to Neon queries to ensure feature parity
  if (filters) {
    if (filters.category && filters.category !== 'all') {
      const cat: any = (await db.select().from(schema.categories).where(eq(schema.categories.slug, filters.category)).limit(1))[0];
      if (cat) {
        list = list.filter((p: any) => p.categoryId === cat.id);
      }
    }
    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      list = list.filter((p: any) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filters.minPrice !== undefined) {
      list = list.filter((p: any) => (p.price * (1 - p.discountPercentage / 100)) >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      list = list.filter((p: any) => (p.price * (1 - p.discountPercentage / 100)) <= filters.maxPrice!);
    }
    if (filters.sortBy) {
      if (filters.sortBy === 'price-low-high') {
        list.sort((a: any, b: any) => (a.price * (1 - a.discountPercentage / 100)) - (b.price * (1 - b.discountPercentage / 100)));
      } else if (filters.sortBy === 'price-high-low') {
        list.sort((a: any, b: any) => (b.price * (1 - b.discountPercentage / 100)) - (a.price * (1 - a.discountPercentage / 100)));
      } else if (filters.sortBy === 'popular') {
        list.sort((a: any, b: any) => b.rating - a.rating);
      } else {
        list.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    }
  }

  // Attach images
  const images: any[] = await db.select().from(schema.productImages);
  return list.map((p: any) => ({
    ...p,
    tags: p.tags ? p.tags.split(',') : [],
    images: images.filter((img: any) => img.productId === p.id).map((img: any) => img.url)
  }));
}

export async function getProductBySlug(slug: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().products;
    return list.find(p => p.slug === slug) || null;
  }
  const prodResult = await db.select().from(schema.products).where(eq(schema.products.slug, slug)).limit(1);
  if (prodResult.length === 0) return null;
  const p = prodResult[0];
  const images: any[] = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, p.id));
  return {
    ...p,
    tags: p.tags ? p.tags.split(',') : [],
    images: images.map((img: any) => img.url)
  };
}

export async function getProductById(id: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().products;
    return list.find(p => p.id === id) || null;
  }
  const prodResult = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
  if (prodResult.length === 0) return null;
  const p = prodResult[0];
  const images: any[] = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, p.id));
  return {
    ...p,
    tags: p.tags ? p.tags.split(',') : [],
    images: images.map((img: any) => img.url)
  };
}

export async function createProduct(data: any) {
  const productId = generateId('prod');
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const tagsStr = Array.isArray(data.tags) ? data.tags.join(',') : (data.tags || '');

  const newProd = {
    id: productId,
    name: data.name,
    slug,
    description: data.description,
    price: Number(data.price),
    discountPercentage: Number(data.discountPercentage || 0),
    stock: Number(data.stock || 0),
    categoryId: data.categoryId || null,
    featured: !!data.featured,
    tags: tagsStr,
    rating: 5.0,
    createdAt: new Date()
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    const fbProd: fallback.Product = {
      ...newProd,
      tags: Array.isArray(data.tags) ? data.tags : [],
      rating: 5.0,
      createdAt: newProd.createdAt.toISOString(),
      images: Array.isArray(data.images) ? data.images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800']
    };
    state.products.push(fbProd);
    fallback.writeDB(state);
    fallback.addLog(null, 'ADMIN', 'PRODUCT_CREATED', `Created product: ${newProd.name}`);
    return fbProd;
  }

  const result = await db.insert(schema.products).values(newProd).returning();
  const imagesList = Array.isArray(data.images) && data.images.length > 0 ? data.images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'];
  for (let i = 0; i < imagesList.length; i++) {
    await db.insert(schema.productImages).values({
      id: generateId('pimg'),
      productId: result[0].id,
      url: imagesList[i],
      isPrimary: i === 0
    });
  }
  return {
    ...result[0],
    tags: result[0].tags ? result[0].tags.split(',') : [],
    images: imagesList
  };
}

export async function updateProduct(id: string, data: any) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      state.products[idx] = {
        ...state.products[idx],
        name: data.name ?? state.products[idx].name,
        slug: data.slug ?? state.products[idx].slug,
        description: data.description ?? state.products[idx].description,
        price: data.price !== undefined ? Number(data.price) : state.products[idx].price,
        discountPercentage: data.discountPercentage !== undefined ? Number(data.discountPercentage) : state.products[idx].discountPercentage,
        stock: data.stock !== undefined ? Number(data.stock) : state.products[idx].stock,
        categoryId: data.categoryId ?? state.products[idx].categoryId,
        featured: data.featured !== undefined ? !!data.featured : state.products[idx].featured,
        tags: Array.isArray(data.tags) ? data.tags : (data.tags ? data.tags.split(',') : state.products[idx].tags),
        images: Array.isArray(data.images) ? data.images : state.products[idx].images
      };
      fallback.writeDB(state);
      return state.products[idx];
    }
    return null;
  }

  const updateFields: any = {};
  if (data.name !== undefined) updateFields.name = data.name;
  if (data.slug !== undefined) updateFields.slug = data.slug;
  if (data.description !== undefined) updateFields.description = data.description;
  if (data.price !== undefined) updateFields.price = Number(data.price);
  if (data.discountPercentage !== undefined) updateFields.discountPercentage = Number(data.discountPercentage);
  if (data.stock !== undefined) updateFields.stock = Number(data.stock);
  if (data.categoryId !== undefined) updateFields.categoryId = data.categoryId;
  if (data.featured !== undefined) updateFields.featured = !!data.featured;
  if (data.tags !== undefined) updateFields.tags = Array.isArray(data.tags) ? data.tags.join(',') : data.tags;

  const result = await db.update(schema.products).set(updateFields).where(eq(schema.products.id, id)).returning();
  
  if (Array.isArray(data.images)) {
    await db.delete(schema.productImages).where(eq(schema.productImages.productId, id));
    for (let i = 0; i < data.images.length; i++) {
      await db.insert(schema.productImages).values({
        id: generateId('pimg'),
        productId: id,
        url: data.images[i],
        isPrimary: i === 0
      });
    }
  }
  return result[0] || null;
}

export async function deleteProduct(id: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    state.products = state.products.filter(p => p.id !== id);
    fallback.writeDB(state);
    return true;
  }
  await db.delete(schema.products).where(eq(schema.products.id, id));
  return true;
}

// ==========================================
// REVIEWS
// ==========================================

export async function getReviews(productId: string) {
  if (!isDbConfigured) {
    return fallback.readDB().reviews.filter(r => r.productId === productId);
  }
  // Drizzle fetch reviews joined with user details
  const result: any[] = await db.select().from(schema.reviews).where(eq(schema.reviews.productId, productId));
  const userList: any[] = await db.select().from(schema.users);
  return result.map((r: any) => {
    const u = userList.find((usr: any) => usr.id === r.userId);
    return {
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userName: u?.name || 'Customer',
      userAvatar: u?.avatar || null,
      rating: r.rating,
      comment: r.comment,
      images: r.images ? r.images.split(',') : [],
      verifiedPurchase: r.verifiedPurchase,
      createdAt: r.createdAt.toISOString()
    };
  });
}

export async function createReview(data: any) {
  const revId = generateId('rev');
  const reviewObj = {
    id: revId,
    productId: data.productId,
    userId: data.userId,
    rating: data.rating,
    comment: data.comment,
    images: Array.isArray(data.images) ? data.images.join(',') : (data.images || null),
    verifiedPurchase: !!data.verifiedPurchase,
    createdAt: new Date()
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    const user = state.users.find(u => u.id === data.userId);
    const fbRev: fallback.Review = {
      ...reviewObj,
      userName: user?.name || 'Customer',
      userAvatar: user?.avatar || null,
      images: Array.isArray(data.images) ? data.images : [],
      createdAt: reviewObj.createdAt.toISOString()
    };
    state.reviews.push(fbRev);
    
    // Recalculate product rating
    const prodReviews = state.reviews.filter(r => r.productId === data.productId);
    const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
    const pIdx = state.products.findIndex(p => p.id === data.productId);
    if (pIdx !== -1) {
      state.products[pIdx].rating = Number(avg.toFixed(1));
    }
    fallback.writeDB(state);
    return fbRev;
  }

  const result = await db.insert(schema.reviews).values(reviewObj).returning();
  return result[0];
}

// ==========================================
// ADDRESSES
// ==========================================

export async function getAddresses(userId: string) {
  if (!isDbConfigured) {
    return fallback.readDB().addresses.filter(a => a.userId === userId);
  }
  return await db.select().from(schema.addresses).where(eq(schema.addresses.userId, userId));
}

export async function createAddress(data: any) {
  const addrId = generateId('addr');
  const isDef = !!data.isDefault;

  const addrObj = {
    id: addrId,
    userId: data.userId,
    label: data.label,
    street: data.street,
    city: data.city,
    state: data.state,
    postalCode: data.postalCode,
    country: data.country,
    isDefault: isDef
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    if (isDef) {
      state.addresses.filter(a => a.userId === data.userId).forEach(a => a.isDefault = false);
    }
    const fbAddr: fallback.Address = addrObj;
    state.addresses.push(fbAddr);
    fallback.writeDB(state);
    return fbAddr;
  }

  if (isDef) {
    await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, data.userId));
  }
  const result = await db.insert(schema.addresses).values(addrObj).returning();
  return result[0];
}

export async function deleteAddress(id: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    state.addresses = state.addresses.filter(a => a.id !== id);
    fallback.writeDB(state);
    return true;
  }
  await db.delete(schema.addresses).where(eq(schema.addresses.id, id));
  return true;
}

// ==========================================
// COUPON QUERIES
// ==========================================

export async function getCoupons() {
  if (!isDbConfigured) {
    return fallback.readDB().coupons;
  }
  return await db.select().from(schema.coupons);
}

export async function getCouponByCode(code: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().coupons;
    return list.find(c => c.code.toUpperCase() === code.toUpperCase()) || null;
  }
  const result = await db.select().from(schema.coupons).where(eq(schema.coupons.code, code.toUpperCase())).limit(1);
  return result[0] || null;
}

export async function createCoupon(data: any) {
  const id = generateId('coup');
  const newCoup = {
    id,
    code: data.code.toUpperCase(),
    type: data.type, // 'percentage' | 'fixed'
    value: Number(data.value),
    expiryDate: new Date(data.expiryDate),
    usageLimit: data.usageLimit ? Number(data.usageLimit) : null,
    usageCount: 0
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    const fbC: fallback.Coupon = {
      ...newCoup,
      expiryDate: newCoup.expiryDate.toISOString()
    };
    state.coupons.push(fbC);
    fallback.writeDB(state);
    return fbC;
  }
  const result = await db.insert(schema.coupons).values(newCoup).returning();
  return result[0];
}

export async function deleteCoupon(id: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    state.coupons = state.coupons.filter(c => c.id !== id);
    fallback.writeDB(state);
    return true;
  }
  await db.delete(schema.coupons).where(eq(schema.coupons.id, id));
  return true;
}

export async function incrementCouponUsage(code: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.coupons.findIndex(c => c.code.toUpperCase() === code.toUpperCase());
    if (idx !== -1) {
      state.coupons[idx].usageCount += 1;
      fallback.writeDB(state);
    }
    return;
  }
  await db.update(schema.coupons).set({
    usageCount: sql`${schema.coupons.usageCount} + 1`
  }).where(eq(schema.coupons.code, code.toUpperCase()));
}

// ==========================================
// ORDER QUERIES
// ==========================================

export async function getOrders(userId?: string) {
  if (!isDbConfigured) {
    const list = fallback.readDB().orders;
    if (userId) {
      return list.filter(o => o.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Drizzle fetch orders
  let query = db.select().from(schema.orders);
  if (userId) {
    query = db.select().from(schema.orders).where(eq(schema.orders.userId, userId)) as any;
  }
  const ordersList: any[] = await query;
  const items: any[] = await db.select().from(schema.orderItems);
  const productsList: any[] = await db.select().from(schema.products);
  const images: any[] = await db.select().from(schema.productImages);
  const paymentsList: any[] = await db.select().from(schema.payments);

  return ordersList.map((o: any) => {
    const orderItemsList = items.filter((it: any) => it.orderId === o.id).map((it: any) => {
      const p = productsList.find((pr: any) => pr.id === it.productId);
      const primaryImg = images.find((img: any) => img.productId === it.productId && img.isPrimary);
      return {
        id: it.id,
        productId: it.productId,
        productName: p?.name || 'Product',
        productImage: primaryImg?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        quantity: it.quantity,
        priceAtPurchase: it.priceAtPurchase
      };
    });

    const pay = paymentsList.find((p: any) => p.orderId === o.id);

    return {
      id: o.id,
      userId: o.userId,
      addressId: o.addressId || '',
      couponId: o.couponId,
      code: o.code,
      status: o.status as any,
      totalAmount: o.totalAmount,
      discountAmount: o.discountAmount,
      shippingMethod: o.shippingMethod,
      trackingNumber: o.trackingNumber,
      createdAt: o.createdAt.toISOString(),
      items: orderItemsList,
      payment: pay ? {
        method: pay.method,
        status: pay.status,
        transactionId: pay.transactionId,
        amount: pay.amount
      } : undefined
    };
  }).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getOrderById(id: string) {
  const all = await getOrders();
  return all.find((o: any) => o.id === id || o.code === id) || null;
}

export async function createOrder(data: any) {
  const orderId = generateId('ord');
  const code = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

  const newOrder = {
    id: orderId,
    userId: data.userId,
    addressId: data.addressId || null,
    couponId: data.couponId || null,
    code,
    status: 'Pending' as const,
    totalAmount: Number(data.totalAmount),
    discountAmount: Number(data.discountAmount || 0),
    shippingMethod: data.shippingMethod || 'Standard Shipping',
    trackingNumber: null,
    createdAt: new Date()
  };

  if (!isDbConfigured) {
    const state = fallback.readDB();
    
    // Decrease stocks
    for (const item of data.items) {
      const pIdx = state.products.findIndex(p => p.id === item.productId);
      if (pIdx !== -1) {
        state.products[pIdx].stock = Math.max(0, state.products[pIdx].stock - item.quantity);
      }
    }

    const orderItemsMapped = data.items.map((it: any) => {
      const p = state.products.find(pr => pr.id === it.productId);
      return {
        id: generateId('orit'),
        productId: it.productId,
        productName: p?.name || 'Product',
        productImage: p?.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        quantity: it.quantity,
        priceAtPurchase: it.priceAtPurchase
      };
    });

    const fbOrder: fallback.Order = {
      ...newOrder,
      createdAt: newOrder.createdAt.toISOString(),
      items: orderItemsMapped,
      payment: {
        method: data.paymentMethod,
        status: data.paymentMethod === 'COD' ? 'Pending' : 'Paid', // UPI / PhonePe instant paid simulation
        transactionId: data.paymentMethod === 'COD' ? null : `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
        amount: Number(data.totalAmount)
      }
    };

    if (fbOrder.payment && fbOrder.payment.status === 'Paid') {
      fbOrder.status = 'Paid';
    }

    state.orders.push(fbOrder);

    // Save notification
    state.notifications.unshift({
      id: generateId('not'),
      userId: data.userId,
      title: 'Order Placed successfully!',
      message: `Your order ${code} has been registered and is now ${fbOrder.status}.`,
      read: false,
      type: 'order',
      createdAt: new Date().toISOString()
    });

    fallback.writeDB(state);
    fallback.addLog(data.userId, null, 'ORDER_PLACED', `Order ${code} created. Status: ${fbOrder.status}`);
    return fbOrder;
  }

  // Neon insert order
  const orderResult = await db.insert(schema.orders).values(newOrder).returning();
  const insertedOrder = orderResult[0];

  for (const item of data.items) {
    // Decrement stock
    await db.update(schema.products).set({
      stock: sql`GREATEST(0, ${schema.products.stock} - ${item.quantity})`
    }).where(eq(schema.products.id, item.productId));

    await db.insert(schema.orderItems).values({
      id: generateId('orit'),
      orderId: insertedOrder.id,
      productId: item.productId,
      quantity: item.quantity,
      priceAtPurchase: item.priceAtPurchase
    });
  }

  // Insert payment record
  const payStatus = data.paymentMethod === 'COD' ? 'Pending' : 'Paid';
  const txnId = data.paymentMethod === 'COD' ? null : `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;
  await db.insert(schema.payments).values({
    id: generateId('pay'),
    orderId: insertedOrder.id,
    method: data.paymentMethod,
    status: payStatus,
    transactionId: txnId,
    amount: insertedOrder.totalAmount,
    verifiedAt: payStatus === 'Paid' ? new Date() : null
  });

  if (payStatus === 'Paid') {
    await db.update(schema.orders).set({ status: 'Paid' }).where(eq(schema.orders.id, insertedOrder.id));
  }

  // Insert notification
  await db.insert(schema.notifications).values({
    id: generateId('not'),
    userId: insertedOrder.userId,
    title: 'Order Placed successfully!',
    message: `Your order ${code} has been registered and is now ${payStatus === 'Paid' ? 'Paid' : 'Pending'}.`,
    type: 'order'
  });

  return await getOrderById(insertedOrder.id);
}

export async function updateOrderStatus(orderId: string, status: any, trackingNumber?: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.orders.findIndex(o => o.id === orderId || o.code === orderId);
    if (idx !== -1) {
      state.orders[idx].status = status;
      if (trackingNumber) {
        state.orders[idx].trackingNumber = trackingNumber;
      }
      // auto set payment to Paid if order gets delivered or shipped (unless canceled)
      if ((status === 'Delivered' || status === 'Shipped' || status === 'Processing') && state.orders[idx].payment) {
        state.orders[idx].payment!.status = 'Paid';
        if (state.orders[idx].status === 'Pending') {
          state.orders[idx].status = 'Paid';
        }
      }
      
      state.notifications.unshift({
        id: generateId('not'),
        userId: state.orders[idx].userId,
        title: `Order Status Update`,
        message: `Your order ${state.orders[idx].code} is now ${status}.`,
        read: false,
        type: 'order',
        createdAt: new Date().toISOString()
      });

      fallback.writeDB(state);
      return state.orders[idx];
    }
    return null;
  }

  const updates: any = { status };
  if (trackingNumber) updates.trackingNumber = trackingNumber;
  const result = await db.update(schema.orders).set(updates).where(eq(schema.orders.id, orderId)).returning();
  
  if (result.length > 0) {
    // If transitioning to paid states, verify payment
    if (status === 'Processing' || status === 'Shipped' || status === 'Delivered') {
      await db.update(schema.payments).set({ 
        status: 'Paid', 
        verifiedAt: new Date() 
      }).where(eq(schema.payments.orderId, orderId));
    }

    await db.insert(schema.notifications).values({
      id: generateId('not'),
      userId: result[0].userId,
      title: `Order Status Update`,
      message: `Your order ${result[0].code} is now ${status}.`,
      type: 'order'
    });
  }

  return await getOrderById(orderId);
}

export async function updateOrderPayment(orderId: string, status: string, transactionId: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.orders.findIndex(o => o.id === orderId);
    if (idx !== -1) {
      if (state.orders[idx].payment) {
        state.orders[idx].payment!.status = status;
        state.orders[idx].payment!.transactionId = transactionId;
      }
      if (status === 'Paid') {
        state.orders[idx].status = 'Paid';
      }
      fallback.writeDB(state);
      return state.orders[idx];
    }
    return null;
  }
  await db.update(schema.payments).set({
    status,
    transactionId,
    verifiedAt: status === 'Paid' ? new Date() : null
  }).where(eq(schema.payments.orderId, orderId));

  if (status === 'Paid') {
    await db.update(schema.orders).set({ status: 'Paid' }).where(eq(schema.orders.id, orderId));
  }
  return await getOrderById(orderId);
}

// ==========================================
// ANALYTICS & LOGS
// ==========================================

export async function getMonthlySalesAnalytics() {
  const ordersList = await getOrders();
  const paidOrders = ordersList.filter((o: any) => o.status !== 'Cancelled' && o.status !== 'Pending');

  // Let's build a mock dashboard array of past 6 months
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const curMonthIdx = new Date().getMonth();
  
  const salesMap: { [key: string]: { name: string; sales: number; revenue: number; orders: number } } = {};
  for (let i = 5; i >= 0; i--) {
    const idx = (curMonthIdx - i + 12) % 12;
    const mName = months[idx];
    salesMap[mName] = { name: mName, sales: 0, revenue: 0, orders: 0 };
  }

  paidOrders.forEach((o: any) => {
    const date = new Date(o.createdAt);
    const mName = months[date.getMonth()];
    if (salesMap[mName]) {
      salesMap[mName].revenue += o.totalAmount;
      salesMap[mName].orders += 1;
      salesMap[mName].sales += o.items.reduce((sum: number, it: any) => sum + it.quantity, 0);
    }
  });

  return Object.values(salesMap);
}

export async function getActivityLogs() {
  if (!isDbConfigured) {
    return fallback.readDB().activityLogs;
  }
  // Drizzle fetch logs
  return await db.select().from(schema.activityLogs).orderBy(desc(schema.activityLogs.createdAt)).limit(100);
}

// ==========================================
// NOTIFICATIONS
// ==========================================

export async function getNotifications(userId: string) {
  if (!isDbConfigured) {
    return fallback.readDB().notifications.filter(n => n.userId === userId);
  }
  return await db.select().from(schema.notifications).where(eq(schema.notifications.userId, userId)).orderBy(desc(schema.notifications.createdAt));
}

export async function markNotificationRead(id: string) {
  if (!isDbConfigured) {
    const state = fallback.readDB();
    const idx = state.notifications.findIndex(n => n.id === id);
    if (idx !== -1) {
      state.notifications[idx].read = true;
      fallback.writeDB(state);
    }
    return true;
  }
  await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.id, id));
  return true;
}

export async function createNotification(userId: string, title: string, message: string, type: 'order' | 'promotion' | 'system' = 'system') {
  const notId = generateId('not');
  if (!isDbConfigured) {
    const state = fallback.readDB();
    state.notifications.unshift({
      id: notId,
      userId,
      title,
      message,
      read: false,
      type,
      createdAt: new Date().toISOString()
    });
    fallback.writeDB(state);
    return;
  }
  await db.insert(schema.notifications).values({
    id: notId,
    userId,
    title,
    message,
    read: false,
    type
  });
}
