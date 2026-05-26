"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Package,
  RefreshCw,
  History,
  Truck,
  Users,
  ShieldAlert,
  Settings,
  Bell,
  Plus,
  Search,
  Filter,
  TrendingUp,
  AlertTriangle,
  Download,
  UserCheck,
  UserX,
  ChevronDown,
  Check,
  Edit,
  Trash2,
  Building2,
  UserPlus,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { dbService, Product, Supplier, Transaction, Alert, ActivityLog, Profile } from '@/lib/db';
import { authService } from '@/lib/auth';

export default function DashboardPage() {
  // ----------------------------------------------------
  // States
  // ----------------------------------------------------
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Data lists
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [teamMembers, setTeamMembers] = useState<Profile[]>([]);

  // Search & Filter states
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [productStockLevel, setProductStockLevel] = useState('All');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('All');
  
  // Modals & Panels toggle
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false);
  const [isStockActionOpen, setIsStockActionOpen] = useState(false);
  
  // Form submission states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  // Form Fields
  const [newProduct, setNewProduct] = useState({
    name: '', sku: '', barcode: '', category: 'Electronics',
    quantity: 0, cost_price: 0, selling_price: 0, reorder_threshold: 5,
    supplier_id: '', image_url: 'quantum_desk_light'
  });

  const [editProductFields, setEditProductFields] = useState<Partial<Product>>({});
  
  const [newSupplier, setNewSupplier] = useState({
    name: '', contact_name: '', email: '', phone: '', address: ''
  });

  const [newTeamMember, setNewTeamMember] = useState({
    full_name: '', role: 'storekeeper' as 'admin' | 'manager' | 'storekeeper'
  });

  const [stockAction, setStockAction] = useState({
    product_id: '', type: 'stock_in' as 'stock_in' | 'stock_out' | 'damage' | 'adjustment',
    quantity: 1, notes: ''
  });

  // UI Toast Feedback
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Refs
  const roleSwitcherRef = useRef<HTMLDivElement>(null);
  const alertsDrawerRef = useRef<HTMLDivElement>(null);

  // ----------------------------------------------------
  // Initial Seeding & Lifecycle
  // ----------------------------------------------------
  useEffect(() => {
    // Set Current User
    setCurrentUser(authService.getCurrentUser());
    loadAllData();

    // Close drawers on outside click
    const handleOutsideClick = (e: MouseEvent) => {
      if (roleSwitcherRef.current && !roleSwitcherRef.current.contains(e.target as Node)) {
        setShowRoleSwitcher(false);
      }
      if (alertsDrawerRef.current && !alertsDrawerRef.current.contains(e.target as Node)) {
        // Only close if we didn't click the bell button
        const target = e.target as HTMLElement;
        if (!target.closest('.bell-btn')) {
          setIsAlertsOpen(false);
        }
      }
    };

    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const loadAllData = async () => {
    try {
      const prods = await dbService.getProducts();
      const sups = await dbService.getSuppliers();
      const trans = await dbService.getTransactions();
      const alts = await dbService.getAlerts();
      const acts = await dbService.getActivities();
      const tms = await dbService.getProfiles();

      setProducts(prods);
      setSuppliers(sups);
      setTransactions(trans);
      setAlerts(alts);
      setActivities(acts);
      setTeamMembers(tms);
    } catch (err) {
      console.error('Error loading database data:', err);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRoleChange = (roleProfile: Profile) => {
    authService.setCurrentUser(roleProfile);
    setCurrentUser(roleProfile);
    setShowRoleSwitcher(false);
    showToast(`Role switched to ${roleProfile.full_name} (${roleProfile.role.toUpperCase()})`, 'info');
    loadAllData();
  };

  // ----------------------------------------------------
  // Form Submit Handlers
  // ----------------------------------------------------
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    // Auth Check
    if (currentUser.role === 'storekeeper') {
      showToast('Storekeepers are not authorized to create products.', 'error');
      return;
    }

    try {
      await dbService.addProduct({
        name: newProduct.name,
        sku: newProduct.sku,
        barcode: newProduct.barcode || undefined,
        category: newProduct.category,
        quantity: Number(newProduct.quantity),
        cost_price: Number(newProduct.cost_price),
        selling_price: Number(newProduct.selling_price),
        reorder_threshold: Number(newProduct.reorder_threshold),
        supplier_id: newProduct.supplier_id || undefined,
        image_url: newProduct.image_url
      });

      showToast('Product successfully added to catalog.');
      setIsAddProductOpen(false);
      // Reset form
      setNewProduct({
        name: '', sku: '', barcode: '', category: 'Electronics',
        quantity: 0, cost_price: 0, selling_price: 0, reorder_threshold: 5,
        supplier_id: '', image_url: 'quantum_desk_light'
      });
      loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Error creating product', 'error');
    }
  };

  const handleEditProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedProduct) return;

    if (currentUser.role === 'storekeeper') {
      showToast('Storekeepers are not authorized to modify product configurations.', 'error');
      return;
    }

    try {
      await dbService.updateProduct(selectedProduct.id, {
        name: editProductFields.name,
        sku: editProductFields.sku,
        barcode: editProductFields.barcode || undefined,
        category: editProductFields.category,
        cost_price: editProductFields.cost_price ? Number(editProductFields.cost_price) : undefined,
        selling_price: editProductFields.selling_price ? Number(editProductFields.selling_price) : undefined,
        reorder_threshold: editProductFields.reorder_threshold ? Number(editProductFields.reorder_threshold) : undefined,
        supplier_id: editProductFields.supplier_id || undefined,
        image_url: editProductFields.image_url
      });

      showToast('Product configuration updated successfully.');
      setIsEditProductOpen(false);
      setSelectedProduct(null);
      loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Error updating product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!currentUser) return;
    if (currentUser.role !== 'admin') {
      showToast('Only Administrators are authorized to delete catalog items.', 'error');
      return;
    }

    if (confirm('Are you absolutely sure you want to permanently delete this product from the inventory catalog? This action will wipe all linked alerts.')) {
      try {
        await dbService.deleteProduct(id);
        showToast('Product successfully purged.');
        loadAllData();
      } catch (err: any) {
        showToast('Failed to delete product.', 'error');
      }
    }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbService.addSupplier(newSupplier);
      showToast('New Supplier profile created successfully.');
      setIsAddSupplierOpen(false);
      setNewSupplier({ name: '', contact_name: '', email: '', phone: '', address: '' });
      loadAllData();
    } catch (err) {
      showToast('Error registering supplier', 'error');
    }
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (currentUser.role !== 'admin') {
      showToast('Only Administrators can add staff users.', 'error');
      return;
    }

    try {
      await dbService.addProfile({
        id: `usr-${Date.now()}`,
        full_name: newTeamMember.full_name,
        role: newTeamMember.role,
        status: 'active'
      });
      showToast('Staff credentials generated successfully.');
      setIsAddTeamOpen(false);
      setNewTeamMember({ full_name: '', role: 'storekeeper' });
      loadAllData();
    } catch (err) {
      showToast('Error inviting team member', 'error');
    }
  };

  const handleToggleTeamStatus = async (id: string) => {
    if (!currentUser) return;
    if (currentUser.role !== 'admin') {
      showToast('Only Administrators can disable staff users.', 'error');
      return;
    }
    if (id === currentUser.id) {
      showToast('You cannot disable your own admin profile!', 'error');
      return;
    }

    try {
      await dbService.toggleProfileStatus(id);
      showToast('Team status toggled successfully.', 'info');
      loadAllData();
    } catch (err) {
      showToast('Error updating staff configuration', 'error');
    }
  };

  const handleStockActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!stockAction.product_id) {
      showToast('Please select a valid product to adjust.', 'error');
      return;
    }

    try {
      const prod = products.find(p => p.id === stockAction.product_id);
      if (!prod) return;

      await dbService.addTransaction({
        product_id: stockAction.product_id,
        type: stockAction.type,
        quantity: Number(stockAction.quantity),
        user_id: currentUser.id,
        notes: stockAction.notes || undefined
      });

      showToast(`Stock successfully updated: ${stockAction.type.toUpperCase()}`);
      setIsStockActionOpen(false);
      setStockAction({ product_id: '', type: 'stock_in', quantity: 1, notes: '' });
      loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Error executing stock action', 'error');
    }
  };

  const triggerFastStockAction = (prod: Product, actionType: 'stock_in' | 'stock_out') => {
    setSelectedProduct(prod);
    setStockAction({
      product_id: prod.id,
      type: actionType,
      quantity: 1,
      notes: `Quick dashboard ${actionType === 'stock_in' ? 'restock' : 'sales fulfillment'}`
    });
    setIsStockActionOpen(true);
  };

  // ----------------------------------------------------
  // Analytics Calculations
  // ----------------------------------------------------
  const totalProducts = products.length;
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.quantity * p.cost_price), 0);
  const totalRetailValue = products.reduce((acc, p) => acc + (p.quantity * p.selling_price), 0);
  const potentialProfit = totalRetailValue - totalInventoryValue;
  
  const lowStockCount = alerts.filter(a => a.type === 'low_stock').length;
  const outOfStockCount = alerts.filter(a => a.type === 'out_of_stock').length;

  // Chart 1: Products Categories
  const categoryDataMap = products.reduce((acc: Record<string, number>, p) => {
    acc[p.category] = (acc[p.category] || 0) + p.quantity;
    return acc;
  }, {});

  const COLORS = ['#006c49', '#10b981', '#494bd6', '#9699ff', '#f59e0b', '#ef4444'];
  const categoryChartData = Object.keys(categoryDataMap).map(cat => ({
    name: cat,
    value: categoryDataMap[cat]
  }));

  // Chart 2: Transaction History breakdown (Stock In vs Out)
  const monthlyTransactionData = [
    { name: 'Jan', stockIn: 30, stockOut: 20, damage: 2 },
    { name: 'Feb', stockIn: 45, stockOut: 32, damage: 1 },
    { name: 'Mar', stockIn: 60, stockOut: 48, damage: 5 },
    { name: 'Apr', stockIn: 55, stockOut: 50, damage: 0 },
    { name: 'May', stockIn: 72, stockOut: 58, damage: 3 },
  ];

  // Recent 5 activities
  const recentActivities = activities.slice(0, 5);

  // ----------------------------------------------------
  // Product Search/Filter Processor
  // ----------------------------------------------------
  const processedProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.sku.toLowerCase().includes(productSearch.toLowerCase()) ||
                          (p.barcode && p.barcode.includes(productSearch));
    
    const matchesCategory = productCategory === 'All' || p.category === productCategory;
    
    let matchesStock = true;
    if (productStockLevel === 'low') {
      matchesStock = p.quantity > 0 && p.quantity <= p.reorder_threshold;
    } else if (productStockLevel === 'out') {
      matchesStock = p.quantity === 0;
    } else if (productStockLevel === 'in') {
      matchesStock = p.quantity > p.reorder_threshold;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Unique categories list
  const uniqueCategories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // ----------------------------------------------------
  // Transaction Search/Filter Processor
  // ----------------------------------------------------
  const processedTransactions = transactions.filter(t => {
    if (transactionTypeFilter === 'All') return true;
    return t.type === transactionTypeFilter;
  });

  // ----------------------------------------------------
  // Export CSV Handler
  // ----------------------------------------------------
  const exportTransactionsToCSV = () => {
    if (processedTransactions.length === 0) {
      showToast('No transaction data to export.', 'error');
      return;
    }

    const headers = ['Transaction ID', 'SKU', 'Product Name', 'Action Type', 'Quantity', 'Store Keeper', 'Notes', 'Created At'];
    const rows = processedTransactions.map(t => [
      t.id,
      t.sku || 'N/A',
      t.product_name || 'N/A',
      t.type.toUpperCase(),
      t.quantity,
      t.user_name || 'N/A',
      t.notes || '',
      new Date(t.created_at).toLocaleString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `StockPilot_Transactions_Export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Transactions audit log exported in CSV format!');
  };

  // Custom high-fidelity CSS icon backgrounds for items
  const renderProductAvatar = (url?: string, name?: string) => {
    const initial = name ? name.substring(0, 2).toUpperCase() : 'SP';
    
    let gradColor = 'from-emerald-500 to-emerald-700';
    if (url === 'quantum_desk_light') gradColor = 'from-yellow-400 to-orange-500';
    if (url === 'aero_chair') gradColor = 'from-blue-500 to-indigo-600';
    if (url === 'mechanical_keyboard') gradColor = 'from-purple-500 to-pink-600';
    if (url === 'leather_journal') gradColor = 'from-amber-600 to-amber-900';
    if (url === 'headphone_stand') gradColor = 'from-teal-400 to-cyan-600';

    return (
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold bg-gradient-to-tr ${gradColor} shadow-inner shrink-0 text-xs`}>
        {initial}
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      
      {/* ----------------------------------------------------
          TOAST FEEDBACK PANEL
          ---------------------------------------------------- */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl text-white font-medium transition-all duration-300 transform scale-100 ${
          toast.type === 'success' ? 'bg-primary' : toast.type === 'error' ? 'bg-error' : 'bg-tertiary'
        }`}>
          <Sparkles className="w-5 h-5 shrink-0 animate-pulse" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* ----------------------------------------------------
          LEFT SIDEBAR (Slate theme anchor)
          ---------------------------------------------------- */}
      <aside className="w-[260px] bg-sidebar-bg flex flex-col justify-between select-none border-r border-slate-800 text-white shrink-0">
        <div>
          {/* Logo Brand area */}
          <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">StockPilot</h1>
              <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Enterprise v1.2</p>
            </div>
          </div>

          {/* Navigation rail items */}
          <nav className="mt-6 flex flex-col gap-1 pr-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`sidebar-link ${activeTab === 'dashboard' ? 'sidebar-link-active' : ''}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard View</span>
            </button>

            <button 
              onClick={() => setActiveTab('products')}
              className={`sidebar-link ${activeTab === 'products' ? 'sidebar-link-active' : ''}`}
            >
              <Package className="w-5 h-5" />
              <span>Products Catalog</span>
            </button>

            <button 
              onClick={() => setActiveTab('inventory')}
              className={`sidebar-link ${activeTab === 'inventory' ? 'sidebar-link-active' : ''}`}
            >
              <RefreshCw className="w-5 h-5" />
              <span>Stock Actions</span>
            </button>

            <button 
              onClick={() => setActiveTab('transactions')}
              className={`sidebar-link ${activeTab === 'transactions' ? 'sidebar-link-active' : ''}`}
            >
              <History className="w-5 h-5" />
              <span>Audit Trail Logs</span>
            </button>

            <button 
              onClick={() => setActiveTab('suppliers')}
              className={`sidebar-link ${activeTab === 'suppliers' ? 'sidebar-link-active' : ''}`}
            >
              <Truck className="w-5 h-5" />
              <span>Suppliers Contact</span>
            </button>

            {currentUser && currentUser.role === 'admin' && (
              <button 
                onClick={() => setActiveTab('team')}
                className={`sidebar-link ${activeTab === 'team' ? 'sidebar-link-active' : ''}`}
              >
                <Users className="w-5 h-5" />
                <span>Team Credentials</span>
              </button>
            )}

            <button 
              onClick={() => setActiveTab('settings')}
              className={`sidebar-link ${activeTab === 'settings' ? 'sidebar-link-active' : ''}`}
            >
              <Settings className="w-5 h-5" />
              <span>General Settings</span>
            </button>
          </nav>
        </div>

        {/* Footer Area with active staff identifier */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-primary-container uppercase">
                {currentUser.full_name.substring(0,2)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate text-slate-100">{currentUser.full_name}</p>
                <span className="text-[10px] bg-slate-800 text-slate-400 font-bold px-1.5 py-0.5 rounded border border-slate-700 uppercase">
                  {currentUser.role}
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ----------------------------------------------------
          RIGHT APPLICATION CANVAS
          ---------------------------------------------------- */}
      <main className="flex-1 flex flex-col bg-background overflow-hidden relative">
        
        {/* TOP BAR NAVIGATION */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-secondary shrink-0" />
            <h2 className="font-semibold text-slate-800 text-sm">Electronics Store Central HQ</h2>
          </div>

          <div className="flex items-center gap-4 relative">
            
            {/* Interactive Demo User Switcher */}
            <div className="relative" ref={roleSwitcherRef}>
              <button 
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition"
              >
                <span>Demo Switcher:</span>
                <span className="bg-primary text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">{currentUser?.role}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-500" />
              </button>

              {showRoleSwitcher && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-2xl z-40 py-1 overflow-hidden">
                  <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Active Persona</p>
                  </div>
                  {teamMembers.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => handleRoleChange(profile)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 transition ${
                        currentUser?.id === profile.id ? 'bg-emerald-50/50 text-primary font-semibold' : ''
                      }`}
                    >
                      <div>
                        <p>{profile.full_name}</p>
                        <span className="text-[9px] text-slate-400 font-bold uppercase">{profile.role}</span>
                      </div>
                      {currentUser?.id === profile.id && <Check className="w-4 h-4 text-primary shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notification triggers alerts drawer */}
            <button 
              onClick={() => setIsAlertsOpen(!isAlertsOpen)}
              className="bell-btn p-2 hover:bg-slate-100 rounded-full text-slate-600 transition shrink-0 relative"
            >
              <Bell className="w-5 h-5" />
              {alerts.length > 0 && (
                <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-error text-white font-bold text-[9px] flex items-center justify-center rounded-full ring-2 ring-white">
                  {alerts.length}
                </span>
              )}
            </button>

            {/* Alerts Sliding Drawer */}
            {isAlertsOpen && (
              <div 
                ref={alertsDrawerRef}
                className="absolute right-0 top-12 w-[340px] bg-white border border-slate-200 rounded-xl shadow-2xl z-40 max-h-[480px] flex flex-col overflow-hidden"
              >
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-error shrink-0" />
                    <h3 className="font-bold text-slate-800 text-sm">Low Stock Notifications</h3>
                  </div>
                  <span className="text-[10px] bg-error-container text-error font-bold px-2 py-0.5 rounded-full uppercase">
                    {alerts.length} ALERT{alerts.length !== 1 ? 'S' : ''}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[360px]">
                  {alerts.length === 0 ? (
                    <div className="p-8 text-center">
                      <Check className="w-8 h-8 text-primary mx-auto mb-2 opacity-50" />
                      <p className="text-xs text-slate-400 font-medium">All systems normal. Stock is healthy.</p>
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <div key={alert.id} className="p-3 text-xs bg-red-50/20 hover:bg-slate-50 transition flex gap-3">
                        <div className="mt-0.5 shrink-0">
                          <AlertTriangle className={`w-4 h-4 ${alert.type === 'out_of_stock' ? 'text-error' : 'text-amber-500'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{alert.product_name}</p>
                          <p className="text-slate-400 font-medium text-[10px]">SKU: {alert.sku} | Qty: {alert.quantity}</p>
                          <div className="mt-1.5 flex justify-between items-center">
                            <span className={`status-badge text-[9px] scale-95 origin-left ${
                              alert.type === 'out_of_stock' ? 'status-badge-out' : 'status-badge-low'
                            }`}>
                              {alert.type === 'out_of_stock' ? 'Out of stock' : 'Low stock'}
                            </span>
                            <button
                              onClick={() => {
                                // Fast redirect to restock action
                                setStockAction(prev => ({
                                  ...prev,
                                  product_id: alert.product_id,
                                  type: 'stock_in'
                                }));
                                setActiveTab('inventory');
                                setIsAlertsOpen(false);
                              }}
                              className="text-[10px] text-primary hover:text-primary-hover font-bold"
                            >
                              Restock Now
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </header>

        {/* ----------------------------------------------------
            TAB SCENARIOS CONTROLLER
            ---------------------------------------------------- */}
        <div className="flex-1 overflow-y-auto p-8">

          {/* TAB 1: ANALYTICS DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-8">
              
              {/* Overview Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="premium-card p-6 flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Catalog Products</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 mt-2">{totalProducts}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-2">Active tracked items</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-primary shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                </div>

                <div className="premium-card p-6 flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Inventory Cost Value</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 mt-2">${totalInventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                    <p className="text-[10px] text-primary font-bold mt-2">Retail: ${totalRetailValue.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>

                <div className="premium-card p-6 flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Low Stock alerts</p>
                    <h3 className="text-3xl font-extrabold text-amber-600 mt-2">{lowStockCount}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-2">Need reorder attention</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                </div>

                <div className="premium-card p-6 flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Out of Stock</p>
                    <h3 className="text-3xl font-extrabold text-error mt-2">{outOfStockCount}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-2">Immediate response required</p>
                  </div>
                  <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-error shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Data Visualisation Area charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Visual Chart 1: Volume movements */}
                <div className="premium-card p-6 lg:col-span-2 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Monthly Inventory Movement Volume</h4>
                      <p className="text-slate-400 text-[10px] font-medium">Tracking intake and sales throughput metrics</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>Stock In</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981] inline-block"></span>Stock Out</span>
                    </div>
                  </div>
                  
                  <div className="h-64 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyTransactionData}>
                        <defs>
                          <linearGradient id="colorStockIn" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#006c49" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#006c49" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorStockOut" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="stockIn" stroke="#006c49" strokeWidth={2.5} fillOpacity={1} fill="url(#colorStockIn)" />
                        <Area type="monotone" dataKey="stockOut" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorStockOut)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Visual Chart 2: Category Breakdown */}
                <div className="premium-card p-6 flex flex-col">
                  <h4 className="font-bold text-slate-800 text-sm mb-2">Category Share</h4>
                  <p className="text-slate-400 text-[10px] font-medium mb-6">Stock volume split by catalog tags</p>

                  <div className="h-48 flex-1 relative flex items-center justify-center">
                    {categoryChartData.length === 0 ? (
                      <p className="text-xs text-slate-400 font-medium">No stock tags to graph.</p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {categoryChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  {/* Custom Legend */}
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] font-semibold text-slate-600">
                    {categoryChartData.map((item, idx) => (
                      <div key={item.name} className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor: COLORS[idx % COLORS.length]}}></span>
                        <span className="truncate">{item.name} ({item.value})</span>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Bottom: Fast restock recommendation + Recent Activities list */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Fast Action recommendation */}
                <div className="premium-card p-6 lg:col-span-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <h4 className="font-bold text-slate-800 text-sm">Recommended Replenishment Orders</h4>
                    </div>
                    <p className="text-slate-400 text-xs mb-4">The following core materials have slipped below critical limits. Fast restock actions are suggested to prevent supply bottlenecks.</p>

                    <div className="space-y-3">
                      {products.filter(p => p.quantity <= p.reorder_threshold).slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/50 rounded-xl hover:border-slate-300 transition">
                          <div className="flex items-center gap-3">
                            {renderProductAvatar(item.image_url, item.name)}
                            <div>
                              <p className="text-xs font-bold text-slate-800">{item.name}</p>
                              <p className="text-[10px] text-slate-400">SKU: {item.sku} | Threshold: {item.reorder_threshold}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-extrabold text-error bg-red-50 border border-red-100 px-2 py-0.5 rounded">
                              {item.quantity === 0 ? 'Out of stock' : `${item.quantity} units left`}
                            </span>
                            <button
                              onClick={() => triggerFastStockAction(item, 'stock_in')}
                              className="text-xs bg-primary hover:bg-primary-hover text-white font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1 transition"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Restock</span>
                            </button>
                          </div>
                        </div>
                      ))}
                      {products.filter(p => p.quantity <= p.reorder_threshold).length === 0 && (
                        <div className="text-center py-6 text-xs text-slate-400 font-semibold bg-slate-50 rounded-xl">
                          🎉 Awesome! No low-stock reorder suggestions needed right now.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Audit Activity Tracker Feed */}
                <div className="premium-card p-6 flex flex-col">
                  <h4 className="font-bold text-slate-800 text-sm mb-4">Operational Activity Logs</h4>
                  
                  <div className="flex-1 space-y-4">
                    {recentActivities.map((act) => (
                      <div key={act.id} className="flex items-start gap-3 text-xs">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-slate-500 font-semibold font-mono">
                          {act.user_name?.substring(0,1).toUpperCase() || 'S'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-800 font-medium">
                            <span className="font-bold text-slate-900">{act.user_name}</span>: {act.action}
                          </p>
                          {act.details && act.details.sku && (
                            <p className="text-[10px] text-slate-400 font-mono truncate">{act.details.sku} | {act.details.name || act.details.product}</p>
                          )}
                          <span className="text-[9px] text-slate-400 font-semibold">
                            {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setActiveTab('transactions')}
                    className="w-full text-center text-xs text-primary hover:text-primary-hover font-bold pt-4 border-t border-slate-100 mt-4"
                  >
                    View All Activity Records
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: PRODUCT MANAGEMENT LIST */}
          {activeTab === 'products' && (
            <div className="flex flex-col gap-6 select-none">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Products Inventory Catalog</h3>
                  <p className="text-slate-400 text-xs mt-1">Manage items, SKUs, sales pricing, and safety reorder configurations.</p>
                </div>

                {currentUser && currentUser.role !== 'storekeeper' && (
                  <button
                    onClick={() => setIsAddProductOpen(true)}
                    className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-lg transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Product</span>
                  </button>
                )}
              </div>

              {/* Searching, Filters and Category selection Row */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                
                {/* Search query */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by Product Name, SKU, Barcode..."
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-primary focus:ring-2 focus:ring-emerald-50/50"
                  />
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto self-end md:self-auto">
                  {/* Category picker */}
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <select
                      value={productCategory}
                      onChange={(e) => setProductCategory(e.target.value)}
                      className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="All">All Categories</option>
                      {uniqueCategories.filter(c => c !== 'All').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Stock limits state filter */}
                  <select
                    value={productStockLevel}
                    onChange={(e) => setProductStockLevel(e.target.value)}
                    className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 outline-none"
                  >
                    <option value="All">All Stock Levels</option>
                    <option value="in">In Stock (Normal)</option>
                    <option value="low">Low Stock Alert</option>
                    <option value="out">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Data Table */}
              <div className="premium-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left premium-table">
                    <thead>
                      <tr>
                        <th>Product Details</th>
                        <th>SKU / Barcode</th>
                        <th>Category</th>
                        <th>Cost Price</th>
                        <th>Retail Price</th>
                        <th>In Stock</th>
                        <th>Status</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {processedProducts.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center py-12 text-slate-400 text-xs font-medium">
                            No product records found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        processedProducts.map((prod) => {
                          const isLow = prod.quantity > 0 && prod.quantity <= prod.reorder_threshold;
                          const isOut = prod.quantity === 0;

                          return (
                            <tr key={prod.id} className="hover:bg-slate-50/50 transition">
                              <td>
                                <div className="flex items-center gap-3">
                                  {renderProductAvatar(prod.image_url, prod.name)}
                                  <div>
                                    <p className="font-bold text-slate-900 text-xs">{prod.name}</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Updated: {new Date(prod.updated_at).toLocaleDateString()}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="font-mono text-xs font-semibold text-slate-600">
                                <div>{prod.sku}</div>
                                <div className="text-[10px] text-slate-400 font-normal">{prod.barcode || 'No barcode'}</div>
                              </td>
                              <td>
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                                  {prod.category}
                                </span>
                              </td>
                              <td className="font-semibold text-xs text-slate-700">${prod.cost_price.toFixed(2)}</td>
                              <td className="font-semibold text-xs text-slate-700">${prod.selling_price.toFixed(2)}</td>
                              <td className="font-bold text-xs text-slate-800">
                                {prod.quantity} units
                              </td>
                              <td>
                                <span className={`status-badge text-[10px] ${
                                  isOut ? 'status-badge-out' : isLow ? 'status-badge-low' : 'status-badge-in'
                                }`}>
                                  {isOut ? 'Out of stock' : isLow ? 'Low stock' : 'Healthy'}
                                </span>
                              </td>
                              <td className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  
                                  {/* Quick restock/sales triggers */}
                                  <button
                                    onClick={() => triggerFastStockAction(prod, 'stock_in')}
                                    title="Quick Stock In"
                                    className="p-1.5 hover:bg-slate-100 text-primary rounded-lg transition"
                                  >
                                    <ArrowUpRight className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => triggerFastStockAction(prod, 'stock_out')}
                                    disabled={prod.quantity === 0}
                                    title="Quick Stock Out"
                                    className="p-1.5 hover:bg-slate-100 text-error disabled:opacity-30 rounded-lg transition"
                                  >
                                    <ArrowDownRight className="w-4 h-4" />
                                  </button>

                                  {currentUser && currentUser.role !== 'storekeeper' && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setSelectedProduct(prod);
                                          setEditProductFields(prod);
                                          setIsEditProductOpen(true);
                                        }}
                                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      {currentUser.role === 'admin' && (
                                        <button
                                          onClick={() => handleDeleteProduct(prod.id)}
                                          className="p-1.5 hover:bg-slate-100 text-error rounded-lg transition"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: INVENTORY OPERATIONS ADJUSTMENTS */}
          {activeTab === 'inventory' && (
            <div className="max-w-2xl mx-auto flex flex-col gap-6">
              
              <div>
                <h3 className="text-xl font-bold text-slate-800">Operational Inventory Actions</h3>
                <p className="text-slate-400 text-xs mt-1">Direct stock entry logs, safety adjustments, and damage report tracking.</p>
              </div>

              <div className="premium-card p-8 bg-white border border-slate-200">
                <form onSubmit={handleStockActionSubmit} className="flex flex-col gap-6">
                  
                  {/* Select product */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Select Catalog Item</label>
                    <select
                      required
                      value={stockAction.product_id}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStockAction(prev => ({ ...prev, product_id: val }));
                        const selected = products.find(p => p.id === val);
                        if (selected) {
                          setSelectedProduct(selected);
                        }
                      }}
                      className="bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-50"
                    >
                      <option value="">-- Choose a Product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} (SKU: {p.sku} | In Stock: {p.quantity})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Stock level info helper */}
                  {selectedProduct && (
                    <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between border border-slate-200/50 text-xs">
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-slate-700">Category: {selectedProduct.category}</span>
                      </div>
                      <span className="font-extrabold text-slate-800">Current Qty: {selectedProduct.quantity} units</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Action types */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Log Adjustment Type</label>
                      <select
                        required
                        value={stockAction.type}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setStockAction(prev => ({ ...prev, type: val }));
                        }}
                        className="bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-50"
                      >
                        <option value="stock_in">Stock In (Intake / PO)</option>
                        <option value="stock_out">Stock Out (Sales Fulfill)</option>
                        <option value="damage">Damage Record (Wastage)</option>
                        {currentUser && currentUser.role !== 'storekeeper' && (
                          <option value="adjustment">Direct Quantity Adjustment</option>
                        )}
                      </select>
                    </div>

                    {/* Quantity input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        {stockAction.type === 'adjustment' ? 'Set Target Quantity' : 'Quantity Count'}
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={stockAction.quantity}
                        onChange={(e) => setStockAction(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                        className="premium-input text-xs"
                      />
                    </div>
                  </div>

                  {/* Adjustment Notes for audit logs */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Adjustment Notes / Justification</label>
                    <textarea
                      required
                      value={stockAction.notes}
                      onChange={(e) => setStockAction(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Input justification for stock changes. E.g. Received PO-9482, Damage identified in room B, etc."
                      rows={3}
                      className="premium-input text-xs resize-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition"
                  >
                    Post Stock Adjustment
                  </button>

                </form>
              </div>

            </div>
          )}

          {/* TAB 4: DETAILED TRANSACTION AUDIT TRAIL LOGS */}
          {activeTab === 'transactions' && (
            <div className="flex flex-col gap-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Operational Audit Trail</h3>
                  <p className="text-slate-400 text-xs mt-1">Session transaction logs capturing precise stock flow and user accountability.</p>
                </div>

                <button
                  onClick={exportTransactionsToCSV}
                  className="bg-secondary hover:bg-slate-700 text-white font-semibold py-2 px-4 rounded-xl flex items-center gap-2 border border-slate-600 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Transactions Type picker */}
              <div className="flex gap-4 p-4 bg-white border border-slate-200 rounded-2xl">
                <button
                  onClick={() => setTransactionTypeFilter('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    transactionTypeFilter === 'All' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All Transactions
                </button>
                <button
                  onClick={() => setTransactionTypeFilter('stock_in')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    transactionTypeFilter === 'stock_in' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Stock In
                </button>
                <button
                  onClick={() => setTransactionTypeFilter('stock_out')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    transactionTypeFilter === 'stock_out' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Stock Out
                </button>
                <button
                  onClick={() => setTransactionTypeFilter('damage')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    transactionTypeFilter === 'damage' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Damage logs
                </button>
                <button
                  onClick={() => setTransactionTypeFilter('adjustment')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    transactionTypeFilter === 'adjustment' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Adjustments
                </button>
              </div>

              {/* Data Table */}
              <div className="premium-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left premium-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Product & SKU</th>
                        <th>Action Type</th>
                        <th>Quantity delta</th>
                        <th>Responsible Officer</th>
                        <th>Justification Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {processedTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-12 text-slate-400 text-xs font-medium">
                            No transaction data matching this criteria.
                          </td>
                        </tr>
                      ) : (
                        processedTransactions.map((t) => (
                          <tr key={t.id} className="hover:bg-slate-50/50 transition">
                            <td className="text-xs text-slate-500 font-medium">
                              {new Date(t.created_at).toLocaleString(undefined, {
                                year: 'numeric', month: 'short', day: 'numeric',
                                hour: '2-digit', minute: '2-digit', second: '2-digit'
                              })}
                            </td>
                            <td>
                              <div>
                                <p className="font-bold text-slate-900 text-xs">{t.product_name}</p>
                                <p className="font-mono text-[10px] text-slate-400 font-semibold">{t.sku}</p>
                              </div>
                            </td>
                            <td>
                              <span className={`status-badge text-[9px] ${
                                t.type === 'stock_in' 
                                  ? 'status-badge-in' 
                                  : t.type === 'damage' 
                                    ? 'status-badge-out' 
                                    : t.type === 'stock_out' 
                                      ? 'bg-blue-50 text-blue-700' 
                                      : 'bg-slate-100 text-slate-600'
                              }`}>
                                {t.type.replace('_', ' ')}
                              </span>
                            </td>
                            <td className={`font-mono text-xs font-extrabold ${
                              t.quantity > 0 ? 'text-primary' : 'text-error'
                            }`}>
                              {t.quantity > 0 ? `+${t.quantity}` : t.quantity} units
                            </td>
                            <td className="text-xs font-semibold text-slate-700">{t.user_name}</td>
                            <td className="text-xs text-slate-500 max-w-[240px] truncate" title={t.notes}>
                              {t.notes || <span className="text-slate-300 italic">No description provided</span>}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: SUPPLIER MANAGEMENT */}
          {activeTab === 'suppliers' && (
            <div className="flex flex-col gap-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Suppliers Registry</h3>
                  <p className="text-slate-400 text-xs mt-1">Manage vendor contacts, details, and inventory logistics connections.</p>
                </div>

                <button
                  onClick={() => setIsAddSupplierOpen(true)}
                  className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-lg transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Supplier</span>
                </button>
              </div>

              {/* Grid cards of suppliers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {suppliers.map(sup => (
                  <div key={sup.id} className="premium-card p-6 bg-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-primary flex items-center justify-center font-bold">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{sup.name}</h4>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase">ID: {sup.id}</p>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Contact:</span>
                          <span className="font-semibold">{sup.contact_name || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Email:</span>
                          <span className="font-mono">{sup.email || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Phone:</span>
                          <span className="font-semibold">{sup.phone || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col mt-2">
                          <span className="text-slate-400 font-medium">Address:</span>
                          <span className="mt-1 leading-relaxed">{sup.address || 'No address logged'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 mt-6 pt-4 flex justify-between items-center text-[10px] font-semibold text-slate-400">
                      <span>Connected: {new Date(sup.created_at).toLocaleDateString()}</span>
                      <span className="bg-emerald-50 text-primary px-2 py-0.5 rounded border border-emerald-100">
                        {products.filter(p => p.supplier_id === sup.id).length} Active Products
                      </span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 6: TEAM / ROLE USER MANAGEMENT */}
          {activeTab === 'team' && currentUser && currentUser.role === 'admin' && (
            <div className="flex flex-col gap-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Team Credentials & Permissions</h3>
                  <p className="text-slate-400 text-xs mt-1">Configure staff user profiles, operational roles, and enable/disable account access.</p>
                </div>

                <button
                  onClick={() => setIsAddTeamOpen(true)}
                  className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-lg transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Invite User</span>
                </button>
              </div>

              {/* User management list */}
              <div className="premium-card overflow-hidden bg-white border border-slate-200">
                <table className="w-full text-left premium-table">
                  <thead>
                    <tr>
                      <th>Staff Name</th>
                      <th>Permissions Role</th>
                      <th>Account Status</th>
                      <th>Creation Date</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {teamMembers.map(member => (
                      <tr key={member.id} className="hover:bg-slate-50/50 transition">
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 uppercase">
                              {member.full_name.substring(0,2)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-xs">{member.full_name}</p>
                              <p className="text-[10px] text-slate-400 font-semibold font-mono">{member.id}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge text-[9px] ${
                            member.role === 'admin' ? 'bg-purple-100 text-purple-700' : member.role === 'manager' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {member.role.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge text-[9px] ${
                            member.status === 'active' ? 'status-badge-in' : 'status-badge-out'
                          }`}>
                            {member.status}
                          </span>
                        </td>
                        <td className="text-slate-500 font-medium">
                          {new Date(member.created_at).toLocaleDateString()}
                        </td>
                        <td className="text-right">
                          {member.id !== currentUser.id && (
                            <button
                              onClick={() => handleToggleTeamStatus(member.id)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition ${
                                member.status === 'active'
                                  ? 'border-red-200 text-error hover:bg-red-50'
                                  : 'border-emerald-200 text-primary hover:bg-emerald-50'
                              }`}
                            >
                              {member.status === 'active' ? 'Deactivate Access' : 'Activate Access'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* TAB 7: GENERAL SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto flex flex-col gap-6">
              
              <div>
                <h3 className="text-xl font-bold text-slate-800">Store Settings</h3>
                <p className="text-slate-400 text-xs mt-1">Configure workspace rules, alerts reorder criteria, and profile settings.</p>
              </div>

              <div className="premium-card p-6 space-y-6">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm mb-4 border-b border-slate-100 pb-2">Business Profile</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-500">Store Front Name</label>
                      <input type="text" defaultValue="Electronics Store Central HQ" className="premium-input bg-slate-50" readOnly />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-500">Business Sector</label>
                      <input type="text" defaultValue="Retail Electronics & Accessories" className="premium-input bg-slate-50" readOnly />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 text-sm mb-4 border-b border-slate-100 pb-2">Alert Threshold Configuration</h4>
                  <div className="flex flex-col gap-1.5 text-xs">
                    <label className="font-bold text-slate-500">Default Reorder Point Warning</label>
                    <input type="number" defaultValue={5} className="premium-input" />
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-1">Default count metric trigger that signals a low-stock event if a product has no customized safety limit specified.</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 text-sm mb-4 border-b border-slate-100 pb-2">Theme & System Settings</h4>
                  <div className="flex items-center justify-between text-xs py-2">
                    <div>
                      <p className="font-bold text-slate-700">Real-Time Sync Channel</p>
                      <p className="text-[10px] text-slate-400">Subscribe to updates immediately as they hit the databases.</p>
                    </div>
                    <div className="w-11 h-6 rounded-full bg-primary flex items-center justify-end px-1.5 cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </main>

      {/* ----------------------------------------------------
          MODAL DRAWER: CREATE PRODUCT
          ---------------------------------------------------- */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-[500px] border border-slate-200 overflow-hidden select-none">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Add Product to Catalog</h3>
              <button onClick={() => setIsAddProductOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleAddProduct} className="p-6 flex flex-col gap-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Product Name *</label>
                  <input
                    type="text" required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="E.g. Wireless Mouse"
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Unique SKU *</label>
                  <input
                    type="text" required
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, sku: e.target.value.toUpperCase() }))}
                    placeholder="E.g. ELEC-WMS-05"
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Barcode</label>
                  <input
                    type="text"
                    value={newProduct.barcode}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, barcode: e.target.value }))}
                    placeholder="E.g. 74892019"
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Category *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, category: e.target.value }))}
                    className="premium-input bg-white"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Office Furniture">Office Furniture</option>
                    <option value="Stationery">Stationery</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Quantity *</label>
                  <input
                    type="number" required min={0}
                    value={newProduct.quantity}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Cost Price ($) *</label>
                  <input
                    type="number" required min={0} step="0.01"
                    value={newProduct.cost_price}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, cost_price: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Selling Price ($) *</label>
                  <input
                    type="number" required min={0} step="0.01"
                    value={newProduct.selling_price}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, selling_price: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Reorder Threshold *</label>
                  <input
                    type="number" required min={0}
                    value={newProduct.reorder_threshold}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, reorder_threshold: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Select Supplier</label>
                  <select
                    value={newProduct.supplier_id}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, supplier_id: e.target.value }))}
                    className="premium-input bg-white"
                  >
                    <option value="">-- None --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Select placeholder style class */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Display Color Aesthetic Group</label>
                <select
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, image_url: e.target.value }))}
                  className="premium-input bg-white"
                >
                  <option value="quantum_desk_light">Yellow-Orange Gradient</option>
                  <option value="aero_chair">Blue-Indigo Gradient</option>
                  <option value="mechanical_keyboard">Purple-Pink Gradient</option>
                  <option value="leather_journal">Amber-Gold Gradient</option>
                  <option value="headphone_stand">Teal-Cyan Gradient</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition animate-pulse-subtle"
              >
                Create Product Record
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL DRAWER: EDIT PRODUCT CONFIG
          ---------------------------------------------------- */}
      {isEditProductOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-[500px] border border-slate-200 overflow-hidden select-none">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Edit Product: {selectedProduct.name}</h3>
              <button onClick={() => {
                setIsEditProductOpen(false);
                setSelectedProduct(null);
              }} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleEditProductSubmit} className="p-6 flex flex-col gap-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Product Name *</label>
                  <input
                    type="text" required
                    value={editProductFields.name || ''}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, name: e.target.value }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Unique SKU *</label>
                  <input
                    type="text" required
                    value={editProductFields.sku || ''}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, sku: e.target.value.toUpperCase() }))}
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Barcode</label>
                  <input
                    type="text"
                    value={editProductFields.barcode || ''}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, barcode: e.target.value }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Category *</label>
                  <select
                    value={editProductFields.category || 'Electronics'}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, category: e.target.value }))}
                    className="premium-input bg-white"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Office Furniture">Office Furniture</option>
                    <option value="Stationery">Stationery</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Cost Price ($) *</label>
                  <input
                    type="number" required min={0} step="0.01"
                    value={editProductFields.cost_price || 0}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, cost_price: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Selling Price ($) *</label>
                  <input
                    type="number" required min={0} step="0.01"
                    value={editProductFields.selling_price || 0}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, selling_price: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Reorder Threshold *</label>
                  <input
                    type="number" required min={0}
                    value={editProductFields.reorder_threshold || 5}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, reorder_threshold: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Select Supplier</label>
                  <select
                    value={editProductFields.supplier_id || ''}
                    onChange={(e) => setEditProductFields(prev => ({ ...prev, supplier_id: e.target.value }))}
                    className="premium-input bg-white"
                  >
                    <option value="">-- None --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Display Color Aesthetic Group</label>
                <select
                  value={editProductFields.image_url || 'quantum_desk_light'}
                  onChange={(e) => setEditProductFields(prev => ({ ...prev, image_url: e.target.value }))}
                  className="premium-input bg-white"
                >
                  <option value="quantum_desk_light">Yellow-Orange Gradient</option>
                  <option value="aero_chair">Blue-Indigo Gradient</option>
                  <option value="mechanical_keyboard">Purple-Pink Gradient</option>
                  <option value="leather_journal">Amber-Gold Gradient</option>
                  <option value="headphone_stand">Teal-Cyan Gradient</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition"
              >
                Apply Product Changes
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL DRAWER: CREATE SUPPLIER PROFILE
          ---------------------------------------------------- */}
      {isAddSupplierOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-[450px] border border-slate-200 overflow-hidden select-none">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Register Supplier Profile</h3>
              <button onClick={() => setIsAddSupplierOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleAddSupplier} className="p-6 flex flex-col gap-4 text-xs">
              
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Supplier Name *</label>
                <input
                  type="text" required
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="E.g. Apex Office Supplies"
                  className="premium-input"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Contact Officer Name</label>
                <input
                  type="text"
                  value={newSupplier.contact_name}
                  onChange={(e) => setNewSupplier(prev => ({ ...prev, contact_name: e.target.value }))}
                  placeholder="E.g. Jennifer Lane"
                  className="premium-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Email Address</label>
                  <input
                    type="email"
                    value={newSupplier.email}
                    onChange={(e) => setNewSupplier(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="E.g. sales@supplier.com"
                    className="premium-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Phone Number</label>
                  <input
                    type="text"
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="E.g. +1 555-903-8822"
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Office Address</label>
                <textarea
                  value={newSupplier.address}
                  onChange={(e) => setNewSupplier(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Input physical address"
                  rows={2}
                  className="premium-input resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition"
              >
                Register Vendor
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL DRAWER: CREATE TEAM MEMBER (Admin only)
          ---------------------------------------------------- */}
      {isAddTeamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-[400px] border border-slate-200 overflow-hidden select-none">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Add Staff Credentials</h3>
              <button onClick={() => setIsAddTeamOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleAddTeamMember} className="p-6 flex flex-col gap-4 text-xs">
              
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Staff Full Name *</label>
                <input
                  type="text" required
                  value={newTeamMember.full_name}
                  onChange={(e) => setNewTeamMember(prev => ({ ...prev, full_name: e.target.value }))}
                  placeholder="E.g. John Doe"
                  className="premium-input"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Assigned Access Level Role *</label>
                <select
                  value={newTeamMember.role}
                  onChange={(e) => setNewTeamMember(prev => ({ ...prev, role: e.target.value as any }))}
                  className="premium-input bg-white"
                >
                  <option value="storekeeper">Store Keeper (Operations Only)</option>
                  <option value="manager">Store Manager (Logs, Edits & Inventory)</option>
                  <option value="admin">Administrator (Full System Access)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition"
              >
                Create Staff Account
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL DRAWER: QUICK STOCK ADJUSTMENT MODAL
          ---------------------------------------------------- */}
      {isStockActionOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-[450px] border border-slate-200 overflow-hidden select-none">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Quick Adjustment: {selectedProduct.name}</h3>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">SKU: {selectedProduct.sku}</p>
              </div>
              <button onClick={() => {
                setIsStockActionOpen(false);
                setSelectedProduct(null);
              }} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleStockActionSubmit} className="p-6 flex flex-col gap-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Adjustment Type *</label>
                  <select
                    value={stockAction.type}
                    onChange={(e) => setStockAction(prev => ({ ...prev, type: e.target.value as any }))}
                    className="premium-input bg-white"
                  >
                    <option value="stock_in">Stock In (Receival)</option>
                    <option value="stock_out">Stock Out (Deduction)</option>
                    <option value="damage">Damage (Loss Log)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-600">Quantity (Units) *</label>
                  <input
                    type="number" required min={1}
                    value={stockAction.quantity}
                    onChange={(e) => setStockAction(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-600">Adjustment Notes / Details *</label>
                <textarea
                  required
                  value={stockAction.notes}
                  onChange={(e) => setStockAction(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="E.g. Received PO shipment, Sales order checkout, etc."
                  rows={2}
                  className="premium-input resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl shadow-lg transition"
              >
                Log Transaction
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
