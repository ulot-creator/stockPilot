import { createClient } from '@supabase/supabase-js';

// Types representing our PostgreSQL database schema
export interface Profile {
  id: string;
  full_name: string;
  role: 'admin' | 'manager' | 'storekeeper';
  status: 'active' | 'disabled';
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: string;
  quantity: number;
  cost_price: number;
  selling_price: number;
  reorder_threshold: number;
  supplier_id?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  product_id: string;
  product_name?: string; // hydrated
  sku?: string; // hydrated
  type: 'stock_in' | 'stock_out' | 'damage' | 'adjustment';
  quantity: number;
  user_id: string;
  user_name?: string; // hydrated
  notes?: string;
  created_at: string;
}

export interface Alert {
  id: string;
  product_id: string;
  product_name?: string; // hydrated
  sku?: string; // hydrated
  quantity?: number; // hydrated
  reorder_threshold?: number; // hydrated
  type: 'low_stock' | 'out_of_stock';
  resolved: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  user_name?: string; // hydrated
  action: string;
  details?: Record<string, any>;
  created_at: string;
}

// ----------------------------------------------------
// Environment Setup
// ----------------------------------------------------
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// NOTE: To connect StockPilot to the live Supabase backend, set the following environment variables in Vercel (or .env.local for local dev):
//   NEXT_PUBLIC_SUPABASE_URL   = "https://ljiqkhbwztvxotezkpuo.supabase.co"
//   NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
// When these are present the app will automatically use the remote Supabase client instead of the localStorage mock.

// True if Supabase is properly configured
const isSupabaseConfigured = supabaseUrl && supabaseAnonKey;

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

console.log(
  isSupabaseConfigured 
    ? '[StockPilot] Running in remote Supabase mode.' 
    : '[StockPilot] Running in high-fidelity LocalStorage offline mode.'
);

// ----------------------------------------------------
// LocalStorage High-Fidelity Mock Database Database
// ----------------------------------------------------

const SEED_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Lumina Labs',
    contact_name: 'Alex Rivera',
    email: 'contact@luminalabs.com',
    phone: '+1 (555) 019-2834',
    address: '42 Lightway Ave, SF, CA',
    created_at: new Date('2026-01-15T08:00:00Z').toISOString()
  },
  {
    id: 'sup-2',
    name: 'Apex Ergonomics',
    contact_name: 'Elena Rostova',
    email: 'info@apexergonomics.com',
    phone: '+1 (555) 012-9843',
    address: '88 Spine Relief Blvd, Austin, TX',
    created_at: new Date('2026-02-10T09:30:00Z').toISOString()
  },
  {
    id: 'sup-3',
    name: 'Pioneer Press',
    contact_name: 'David Kojo',
    email: 'sales@pioneerpress.com',
    phone: '+234 803 111 2222',
    address: '15 Broad Street, Lagos, Nigeria',
    created_at: new Date('2026-03-01T10:00:00Z').toISOString()
  }
];

