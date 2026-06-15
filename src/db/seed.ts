import fs from 'fs';
import path from 'path';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import * as schema from './schema';

// Load .env manually in standalone script context
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        let val = trimmed.slice(idx + 1).trim();
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.slice(1, -1);
        } else if (val.startsWith("'") && val.endsWith("'")) {
          val = val.slice(1, -1);
        }
        process.env[key] = val;
      }
    }
  }
}

const DB_FILE = path.join(process.cwd(), 'ecommerce_db.json');
const databaseUrl = process.env.DATABASE_URL;
const isDbConfigured = !!databaseUrl;

// Brand/Product naming descriptors to generate 500+ realistic products
const brands = [
  'Aura', 'Chronos', 'Veloce', 'Slate', 'Apex', 'Wave', 'Acoustic', 'Linear', 'Zenith', 'Quantum',
  'Nexus', 'Matrix', 'Krypton', 'Polaris', 'Nova', 'Helios', 'Vector', 'Titan', 'Orion', 'Eclipse',
  'Ember', 'Volt', 'Sonic', 'Pulse', 'Vertex', 'Stratos', 'Crest', 'Aeon', 'Summit', 'Ridge'
];

const modifiers = [
  'Studio', 'Pro', 'Max', 'Ultra', 'Lite', 'Neo', 'Air', 'Active', 'Smart', 'Mini',
  'Prime', 'Elite', 'Core', 'Flex', 'Pulse', 'Focus', 'Omni', 'One', 'Go', 'Play',
  'Classic', 'Hybrid', 'Pure', 'Sound', 'Sync', 'Shift', 'Flow', 'Link', 'Sleek', 'Bold'
];

const categoryData = [
  {
    id: 'cat-1',
    name: 'Audio',
    slug: 'audio',
    nouns: ['Headphones', 'Earbuds', 'Buds', 'Speaker', 'Soundbar', 'Subwoofer', 'Microphone', 'Amplifier', 'Audio Receiver', 'Sound Pod'],
    tags: ['wireless', 'anc', 'audio', 'premium', 'bluetooth', 'hifi', 'bass'],
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608248597481-496100c8c836?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'cat-2',
    name: 'Wearables',
    slug: 'wearables',
    nouns: ['Watch', 'Smartwatch', 'Fitness Band', 'Tracker', 'Smart Ring', 'Wellness Tracker', 'Active Band', 'OLED Chronograph', 'Titanium Wearable', 'Sport Wristband'],
    tags: ['smartwatch', 'fitness', 'wearable', 'waterproof', 'heartrate', 'gps', 'health'],
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510017808638-a88d35700253?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaaced0168?w=800&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'cat-3',
    name: 'Devices',
    slug: 'devices',
    nouns: ['Phone', 'Smartphone', 'Tablet', 'Slate Pad', 'Laptop', 'Notebook', 'Display Monitor', 'Console', 'Digital Slate', 'Mini Book'],
    tags: ['smartphone', 'oled', 'camera', 'neural', 'laptop', 'slate', 'ssd', 'productivity', '5g'],
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1496181130204-7552cc14ac1a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1525609004556-c46c7d6cf0a3?w=800&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'cat-4',
    name: 'Accessories',
    slug: 'accessories',
    nouns: ['Dock', 'Stand', 'Sleeve', 'Case', 'Organizer', 'Cable Organizer', 'Desk Mat', 'Charging Pad', 'Travel Pouch', 'Desk Stand'],
    tags: ['leather', 'sleeve', 'case', 'minimal', 'charger', 'magsafe', 'desk', 'aluminum'],
    images: [
      'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616440347437-b1c73416efc2?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&auto=format&fit=crop&q=80'
    ]
  }
];

