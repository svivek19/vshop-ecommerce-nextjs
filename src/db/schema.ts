import { pgTable, text, timestamp, integer, boolean, doublePrecision } from 'drizzle-orm/pg-core';

// Users table
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  avatar: text('avatar'),
  role: text('role').default('customer').notNull(), // 'admin' | 'customer'
  status: text('status').default('active').notNull(), // 'active' | 'blocked'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Addresses table
export const addresses = pgTable('addresses', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  label: text('label').notNull(), // e.g. Home, Work
  street: text('street').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  postalCode: text('postal_code').notNull(),
  country: text('country').notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
});

// Categories table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Products table
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  price: doublePrecision('price').notNull(),
  discountPercentage: doublePrecision('discount_percentage').default(0).notNull(),
  stock: integer('stock').default(0).notNull(),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  featured: boolean('featured').default(false).notNull(),
  tags: text('tags'), // Comma-separated or stringified JSON array
  rating: doublePrecision('rating').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Product Images table
export const productImages = pgTable('product_images', {
  id: text('id').primaryKey(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  url: text('url').notNull(),
  isPrimary: boolean('is_primary').default(false).notNull(),
});

// Reviews table
export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  images: text('images'), // Comma-separated image urls
  verifiedPurchase: boolean('verified_purchase').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Wishlist table
export const wishlist = pgTable('wishlist', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Cart Items table
export const cartItems = pgTable('cart_items', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  quantity: integer('quantity').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Coupons table
export const coupons = pgTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  type: text('type').notNull(), // 'percentage' | 'fixed'
  value: doublePrecision('value').notNull(),
  expiryDate: timestamp('expiry_date').notNull(),
  usageLimit: integer('usage_limit'),
  usageCount: integer('usage_count').default(0).notNull(),
});

// Orders table
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  addressId: text('address_id').references(() => addresses.id),
  couponId: text('coupon_id').references(() => coupons.id),
  code: text('code').notNull().unique(), // e.g. ORD-123456
  status: text('status').default('Pending').notNull(), // 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
  totalAmount: doublePrecision('total_amount').notNull(),
  discountAmount: doublePrecision('discount_amount').default(0).notNull(),
  shippingMethod: text('shipping_method').notNull(),
  trackingNumber: text('tracking_number'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Order Items table
export const orderItems = pgTable('order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id).notNull(),
  quantity: integer('quantity').notNull(),
  priceAtPurchase: doublePrecision('price_at_purchase').notNull(),
});

// Payments table
export const payments = pgTable('payments', {
  id: text('id').primaryKey(),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  method: text('method').notNull(), // 'COD' | 'UPI_QR' | 'PhonePe'
  status: text('status').default('Pending').notNull(), // 'Pending' | 'Paid' | 'Failed'
  transactionId: text('transaction_id'),
  amount: doublePrecision('amount').notNull(),
  verifiedAt: timestamp('verified_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Notifications table
export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  read: boolean('read').default(false).notNull(),
  type: text('type').default('system').notNull(), // 'order' | 'promotion' | 'system'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Recently Viewed table
export const recentlyViewed = pgTable('recently_viewed', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  viewedAt: timestamp('viewed_at').defaultNow().notNull(),
});

// Activity Logs table
export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  details: text('details'),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