const SEED_PROFILES: Profile[] = [
  {
    id: 'usr-1',
    full_name: 'Michael Adeyemi',
    role: 'admin',
    status: 'active',
    created_at: new Date('2026-01-01T12:00:00Z').toISOString()
  },
  {
    id: 'usr-2',
    full_name: 'Sarah Okafor',
    role: 'storekeeper',
    status: 'active',
    created_at: new Date('2026-03-15T14:22:00Z').toISOString()
  },
  {
    id: 'usr-3',
    full_name: 'Marcus Vance',
    role: 'manager',
    status: 'active',
    created_at: new Date('2026-02-20T11:15:00Z').toISOString()
  }
];

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Quantum Desk Light',
    sku: 'ELEC-QDL-01',
    barcode: '8492048201',
    category: 'Electronics',
    quantity: 15,
    cost_price: 45.00,
    selling_price: 89.00,
    reorder_threshold: 5,
    supplier_id: 'sup-1',
    image_url: 'quantum_desk_light',
    created_at: new Date('2026-01-20T10:00:00Z').toISOString(),
    updated_at: new Date('2026-05-20T15:30:00Z').toISOString()
  },
  {
    id: 'prod-2',
    name: 'Aero Ergonomic Chair',
    sku: 'FURN-AEC-02',
    barcode: '7392019302',
    category: 'Office Furniture',
    quantity: 3, // Low Stock! (Threshold is 4)
    cost_price: 180.00,
    selling_price: 349.00,
    reorder_threshold: 4,
    supplier_id: 'sup-2',
    image_url: 'aero_chair',
    created_at: new Date('2026-02-15T11:00:00Z').toISOString(),
    updated_at: new Date('2026-05-22T09:00:00Z').toISOString()
  },
  {
    id: 'prod-3',
    name: 'Apex Mechanical Keyboard',
    sku: 'ELEC-AMK-03',
    barcode: '9201840291',
    category: 'Electronics',
    quantity: 0, // Out of Stock!
    cost_price: 75.00,
    selling_price: 129.00,
    reorder_threshold: 3,
    supplier_id: 'sup-2',
    image_url: 'mechanical_keyboard',
    created_at: new Date('2026-02-22T14:00:00Z').toISOString(),
    updated_at: new Date('2026-05-23T08:15:00Z').toISOString()
  },
  {
    id: 'prod-4',
    name: 'Leather Journal Planner',
    sku: 'STAT-LJP-04',
    barcode: '4839201840',
    category: 'Stationery',
    quantity: 42,
    cost_price: 12.00,
    selling_price: 29.00,
    reorder_threshold: 10,
    supplier_id: 'sup-3',
    image_url: 'leather_journal',
    created_at: new Date('2026-03-05T09:00:00Z').toISOString(),
    updated_at: new Date('2026-05-18T10:00:00Z').toISOString()
  },
  {
    id: 'prod-5',
    name: 'Studio Headphone Stand',
    sku: 'ACC-SHS-05',
    barcode: '6392048201',
    category: 'Accessories',
    quantity: 28,
    cost_price: 18.00,
    selling_price: 39.00,
    reorder_threshold: 5,
    supplier_id: 'sup-1',
    image_url: 'headphone_stand',
    created_at: new Date('2026-01-25T16:00:00Z').toISOString(),
    updated_at: new Date('2026-05-19T11:00:00Z').toISOString()
  }
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 't-1',
    product_id: 'prod-1',
    type: 'stock_in',
    quantity: 15,
    user_id: 'usr-2',
    notes: 'Initial stock received from supplier',
    created_at: new Date('2026-01-20T10:30:00Z').toISOString()
  },
  {
    id: 't-2',
    product_id: 'prod-2',
    type: 'stock_in',
    quantity: 5,
    user_id: 'usr-2',
    notes: 'Standard purchase order intake',
    created_at: new Date('2026-02-15T11:30:00Z').toISOString()
  },
  {
    id: 't-3',
    product_id: 'prod-2',
    type: 'stock_out',
    quantity: -2,
    user_id: 'usr-2',
    notes: 'Sold 2 items to online order client',
    created_at: new Date('2026-05-22T09:00:00Z').toISOString()
  },
  {
    id: 't-4',
    product_id: 'prod-3',
    type: 'stock_in',
    quantity: 5,
    user_id: 'usr-3',
    notes: 'Restock shipment received',
    created_at: new Date('2026-02-22T14:30:00Z').toISOString()
  },
  {
    id: 't-5',
    product_id: 'prod-3',
    type: 'damage',
    quantity: -1,
    user_id: 'usr-2',
    notes: '1 unit dropped and keycaps broken in stock room',
    created_at: new Date('2026-05-10T11:00:00Z').toISOString()
  },
  {
    id: 't-6',
    product_id: 'prod-3',
    type: 'stock_out',
    quantity: -4,
    user_id: 'usr-2',
    notes: 'Direct retail store sales checkout',
    created_at: new Date('2026-05-23T08:15:00Z').toISOString()
  }
];