// Helper to generate a realistic product description
function generateDescription(name: string, category: string): string {
  const descriptions = [
    `Experience ultimate quality with the ${name}. Engineered for maximum durability and premium style, it integrates seamlessly into your modern lifestyle.`,
    `A state-of-the-art ${category.toLowerCase()} solution. The new ${name} brings cutting-edge technology, ergonomic engineering, and minimalist aesthetics together.`,
    `Refining the standards of ${category.toLowerCase()}. The ${name} is crafted from selected premium materials, optimized for high performance, and built to last.`,
    `Smart features, simple operation. The ${name} offers unmatched efficiency and a clean design that complements any setup.`
  ];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

async function seed() {
  console.log('Starting database seeding...');
  
  // Create 510 products to ensure 500+ total products
  const newProductsCount = 510;
  const generatedProducts: any[] = [];
  
  const createdSlugs = new Set<string>();

  // Ensure unique slugs
  function makeUniqueSlug(name: string): string {
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let originalSlug = slug;
    let count = 1;
    while (createdSlugs.has(slug)) {
      slug = `${originalSlug}-${count}`;
      count++;
    }
    createdSlugs.add(slug);
    return slug;
  }

  for (let i = 0; i < newProductsCount; i++) {
    // Pick category
    const cat = categoryData[i % categoryData.length];
    
    // Pick name components
    const brand = brands[Math.floor(Math.random() * brands.length)];
    const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
    const noun = cat.nouns[Math.floor(Math.random() * cat.nouns.length)];
    
    const name = `${brand} ${modifier} ${noun}`;
    const slug = makeUniqueSlug(name);
    
    // Pick price and stock
    const price = Math.floor(15 + Math.random() * 1485) * 100 - 1; // ranges from 1499 to 149999
    const discountPercentage = Math.random() > 0.4 ? Math.floor(Math.random() * 25) : 0;
    const stock = Math.floor(Math.random() * 100);
    const featured = Math.random() > 0.9;
    
    // Tags
    const tagsCount = 2 + Math.floor(Math.random() * 3);
    const tags = Array.from(new Set([
      cat.slug,
      ...Array.from({ length: tagsCount }, () => cat.tags[Math.floor(Math.random() * cat.tags.length)])
    ]));
    
    const rating = parseFloat((3.8 + Math.random() * 1.2).toFixed(1));
    const description = generateDescription(name, cat.name);
    
    // Pick 1-3 images
    const imagesCount = 1 + Math.floor(Math.random() * 2);
    const selectedImages: string[] = [];
    const availableImages = [...cat.images];
    for (let j = 0; j < imagesCount; j++) {
      const idx = Math.floor(Math.random() * availableImages.length);
      selectedImages.push(availableImages.splice(idx, 1)[0]);
    }

    generatedProducts.push({
      id: `prod-${i + 8}`, // start after the initial 7 products
      name,
      slug,
      description,
      price,
      discountPercentage,
      stock,
      categoryId: cat.id,
      featured,
      tags,
      rating,
      createdAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(), // staggered dates
      images: selectedImages
    });
  }

  if (isDbConfigured) {
    console.log('Target database: PostgreSQL (Neon / Drizzle)');
    try {
      const pool = new Pool({ connectionString: databaseUrl });
      const db = drizzle(pool, { schema });

      console.log('Inserting seed categories...');
      for (const cat of categoryData) {
        await db.insert(schema.categories).values({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: `${cat.name} products`,
          image: cat.images[0],
          createdAt: new Date()
        }).onConflictDoNothing();
      }

      console.log('Inserting seed users...');
      const usersToSeed = [
        {
          id: 'user-admin',
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'admin123',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60',
          role: 'admin',
          status: 'active',
          createdAt: new Date()
        },
        {
          id: 'user-customer',
          name: 'Jane Doe',
          email: 'customer@example.com',
          password: 'customer123',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
          role: 'customer',
          status: 'active',
          createdAt: new Date()
        }
      ];
      for (const u of usersToSeed) {
        await db.insert(schema.users).values(u).onConflictDoNothing();
      }

      console.log('Inserting seed products...');
      for (const prod of generatedProducts) {
        // Insert product
        await db.insert(schema.products).values({
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          description: prod.description,
          price: prod.price,
          discountPercentage: prod.discountPercentage,
          stock: prod.stock,
          categoryId: prod.categoryId,
          featured: prod.featured,
          tags: prod.tags.join(','),
          rating: prod.rating,
          createdAt: new Date(prod.createdAt)
        }).onConflictDoNothing();

        // Insert product images
        for (let idx = 0; idx < prod.images.length; idx++) {
          await db.insert(schema.productImages).values({
            id: `pimg-${prod.id}-${idx}`,
            productId: prod.id,
            url: prod.images[idx],
            isPrimary: idx === 0
          }).onConflictDoNothing();
        }
      }
      console.log('PostgreSQL seed completed successfully!');
      await pool.end();
    } catch (error) {
      console.error('Failed to seed PostgreSQL database:', error);
      process.exit(1);
    }
  } else {
    console.log('Target database: Local JSON Database (ecommerce_db.json)');
    try {
      if (!fs.existsSync(DB_FILE)) {
        console.error('Local database file ecommerce_db.json not found in the root directory.');
        process.exit(1);
      }
      
      const fileContent = fs.readFileSync(DB_FILE, 'utf8');
      const dbState = JSON.parse(fileContent);

      // Keep original products to not break reviews and orders
      const originalProducts = dbState.products.filter((p: any) => {
        const idNum = parseInt(p.id.replace('prod-', ''), 10);
        return idNum >= 1 && idNum <= 7;
      });

      dbState.products = [...originalProducts, ...generatedProducts];
      fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
      
      console.log(`Local JSON seed completed successfully! Seeded ${generatedProducts.length} new products.`);
    } catch (error) {
      console.error('Failed to seed local JSON database:', error);
      process.exit(1);
    }
  }
}

seed().catch(err => {
  console.error('Global error during seeding:', err);
  process.exit(1);
});
