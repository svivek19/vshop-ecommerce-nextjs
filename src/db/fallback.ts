import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'ecommerce_db.json');

// Interface definitions matching the database schemas
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Plain password for sim, or simple hash
  avatar: string | null;
  role: 'admin' | 'customer';
  status: 'active' | 'blocked';
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPercentage: number;
  stock: number;
  categoryId: string;
  featured: boolean;
  tags: string[]; // Store array
  rating: number;
  createdAt: string;
  images: string[]; // Custom inclusion for simple retrieval
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  rating: number;
  comment: string;
  images: string[];
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  expiryDate: string;
  usageLimit: number | null;
  usageCount: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: string;
  userId: string;
  addressId: string;
  couponId: string | null;
  code: string;
  status: 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  totalAmount: number;
  discountAmount: number;
  shippingMethod: string;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItem[];
  payment?: {
    method: string;
    status: string;
    transactionId: string | null;
    amount: number;
  };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'order' | 'promotion' | 'system';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface DBState {
  users: User[];
  addresses: Address[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  notifications: Notification[];
  activityLogs: ActivityLog[];
}

// Default Seed Data
const getInitialState = (): DBState => {
  const categoriesList: Category[] = [
    {
      id: 'cat-1',
      name: 'Audio',
      slug: 'audio',
      description: 'Studio-grade headphones, earbuds, and premium sound systems.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-2',
      name: 'Wearables',
      slug: 'wearables',
      description: 'Retina-display smart watches and wellness-tracking bands.',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-3',
      name: 'Devices',
      slug: 'devices',
      description: 'High-performance cellular phones and digital slate pads.',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-4',
      name: 'Accessories',
      slug: 'accessories',
      description: 'Minimalist charging stands, cables, and premium leather sleeves.',
      image: 'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800&auto=format&fit=crop&q=60',
      createdAt: new Date().toISOString(),
    },
  ];

  const productsList: Product[] = [
    {
      id: 'prod-1',
      name: 'Aura Studio Headphones',
      slug: 'aura-studio-headphones',
      description: 'Experience pure sonic clarity. Built with custom 40mm dynamic drivers, hybrid active noise cancellation (ANC), and premium mesh ear cushions for studio comfort.',
      price: 24999,
      discountPercentage: 10,
      stock: 15,
      categoryId: 'cat-1',
      featured: true,
      tags: ['wireless', 'anc', 'audio', 'premium'],
      rating: 4.8,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-2',
      name: 'Minimalist Mag-Safe Dock',
      slug: 'minimalist-magsafe-dock',
      description: 'A sleek, solid aluminum wireless charging stand that floats your phone and watch in space. Integrated USB-C input for seamless desktop cord management.',
      price: 6499,
      discountPercentage: 0,
      stock: 32,
      categoryId: 'cat-4',
      featured: true,
      tags: ['charger', 'magsafe', 'desk', 'aluminum'],
      rating: 4.6,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-3',
      name: 'Chronos Watch S4',
      slug: 'chronos-watch-s4',
      description: 'The ultimate wearable companion. Complete with an always-on ambient OLED display, ECG health monitors, automatic fitness logs, and a sleek titanium bezel.',
      price: 29999,
      discountPercentage: 5,
      stock: 8,
      categoryId: 'cat-2',
      featured: true,
      tags: ['smartwatch', 'fitness', 'wearable', 'waterproof'],
      rating: 4.7,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-4',
      name: 'Veloce Phone Pro',
      slug: 'veloce-phone-pro',
      description: 'Redefining speed and vision. Powered by our latest octa-core neural chip, a liquid-motion 120Hz display, and a triple-lens zoom camera setup.',
      price: 89999,
      discountPercentage: 8,
      stock: 12,
      categoryId: 'cat-3',
      featured: true,
      tags: ['smartphone', 'oled', 'camera', 'neural'],
      rating: 4.9,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-5',
      name: 'Linear Leather Sleeve',
      slug: 'linear-leather-sleeve',
      description: 'Safeguard your tech with minimal weight. Crafted from full-grain vegetable-tanned leather, lined with fine microfiber to polish the device chassis on insert.',
      price: 3999,
      discountPercentage: 0,
      stock: 50,
      categoryId: 'cat-4',
      featured: false,
      tags: ['leather', 'sleeve', 'case', 'minimal'],
      rating: 4.5,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-6',
      name: 'Aura Buds Pro',
      slug: 'aura-buds-pro',
      description: 'Compact size, towering soundstage. Enjoy auto-pair Bluetooth, touch-tap gestures, and sweatproof IPX4 casing. Fits snug for active workouts.',
      price: 12999,
      discountPercentage: 15,
      stock: 4, // Trigger low stock!
      categoryId: 'cat-1',
      featured: false,
      tags: ['buds', 'wireless', 'audio', 'waterproof'],
      rating: 4.4,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      id: 'prod-7',
      name: 'Slate Laptop Pro',
      slug: 'slate-laptop-pro',
      description: 'Power house meets lightweight build. Comes with 16GB unified memory, a 512GB ultra-fast SSD, and a sleek dark silver metallic shell.',
      price: 124999,
      discountPercentage: 5,
      stock: 6,
      categoryId: 'cat-3',
      featured: true,
      tags: ['laptop', 'slate', 'ssd', 'productivity'],
      rating: 4.9,
      createdAt: new Date().toISOString(),
      images: [
        'https://images.unsplash.com/photo-1496181130204-7552cc14ac1a?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&auto=format&fit=crop&q=80'
      ],
    }
  ];

  const usersList: User[] = [
    {
      id: 'user-admin',
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash: 'admin123', // plain for local test compatibility
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60',
      role: 'admin',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'user-customer',
      name: 'Jane Doe',
      email: 'customer@example.com',
      passwordHash: 'customer123',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
      role: 'customer',
      status: 'active',
      createdAt: new Date().toISOString(),
    }
  ];

  const addressesList: Address[] = [
    {
      id: 'addr-1',
      userId: 'user-customer',
      label: 'Home',
      street: '102 Apple Silicon Drive, Infinite Loop',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
      isDefault: true
    }
  ];

  const couponsList: Coupon[] = [
    {
      id: 'coup-1',
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      usageLimit: 100,
      usageCount: 5,
    },
    {
      id: 'coup-2',
      code: 'SAVE20',
      type: 'percentage',
      value: 20,
      expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      usageLimit: 50,
      usageCount: 12,
    },
    {
      id: 'coup-3',
      code: 'FLAT5000',
      type: 'fixed',
      value: 5000,
      expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      usageLimit: 10,
      usageCount: 1,
    }
  ];

  const reviewsList: Review[] = [
    {
      id: 'rev-1',
      productId: 'prod-1',
      userId: 'user-customer',
      userName: 'Jane Doe',
      userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
      rating: 5,
      comment: 'Absolutely spectacular! The noise cancelation is next level, and it pairs instantly with all my Apple products.',
      images: [],
      verifiedPurchase: true,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    }
  ];

  const notificationsList: Notification[] = [
    {
      id: 'not-1',
      userId: 'user-customer',
      title: 'Welcome to Aura Store!',
      message: 'Explore premium minimalist design and high-performance tech. Use code WELCOME10 for 10% off your first purchase.',
      read: false,
      type: 'promotion',
      createdAt: new Date().toISOString()
    }
  ];

  const logsList: ActivityLog[] = [
    {
      id: 'log-1',
      userId: 'user-admin',
      userName: 'Admin User',
      action: 'SYSTEM_INITIALIZED',
      details: 'Mock local database seed complete.',
      ipAddress: '127.0.0.1',
      createdAt: new Date().toISOString()
    }
  ];

  return {
    users: usersList,
    addresses: addressesList,
    categories: categoriesList,
    products: productsList,
    reviews: reviewsList,
    coupons: couponsList,
    orders: [],
    notifications: notificationsList,
    activityLogs: logsList
  };
};

// Thread-safe read/write operations
export const readDB = (): DBState => {
  if (!fs.existsSync(DB_FILE)) {
    const initialState = getInitialState();
    writeDB(initialState);
    return initialState;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read fallback DB file. Resetting to initial state.', error);
    const initialState = getInitialState();
    writeDB(initialState);
    return initialState;
  }
};

export const writeDB = (state: DBState): void => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to write to fallback DB file.', error);
  }
};

// HELPER LOGGING ACTION
export const addLog = (userId: string | null, userName: string | null, action: string, details: string | null = null, ip: string | null = '127.0.0.1') => {
  const db = readDB();
  const log: ActivityLog = {
    id: `log-${Date.now()}`,
    userId,
    userName,
    action,
    details,
    ipAddress: ip,
    createdAt: new Date().toISOString()
  };
  db.activityLogs.unshift(log);
  writeDB(db);
};