const SEED_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    user_id: 'usr-1',
    action: 'Store Setup',
    details: { message: 'Michael created the default Electronics Store Profile' },
    created_at: new Date('2026-01-01T12:05:00Z').toISOString()
  },
  {
    id: 'act-2',
    user_id: 'usr-1',
    action: 'Staff Invited',
    details: { message: 'Invited Sarah Okafor as Store Keeper staff user' },
    created_at: new Date('2026-03-15T14:00:00Z').toISOString()
  },
  {
    id: 'act-3',
    user_id: 'usr-2',
    action: 'Damaged Stock Recorded',
    details: { product_name: 'Apex Mechanical Keyboard', sku: 'ELEC-AMK-03' },
    created_at: new Date('2026-05-10T11:00:00Z').toISOString()
  }
];

// Helper to init localStorage database
function getStorageData<T>(key: string, defaultSeed: T[]): T[] {
  if (typeof window === 'undefined') return defaultSeed;
  const raw = localStorage.getItem(`stockpilot_${key}`);
  if (!raw) {
    localStorage.setItem(`stockpilot_${key}`, JSON.stringify(defaultSeed));
    return defaultSeed;
  }
  return JSON.parse(raw);
}

function setStorageData<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`stockpilot_${key}`, JSON.stringify(data));
}

// ----------------------------------------------------
// Unified Database Access Layer (Adaptable to Supabase)
// ----------------------------------------------------

export const dbService = {
  // Profiles
  async getProfiles(): Promise<Profile[]> {
    const list = getStorageData('profiles', SEED_PROFILES);
    return list;
  },

  async addProfile(profile: Omit<Profile, 'created_at'>): Promise<Profile> {
    const list = getStorageData<Profile>('profiles', SEED_PROFILES);
    const newProfile: Profile = {
      ...profile,
      created_at: new Date().toISOString()
    };
    list.push(newProfile);
    setStorageData('profiles', list);
    await this.logActivity(profile.id, 'Created Profile Account', { name: profile.full_name, role: profile.role });
    return newProfile;
  },

  async toggleProfileStatus(profileId: string): Promise<Profile | null> {
    const list = getStorageData<Profile>('profiles', SEED_PROFILES);
    const index = list.findIndex(p => p.id === profileId);
    if (index === -1) return null;
    
    const newStatus = list[index].status === 'active' ? 'disabled' : 'active';
    list[index].status = newStatus;
    list[index].created_at = list[index].created_at; // keep
    setStorageData('profiles', list);
    
    // Log active user performing this change (simulate Admin usr-1 doing it)
    await this.logActivity('usr-1', 'Updated Staff Status', { profile_id: profileId, new_status: newStatus });
    return list[index];
  },

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    return getStorageData('suppliers', SEED_SUPPLIERS);
  },

  async addSupplier(supplier: Omit<Supplier, 'id' | 'created_at'>): Promise<Supplier> {
    const list = getStorageData<Supplier>('suppliers', SEED_SUPPLIERS);
    const newSupplier: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    list.push(newSupplier);
    setStorageData('suppliers', list);
    return newSupplier;
  },

  // Products
  async getProducts(): Promise<Product[]> {
    return getStorageData('products', SEED_PRODUCTS);
  },

  async addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'quantity'> & { quantity?: number }): Promise<Product> {
    const list = getStorageData<Product>('products', SEED_PRODUCTS);
    const now = new Date().toISOString();
    const qty = product.quantity ?? 0;
    
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      quantity: qty,
      created_at: now,
      updated_at: now
    };
    
    // SKU Uniqueness validation
    if (list.some(p => p.sku.toUpperCase() === product.sku.toUpperCase())) {
      throw new Error(`SKU "${product.sku}" is already assigned to another product.`);
    }

    list.push(newProduct);
    setStorageData('products', list);

    // If initial quantity is specified, log transaction
    if (qty > 0) {
      const transList = getStorageData<Transaction>('transactions', SEED_TRANSACTIONS);
      transList.push({
        id: `t-${Date.now()}`,
        product_id: newProduct.id,
        type: 'stock_in',
        quantity: qty,
        user_id: 'usr-1', // Default Admin
        notes: 'Initial batch count specified upon product setup',
        created_at: now
      });
      setStorageData('transactions', transList);
    }

    await this.evaluateAlertsForProduct(newProduct);
    await this.logActivity('usr-1', 'Added Product', { name: newProduct.name, sku: newProduct.sku });
    return newProduct;
  },

  async updateProduct(id: string, product: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at' | 'quantity'>>): Promise<Product | null> {
    const list = getStorageData<Product>('products', SEED_PRODUCTS);
    const index = list.findIndex(p => p.id === id);
    if (index === -1) return null;

    const original = list[index];
    const updated: Product = {
      ...original,
      ...product,
      updated_at: new Date().toISOString()
    };

    // If SKU changed, check uniqueness
    if (product.sku && product.sku.toUpperCase() !== original.sku.toUpperCase()) {
      const targetSku = product.sku.toUpperCase();
      if (list.some(p => p.id !== id && p.sku.toUpperCase() === targetSku)) {
        throw new Error(`SKU "${product.sku}" already exists.`);
      }
    }

    list[index] = updated;
    setStorageData('products', list);

    await this.evaluateAlertsForProduct(updated);
    await this.logActivity('usr-1', 'Edited Product Details', { sku: updated.sku, name: updated.name });
    return updated;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const list = getStorageData<Product>('products', SEED_PRODUCTS);
    const index = list.findIndex(p => p.id === id);
    if (index === -1) return false;

    const p = list[index];
    const filtered = list.filter(item => item.id !== id);
    setStorageData('products', filtered);

    // Delete associated alerts
    const alerts = getStorageData<Alert>('alerts', []);
    const filteredAlerts = alerts.filter(a => a.product_id !== id);
    setStorageData('alerts', filteredAlerts);

    await this.logActivity('usr-1', 'Deleted Product', { sku: p.sku, name: p.name });
    return true;
  },

  // Transactions (Stock Actions)
  async getTransactions(): Promise<Transaction[]> {
    const rawTransactions = getStorageData<Transaction>('transactions', SEED_TRANSACTIONS);
    const products = getStorageData<Product>('products', SEED_PRODUCTS);
    const profiles = getStorageData<Profile>('profiles', SEED_PROFILES);

    // Hydrate fields (mock JOIN statement)
    return rawTransactions.map(t => {
      const p = products.find(x => x.id === t.product_id);
      const u = profiles.find(y => y.id === t.user_id);
      return {
        ...t,
        product_name: p ? p.name : 'Unknown Product',
        sku: p ? p.sku : 'N/A',
        user_name: u ? u.full_name : 'System/Deleted User'
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async addTransaction(action: {
    product_id: string;
    type: 'stock_in' | 'stock_out' | 'damage' | 'adjustment';
    quantity: number;
    user_id: string;
    notes?: string;
  }): Promise<Transaction> {
    const products = getStorageData<Product>('products', SEED_PRODUCTS);
    const pIndex = products.findIndex(x => x.id === action.product_id);
    if (pIndex === -1) throw new Error('Product not found.');

    const prod = products[pIndex];
    let qtyChange = action.quantity;

    // Standardize transaction types
    if (action.type === 'stock_out' || action.type === 'damage') {
      qtyChange = -Math.abs(action.quantity);
    } else if (action.type === 'stock_in') {
      qtyChange = Math.abs(action.quantity);
    }

    // Safety checks
    const prospectiveQuantity = action.type === 'adjustment' 
      ? action.quantity 
      : prod.quantity + qtyChange;

    if (prospectiveQuantity < 0) {
      throw new Error(`Insufficient stock. Current: ${prod.quantity}. Requested reduction: ${Math.abs(qtyChange)}.`);
    }

    const now = new Date().toISOString();

    // Update Product quantity
    if (action.type === 'adjustment') {
      // Calculate diff for transaction log
      const diff = action.quantity - prod.quantity;
      prod.quantity = action.quantity;
      qtyChange = diff; // record difference in log
    } else {
      prod.quantity = prospectiveQuantity;
    }

    prod.updated_at = now;
    products[pIndex] = prod;
    setStorageData('products', products);

    // Record Transaction
    const transList = getStorageData<Transaction>('transactions', SEED_TRANSACTIONS);
    const newTrans: Transaction = {
      id: `t-${Date.now()}`,
      product_id: action.product_id,
      type: action.type,
      quantity: qtyChange,
      user_id: action.user_id,
      notes: action.notes,
      created_at: now
    };
    transList.push(newTrans);
    setStorageData('transactions', transList);

    // Evaluate Alerts & Audit activity
    await this.evaluateAlertsForProduct(prod);
    await this.logActivity(action.user_id, `Inventory ${action.type.replace('_', ' ')}`, {
      product: prod.name,
      sku: prod.sku,
      quantity: Math.abs(qtyChange),
      notes: action.notes
    });

    return newTrans;
  },

  // Alerts Management
  async getAlerts(): Promise<Alert[]> {
    const rawAlerts = getStorageData<Alert>('alerts', []);
    const products = getStorageData<Product>('products', SEED_PRODUCTS);
    
    // Automatically recalculate on-read to ensure alerts are fresh
    const activeAlerts: Alert[] = [];
    
    for (const prod of products) {
      if (prod.quantity === 0) {
        activeAlerts.push({
          id: `al-zero-${prod.id}`,
          product_id: prod.id,
          product_name: prod.name,
          sku: prod.sku,
          quantity: prod.quantity,
          reorder_threshold: prod.reorder_threshold,
          type: 'out_of_stock',
          resolved: false,
          created_at: prod.updated_at
        });
      } else if (prod.quantity <= prod.reorder_threshold) {
        activeAlerts.push({
          id: `al-low-${prod.id}`,
          product_id: prod.id,
          product_name: prod.name,
          sku: prod.sku,
          quantity: prod.quantity,
          reorder_threshold: prod.reorder_threshold,
          type: 'low_stock',
          resolved: false,
          created_at: prod.updated_at
        });
      }
    }

    return activeAlerts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async evaluateAlertsForProduct(product: Product): Promise<void> {
    const alerts = getStorageData<Alert>('alerts', []);
    
    // Remove previous alerts for this product
    const filtered = alerts.filter(a => a.product_id !== product.id);
    
    if (product.quantity === 0) {
      filtered.push({
        id: `al-zero-${product.id}`,
        product_id: product.id,
        type: 'out_of_stock',
        resolved: false,
        created_at: new Date().toISOString()
      });
    } else if (product.quantity <= product.reorder_threshold) {
      filtered.push({
        id: `al-low-${product.id}`,
        product_id: product.id,
        type: 'low_stock',
        resolved: false,
        created_at: new Date().toISOString()
      });
    }

    setStorageData('alerts', filtered);
  },

  // Activity logs
  async getActivities(): Promise<ActivityLog[]> {
    const raw = getStorageData<ActivityLog>('activities', SEED_ACTIVITIES);
    const profiles = getStorageData<Profile>('profiles', SEED_PROFILES);

    return raw.map(act => {
      const u = profiles.find(y => y.id === act.user_id);
      return {
        ...act,
        user_name: u ? u.full_name : 'Staff Member'
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async logActivity(userId: string, action: string, details?: Record<string, any>): Promise<ActivityLog> {
    const list = getStorageData<ActivityLog>('activities', SEED_ACTIVITIES);
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      user_id: userId,
      action,
      details,
      created_at: new Date().toISOString()
    };
    list.push(newLog);
    setStorageData('activities', list);
    return newLog;
  }
};
