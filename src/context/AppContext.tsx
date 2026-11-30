import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  Customer,
  Vendor,
  Product,
  Unit,
  Driver,
  Vehicle,
  POCustomer,
  POCustomerItem,
  POVendor,
  POVendorItem,
  GoodsReceipt,
  GoodsReceiptItem,
  DeliveryNote,
  DeliveryNoteItem,
  Invoice,
  InvoiceItem,
  StockMovement,
  ActivityLog,
  CompanySettings,
  DocumentStatus,
  PaymentStatus,
  User,
} from '../types';
import {
  initialCustomers,
  initialVendors,
  initialProducts,
  initialUnits,
  initialDrivers,
  initialVehicles,
  initialPOCustomers,
  initialPOVendors,
  initialGoodsReceipts,
  initialDeliveryNotes,
  initialInvoices,
  initialStockMovements,
  initialActivities,
  initialCompanySettings,
  initialUsers,
} from '../data/initialData';
import { apiService } from '../services/apiService';

export interface DocumentChainData {
  poCustomer?: POCustomer;
  poVendors: POVendor[];
  goodsReceipts: GoodsReceipt[];
  deliveryNotes: DeliveryNote[];
  invoices: Invoice[];
  overallStatus: string;
  stepProgress: {
    poCustomerDone: boolean;
    poVendorDone: boolean;
    ttbDone: boolean;
    sjDone: boolean;
    invoiceDone: boolean;
  };
}

interface AppContextType {
  // Navigation & View
  currentView: string;
  setCurrentView: (view: string) => void;
  selectedDocForChain: { type: string; id: string } | null;
  setSelectedDocForChain: (doc: { type: string; id: string } | null) => void;
  selectedDocForPrint: { type: 'poc' | 'pov' | 'ttb' | 'sj' | 'inv'; id: string } | null;
  setSelectedDocForPrint: (doc: { type: 'poc' | 'pov' | 'ttb' | 'sj' | 'inv'; id: string } | null) => void;

  // Master Data
  customers: Customer[];
  vendors: Vendor[];
  products: Product[];
  units: Unit[];
  drivers: Driver[];
  vehicles: Vehicle[];
  companySettings: CompanySettings;
  updateCompanySettings: (settings: CompanySettings) => void;

  // Master Data CRUD
  addCustomer: (cust: Omit<Customer, 'id'>) => Customer;
  updateCustomer: (id: string, cust: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addVendor: (vend: Omit<Vendor, 'id'>) => Vendor;
  updateVendor: (id: string, vend: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
  addProduct: (prod: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, prod: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addDriver: (drv: Omit<Driver, 'id'>) => Driver;
  updateDriver: (id: string, drv: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;
  addVehicle: (veh: Omit<Vehicle, 'id'>) => Vehicle;
  updateVehicle: (id: string, veh: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  // Transactions
  poCustomers: POCustomer[];
  poVendors: POVendor[];
  goodsReceipts: GoodsReceipt[];
  deliveryNotes: DeliveryNote[];
  invoices: Invoice[];
  stockMovements: StockMovement[];
  activities: ActivityLog[];

  // Auto-chain creation methods
  createPOCustomer: (data: Omit<POCustomer, 'id' | 'createdAt' | 'status'>, andCreatePOVendor?: boolean) => POCustomer;
  updatePOCustomer: (id: string, data: Partial<POCustomer>) => void;
  deletePOCustomer: (id: string) => void;

  createPOVendor: (data: Omit<POVendor, 'id' | 'createdAt' | 'status'>) => POVendor;
  updatePOVendor: (id: string, data: Partial<POVendor>) => void;
  deletePOVendor: (id: string) => void;

  createGoodsReceipt: (data: Omit<GoodsReceipt, 'id' | 'createdAt' | 'status'>) => GoodsReceipt;
  updateGoodsReceipt: (id: string, data: Partial<GoodsReceipt>) => void;
  deleteGoodsReceipt: (id: string) => void;

  createDeliveryNote: (data: Omit<DeliveryNote, 'id' | 'createdAt' | 'status'>) => DeliveryNote;
  updateDeliveryNote: (id: string, data: Partial<DeliveryNote>) => void;
  deleteDeliveryNote: (id: string) => void;

  createInvoice: (data: Omit<Invoice, 'id' | 'createdAt' | 'status'>) => Invoice;
  updateInvoice: (id: string, data: Partial<Invoice>) => void;
  updateInvoicePaymentStatus: (id: string, status: PaymentStatus) => void;
  deleteInvoice: (id: string) => void;

  // Sequence generators
  getNextPOCustomerNumber: () => { nomorPO: string; sequence: number };
  getNextPOVendorNumber: (customerKode: string) => string;
  getNextTTBNumber: (vendorKode: string) => string;
  getNextSJNumber: (customerKode: string) => string;
  getNextInvoiceNumber: (customerKode: string) => string;

  // Resolvers & Helpers
  getDocumentChain: (docType: string, docId: string) => DocumentChainData | null;
  getStockCard: (productId: string) => StockMovement[];
  globalSearch: (query: string) => {
    poCustomers: POCustomer[];
    poVendors: POVendor[];
    goodsReceipts: GoodsReceipt[];
    deliveryNotes: DeliveryNote[];
    invoices: Invoice[];
    products: Product[];
    customers: Customer[];
  };
  resetAllDataToDemo: () => void;
  resetToDefaultData: () => void;

  // Authentication & User Session
  currentUser: User | null;
  users: User[];
  login: (usernameOrEmail: string, password?: string) => { success: boolean; message?: string };
  loginAs: (userIdOrRole: string) => void;
  logout: () => void;
  updateAdminProfile: (data: { nama: string; jabatan?: string; email?: string; username?: string }) => void;

  // Localhost Database & PHP REST API
  isDbConnected: boolean;
  dbInfo: { database: string; host: string; tablesCount: number } | null;
  apiUrl: string;
  setApiUrl: (url: string) => void;
  checkDbConnection: () => Promise<boolean>;
  syncDataFromDb: () => Promise<boolean>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'ams_erp_v1_';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation State
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedDocForChain, setSelectedDocForChain] = useState<{ type: string; id: string } | null>(null);
  const [selectedDocForPrint, setSelectedDocForPrint] = useState<{ type: 'poc' | 'pov' | 'ttb' | 'sj' | 'inv'; id: string } | null>(null);

  // Storage helper
  const loadStored = <T,>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const sanitizeStockMovements = (list: StockMovement[]): StockMovement[] => {
    const seen = new Set<string>();
    return list.map((item, idx) => {
      let itemId = item.id || `sm-${idx}`;
      if (seen.has(itemId)) {
        itemId = `${itemId}-dup-${idx}-${Math.random().toString(36).substring(2, 6)}`;
      }
      seen.add(itemId);
      return { ...item, id: itemId };
    });
  };

  // State initialization
  const [companySettings, setCompanySettings] = useState<CompanySettings>(() =>
    loadStored('companySettings', initialCompanySettings)
  );
  const [customers, setCustomers] = useState<Customer[]>(() => loadStored('customers', initialCustomers));
  const [vendors, setVendors] = useState<Vendor[]>(() => loadStored('vendors', initialVendors));
  const [products, setProducts] = useState<Product[]>(() => loadStored('products', initialProducts));
  const [units] = useState<Unit[]>(() => loadStored('units', initialUnits));
  const [drivers, setDrivers] = useState<Driver[]>(() => loadStored('drivers', initialDrivers));
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadStored('vehicles', initialVehicles));

  const [poCustomers, setPOCustomers] = useState<POCustomer[]>(() => loadStored('poCustomers', initialPOCustomers));
  const [poVendors, setPOVendors] = useState<POVendor[]>(() => loadStored('poVendors', initialPOVendors));
  const [goodsReceipts, setGoodsReceipts] = useState<GoodsReceipt[]>(() => loadStored('goodsReceipts', initialGoodsReceipts));
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>(() => loadStored('deliveryNotes', initialDeliveryNotes));
  const [invoices, setInvoices] = useState<Invoice[]>(() => loadStored('invoices', initialInvoices));
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    sanitizeStockMovements(loadStored('stockMovements', initialStockMovements))
  );
  const [activities, setActivities] = useState<ActivityLog[]>(() => loadStored('activities', initialActivities));

  // Database / Localhost MySQL State
  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);
  const [dbInfo, setDbInfo] = useState<{ database: string; host: string; tablesCount: number } | null>(null);
  const [apiUrl, setApiUrlState] = useState<string>(() => apiService.getBaseUrl());

  const setApiUrl = (url: string) => {
    apiService.setBaseUrl(url);
    setApiUrlState(apiService.getBaseUrl());
    checkDbConnection();
  };

  const syncDataFromDb = async (): Promise<boolean> => {
    try {
      const data = await apiService.fetchFullSync();
      if (!data) return false;

      if (data.companySettings) setCompanySettings(data.companySettings);
      if (data.customers && data.customers.length > 0) setCustomers(data.customers);
      if (data.vendors && data.vendors.length > 0) setVendors(data.vendors);
      if (data.products && data.products.length > 0) setProducts(data.products);
      if (data.drivers && data.drivers.length > 0) setDrivers(data.drivers);
      if (data.vehicles && data.vehicles.length > 0) setVehicles(data.vehicles);
      if (data.poCustomers) setPOCustomers(data.poCustomers);
      if (data.poVendors) setPOVendors(data.poVendors);
      if (data.goodsReceipts) setGoodsReceipts(data.goodsReceipts);
      if (data.deliveryNotes) setDeliveryNotes(data.deliveryNotes);
      if (data.invoices) setInvoices(data.invoices);
      if (data.stockMovements && data.stockMovements.length > 0) {
        setStockMovements(sanitizeStockMovements(data.stockMovements));
      }
      if (data.activities && data.activities.length > 0) setActivities(data.activities);

      return true;
    } catch {
      return false;
    }
  };

  const checkDbConnection = async (): Promise<boolean> => {
    const res = await apiService.testConnection();
    setIsDbConnected(res.connected);
    if (res.connected) {
      setDbInfo({
        database: res.database || 'ams_db',
        host: res.host || 'localhost',
        tablesCount: res.tablesCount || 0,
      });
      // Automatically pull latest data from MySQL database
      await syncDataFromDb();
      return true;
    } else {
      setDbInfo(null);
      return false;
    }
  };

  // Test database connection on component mount
  useEffect(() => {
    checkDbConnection();
  }, []);

  // Users & Auth Session
  const [users, setUsers] = useState<User[]>(() => loadStored<User[]>('users', initialUsers));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    return loadStored<User | null>('currentUser', null);
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'users', JSON.stringify(users));
  }, [users]);

  const updateAdminProfile = (data: { nama: string; jabatan?: string; email?: string; username?: string }) => {
    const cleanName = data.nama.trim();
    const computedInitials =
      cleanName
        .split(' ')
        .filter((w) => w.length > 0 && !w.endsWith('.'))
        .map((w) => w[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'AD';

    setUsers((prev) =>
      prev.map((u, idx) =>
        u.id === 'user-admin' || u.role === 'admin' || idx === 0
          ? {
              ...u,
              nama: cleanName || u.nama,
              jabatan: data.jabatan !== undefined ? data.jabatan : u.jabatan,
              email: data.email !== undefined ? data.email : u.email,
              username: data.username !== undefined && data.username.trim() ? data.username.trim() : u.username,
              initials: computedInitials,
            }
          : u
      )
    );

    setCurrentUser((prev) => {
      if (!prev) return prev;
      if (prev.id === 'user-admin' || prev.role === 'admin') {
        return {
          ...prev,
          nama: cleanName || prev.nama,
          jabatan: data.jabatan !== undefined ? data.jabatan : prev.jabatan,
          email: data.email !== undefined ? data.email : prev.email,
          username: data.username !== undefined && data.username.trim() ? data.username.trim() : prev.username,
          initials: computedInitials,
        };
      }
      return prev;
    });
  };

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_PREFIX + 'currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_PREFIX + 'currentUser');
    }
  }, [currentUser]);

  const login = (usernameOrEmail: string, password?: string): { success: boolean; message?: string } => {
    const cleanInput = usernameOrEmail.trim().toLowerCase();
    const adminUser = users[0] || initialUsers[0];

    if (
      cleanInput === 'admin' ||
      cleanInput === 'admin@ams.co.id' ||
      cleanInput === adminUser.username.toLowerCase() ||
      cleanInput === adminUser.email.toLowerCase()
    ) {
      setCurrentUser(adminUser);
      return { success: true };
    }

    return {
      success: false,
      message: 'Username / Email tidak valid. Silakan gunakan kredensial Administrator (admin / admin@ams.co.id).',
    };
  };

  const loginAs = (userIdOrRole: string) => {
    const found =
      users.find((u) => u.id === userIdOrRole || u.role === userIdOrRole || u.username === userIdOrRole) ||
      users[0];
    setCurrentUser(found);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'companySettings', JSON.stringify(companySettings));
  }, [companySettings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'customers', JSON.stringify(customers));
  }, [customers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'vendors', JSON.stringify(vendors));
  }, [vendors]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'drivers', JSON.stringify(drivers));
  }, [drivers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'vehicles', JSON.stringify(vehicles));
  }, [vehicles]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'poCustomers', JSON.stringify(poCustomers));
  }, [poCustomers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'poVendors', JSON.stringify(poVendors));
  }, [poVendors]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'goodsReceipts', JSON.stringify(goodsReceipts));
  }, [goodsReceipts]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'deliveryNotes', JSON.stringify(deliveryNotes));
  }, [deliveryNotes]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'invoices', JSON.stringify(invoices));
  }, [invoices]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'stockMovements', JSON.stringify(stockMovements));
  }, [stockMovements]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'activities', JSON.stringify(activities));
  }, [activities]);

  const addActivity = (type: ActivityLog['type'], title: string, docNumber: string, docId: string, partnerName: string, details: string) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newAct: ActivityLog = {
      id: `act-${Date.now()}`,
      timestamp: formatted,
      type,
      title,
      docNumber,
      docId,
      partnerName,
      details,
    };
    setActivities((prev) => [newAct, ...prev.slice(0, 49)]);
  };

  // Sequence Generators
  const getNextPOCustomerNumber = () => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = poCustomers.length + 1;
    return {
      nomorPO: `PO-AMS/${year}/${month}-${String(count).padStart(3, '0')}`,
      sequence: count,
    };
  };

  const getNextPOVendorNumber = (customerKode: string) => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const custPrefix = (customerKode || 'GEN').toUpperCase();
    const count = poVendors.length + 1;
    return `AMS/${custPrefix}-${yy}${mm}${String(count).padStart(3, '0')}`;
  };

  const getNextTTBNumber = (vendorKode: string) => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const vendPrefix = (vendorKode || 'VND').toUpperCase();
    const count = goodsReceipts.length + 14; // Matches real-world offset
    return `TTB/${vendPrefix}-${yy}${mm}${String(count).padStart(3, '0')}`;
  };

  const getNextSJNumber = (customerKode: string) => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const custPrefix = (customerKode || 'RTF').toUpperCase();
    const count = deliveryNotes.length + 3;
    return `SJ-AMS/${yy}${mm}${String(count).padStart(4, '0')}-${custPrefix}`;
  };

  const getNextInvoiceNumber = (customerKode: string) => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const custPrefix = (customerKode || 'RTF').toUpperCase();
    const count = invoices.length + 2;
    return `INV-AMS/${yy}${mm}${String(count).padStart(4, '0')}-${custPrefix}`;
  };

  // Master Data CRUD
  const addCustomer = (data: Omit<Customer, 'id'>) => {
    const newCust: Customer = { ...data, id: `cust-${Date.now()}` };
    setCustomers((prev) => [...prev, newCust]);
    apiService.saveCustomer(newCust, true).catch(() => {});
    return newCust;
  };
  const updateCustomer = (id: string, data: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
    apiService.saveCustomer({ id, ...data }, false).catch(() => {});
  };
  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    apiService.deleteCustomer(id).catch(() => {});
  };

  const addVendor = (data: Omit<Vendor, 'id'>) => {
    const newVend: Vendor = { ...data, id: `vend-${Date.now()}` };
    setVendors((prev) => [...prev, newVend]);
    apiService.saveVendor(newVend, true).catch(() => {});
    return newVend;
  };
  const updateVendor = (id: string, data: Partial<Vendor>) => {
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, ...data } : v)));
    apiService.saveVendor({ id, ...data }, false).catch(() => {});
  };
  const deleteVendor = (id: string) => {
    setVendors((prev) => prev.filter((v) => v.id !== id));
    apiService.deleteVendor(id).catch(() => {});
  };

  const addProduct = (data: Omit<Product, 'id'>) => {
    const newProd: Product = { ...data, id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}` };
    setProducts((prev) => [...prev, newProd]);
    apiService.saveProduct(newProd, true).catch(() => {});
    // Also add initial stock movement
    if (newProd.stokSaatIni > 0) {
      const newSm: StockMovement = {
        id: `sm-${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${newProd.id}`,
        productId: newProd.id,
        productName: newProd.namaBarang,
        tanggal: new Date().toISOString().split('T')[0],
        referenceType: 'STOK_AWAL',
        referenceId: newProd.id,
        referenceDocNumber: 'INIT-STOK',
        keterangan: 'Stok Awal Pendaftaran Barang',
        tipe: 'MASUK',
        qtyMasuk: newProd.stokSaatIni,
        qtyKeluar: 0,
        saldoAkhir: newProd.stokSaatIni,
        createdAt: new Date().toISOString(),
      };
      setStockMovements((prev) => [...prev, newSm]);
    }
    return newProd;
  };
  const updateProduct = (id: string, data: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    apiService.saveProduct({ id, ...data }, false).catch(() => {});
  };
  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    apiService.deleteProduct(id).catch(() => {});
  };

  const addDriver = (data: Omit<Driver, 'id'>) => {
    const newDrv: Driver = { ...data, id: `drv-${Date.now()}` };
    setDrivers((prev) => [...prev, newDrv]);
    apiService.saveDriver(newDrv, true).catch(() => {});
    return newDrv;
  };
  const updateDriver = (id: string, data: Partial<Driver>) => {
    setDrivers((prev) => prev.map((d) => (d.id === id ? { ...d, ...data } : d)));
    apiService.saveDriver({ id, ...data }, false).catch(() => {});
  };
  const deleteDriver = (id: string) => {
    setDrivers((prev) => prev.filter((d) => d.id !== id));
    apiService.deleteDriver(id).catch(() => {});
  };

  const addVehicle = (data: Omit<Vehicle, 'id'>) => {
    const newVeh: Vehicle = { ...data, id: `veh-${Date.now()}` };
    setVehicles((prev) => [...prev, newVeh]);
    apiService.saveVehicle(newVeh, true).catch(() => {});
    return newVeh;
  };
  const updateVehicle = (id: string, data: Partial<Vehicle>) => {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...data } : v)));
    apiService.saveVehicle({ id, ...data }, false).catch(() => {});
  };
  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    apiService.deleteVehicle(id).catch(() => {});
  };

  const updateCompanySettings = (settings: CompanySettings) => {
    setCompanySettings(settings);
    apiService.saveCompanySettings(settings).catch(() => {});
  };

  // Transaction Creation & Document Chain Flows

  // 1. PO Customer
  const createPOCustomer = (data: Omit<POCustomer, 'id' | 'createdAt' | 'status'>, andCreatePOVendor = false) => {
    const newId = `poc-${Date.now()}`;
    const newPOC: POCustomer = {
      ...data,
      id: newId,
      status: 'draft',
      createdAt: new Date().toISOString(),
      poVendorIds: [],
      goodsReceiptIds: [],
      deliveryNoteIds: [],
      invoiceIds: [],
    };
    setPOCustomers((prev) => [newPOC, ...prev]);
    apiService.createPOCustomer(newPOC).catch(() => {});

    const itemDesc = newPOC.items.map((i) => `${i.qty.toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(', ');
    addActivity('PO_CUSTOMER', 'PO Customer dibuat', newPOC.nomorReferensi || newPOC.nomorPO, newId, newPOC.customerName, itemDesc);

    return newPOC;
  };

  const updatePOCustomer = (id: string, data: Partial<POCustomer>) => {
    setPOCustomers((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    apiService.updatePOCustomer({ id, ...data }).catch(() => {});
  };

  const deletePOCustomer = (id: string) => {
    setPOCustomers((prev) => prev.filter((p) => p.id !== id));
    apiService.deletePOCustomer(id).catch(() => {});
  };

  // 2. PO Vendor (Chain from PO Customer)
  const createPOVendor = (data: Omit<POVendor, 'id' | 'createdAt' | 'status'>) => {
    const newId = `pov-${Date.now()}`;
    const newPOV: POVendor = {
      ...data,
      id: newId,
      status: 'Menunggu Pengiriman',
      createdAt: new Date().toISOString(),
      goodsReceiptIds: [],
    };
    setPOVendors((prev) => [newPOV, ...prev]);
    apiService.createPOVendor(newPOV).catch(() => {});

    // Link back to PO Customer if exists
    if (newPOV.poCustomerId) {
      setPOCustomers((prev) =>
        prev.map((poc) =>
          poc.id === newPOV.poCustomerId
            ? {
                ...poc,
                status: 'menunggu_barang',
                poVendorIds: [...(poc.poVendorIds || []), newId],
              }
            : poc
        )
      );
    }

    const itemDesc = newPOV.items.map((i) => `${i.qty.toLocaleString()} ${i.satuan} ${i.namaBarang} @ Rp ${i.hargaBeli.toLocaleString()}`).join(', ');
    addActivity('PO_VENDOR', 'PO Vendor dibuat', newPOV.nomorPOVendor, newId, newPOV.vendorName, itemDesc);

    return newPOV;
  };

  const updatePOVendor = (id: string, data: Partial<POVendor>) => {
    setPOVendors((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    apiService.updatePOVendor({ id, ...data }).catch(() => {});
  };

  const deletePOVendor = (id: string) => {
    setPOVendors((prev) => prev.filter((p) => p.id !== id));
    apiService.deletePOVendor(id).catch(() => {});
  };

  // 3. Tanda Terima Barang / TTB (Chain from PO Vendor -> UPDATES STOCK +)
  const createGoodsReceipt = (data: Omit<GoodsReceipt, 'id' | 'createdAt' | 'status'>) => {
    const newId = `ttb-${Date.now()}`;
    const newTTB: GoodsReceipt = {
      ...data,
      id: newId,
      status: 'Diterima',
      createdAt: new Date().toISOString(),
    };
    setGoodsReceipts((prev) => [newTTB, ...prev]);
    apiService.createGoodsReceipt(newTTB).catch(() => {});

    // Auto-update Product Stock & Stock Movement ledger
    const movementsToAdd: StockMovement[] = [];
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const receivedItem = newTTB.items.find((it) => it.productId === p.id);
        if (receivedItem && receivedItem.qtyDiterima > 0) {
          const newStock = p.stokSaatIni + receivedItem.qtyDiterima;
          movementsToAdd.push({
            id: `sm-${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${receivedItem.productId}`,
            productId: receivedItem.productId,
            productName: receivedItem.namaBarang,
            tanggal: newTTB.tanggalPenerimaan,
            referenceType: 'TTB',
            referenceId: newId,
            referenceDocNumber: newTTB.nomorTTB,
            keterangan: `Penerimaan PO Vendor ${newTTB.nomorPOVendor} (${newTTB.vendorName})`,
            tipe: 'MASUK',
            qtyMasuk: receivedItem.qtyDiterima,
            qtyKeluar: 0,
            saldoAkhir: newStock,
            createdAt: new Date().toISOString(),
          });
          return { ...p, stokSaatIni: newStock };
        }
        return p;
      });
    });

    if (movementsToAdd.length > 0) {
      setStockMovements((prevSm) => [...prevSm, ...movementsToAdd]);
    }

    // Update PO Vendor Status
    setPOVendors((prev) =>
      prev.map((pov) =>
        pov.id === newTTB.poVendorId
          ? {
              ...pov,
              status: 'Lengkap Diterima',
              goodsReceiptIds: [...(pov.goodsReceiptIds || []), newId],
            }
          : pov
      )
    );

    // Update PO Customer status & link if referenced
    if (newTTB.poCustomerId) {
      setPOCustomers((prev) =>
        prev.map((poc) =>
          poc.id === newTTB.poCustomerId
            ? {
                ...poc,
                status: 'barang_diterima',
                goodsReceiptIds: [...(poc.goodsReceiptIds || []), newId],
              }
            : poc
        )
      );
    }

    const itemDesc = newTTB.items.map((i) => `${i.qtyDiterima.toLocaleString()} ${i.satuan} (${i.kondisi})`).join(', ');
    addActivity('TTB', 'Barang diterima', newTTB.nomorTTB, newId, newTTB.vendorName, itemDesc);

    return newTTB;
  };

  const updateGoodsReceipt = (id: string, data: Partial<GoodsReceipt>) => {
    setGoodsReceipts((prev) => prev.map((g) => (g.id === id ? { ...g, ...data } : g)));
  };

  const deleteGoodsReceipt = (id: string) => {
    setGoodsReceipts((prev) => prev.filter((g) => g.id !== id));
    apiService.deleteGoodsReceipt(id).catch(() => {});
  };

  // 4. Surat Jalan / SJ (Chain from PO Customer -> UPDATES STOCK -)
  const createDeliveryNote = (data: Omit<DeliveryNote, 'id' | 'createdAt' | 'status'>) => {
    const newId = `sj-${Date.now()}`;
    const newSJ: DeliveryNote = {
      ...data,
      id: newId,
      status: 'Dalam Perjalanan',
      createdAt: new Date().toISOString(),
    };
    setDeliveryNotes((prev) => [newSJ, ...prev]);
    apiService.createDeliveryNote(newSJ).catch(() => {});

    // Auto-update Product Stock & Stock Movement ledger (Decreasing stock)
    const movementsToAdd: StockMovement[] = [];
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const sjItem = newSJ.items.find((it) => it.productId === p.id);
        if (sjItem && sjItem.qtyKirim > 0) {
          const newStock = Math.max(0, p.stokSaatIni - sjItem.qtyKirim);
          movementsToAdd.push({
            id: `sm-${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${sjItem.productId}`,
            productId: sjItem.productId,
            productName: sjItem.namaBarang,
            tanggal: newSJ.tanggalKirim,
            referenceType: 'SURAT_JALAN',
            referenceId: newId,
            referenceDocNumber: newSJ.nomorSuratJalan,
            keterangan: `Pengiriman ke ${newSJ.customerName} (${newSJ.poCustomerNomorRef || 'PO Customer'})`,
            tipe: 'KELUAR',
            qtyMasuk: 0,
            qtyKeluar: sjItem.qtyKirim,
            saldoAkhir: newStock,
            createdAt: new Date().toISOString(),
          });
          return { ...p, stokSaatIni: newStock };
        }
        return p;
      });
    });

    if (movementsToAdd.length > 0) {
      setStockMovements((prevSm) => [...prevSm, ...movementsToAdd]);
    }

    // Update PO Customer status & link
    if (newSJ.poCustomerId) {
      setPOCustomers((prev) =>
        prev.map((poc) =>
          poc.id === newSJ.poCustomerId
            ? {
                ...poc,
                status: 'dalam_pengiriman',
                deliveryNoteIds: [...(poc.deliveryNoteIds || []), newId],
              }
            : poc
        )
      );
    }

    const itemDesc = newSJ.items.map((i) => `${i.qtyKirim.toLocaleString()} ${i.satuan} ${i.namaBarang} (Driver: ${newSJ.namaDriver})`).join(', ');
    addActivity('SURAT_JALAN', 'Surat Jalan dibuat', newSJ.nomorSuratJalan, newId, newSJ.customerName, itemDesc);

    return newSJ;
  };

  const updateDeliveryNote = (id: string, data: Partial<DeliveryNote>) => {
    setDeliveryNotes((prev) => prev.map((d) => (d.id === id ? { ...d, ...data } : d)));
  };

  const deleteDeliveryNote = (id: string) => {
    setDeliveryNotes((prev) => prev.filter((d) => d.id !== id));
    apiService.deleteDeliveryNote(id).catch(() => {});
  };

  // 5. Invoice (Chain from Surat Jalan & PO Customer)
  const createInvoice = (data: Omit<Invoice, 'id' | 'createdAt' | 'status'>) => {
    const newId = `inv-${Date.now()}`;
    const newInv: Invoice = {
      ...data,
      id: newId,
      status: 'Belum Bayar',
      createdAt: new Date().toISOString(),
    };
    setInvoices((prev) => [newInv, ...prev]);
    apiService.createInvoice(newInv).catch(() => {});

    // Link with delivery note
    if (newInv.deliveryNoteId) {
      setDeliveryNotes((prev) =>
        prev.map((sj) => (sj.id === newInv.deliveryNoteId ? { ...sj, invoiceId: newId, status: 'Telah Diterima' } : sj))
      );
    }

    // Link with PO Customer
    if (newInv.poCustomerId) {
      setPOCustomers((prev) =>
        prev.map((poc) =>
          poc.id === newInv.poCustomerId
            ? {
                ...poc,
                status: 'invoice_dibuat',
                invoiceIds: [...(poc.invoiceIds || []), newId],
              }
            : poc
        )
      );
    }

    const itemDesc = `Rp ${newInv.grandTotal.toLocaleString()} (${newInv.items.map((i) => `${i.qty.toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(', ')})`;
    addActivity('INVOICE', 'Invoice dibuat', newInv.nomorInvoice, newId, newInv.customerName, itemDesc);

    return newInv;
  };

  const updateInvoice = (id: string, data: Partial<Invoice>) => {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
    apiService.updateInvoicePayment({ id, ...data }).catch(() => {});
  };

  const updateInvoicePaymentStatus = (id: string, status: PaymentStatus) => {
    setInvoices((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        addActivity(
          'INVOICE',
          `Status pembayaran diubah menjadi ${status}`,
          target.nomorInvoice,
          id,
          target.customerName,
          `Total tagihan: Rp ${target.grandTotal.toLocaleString()}`
        );
      }
      return prev.map((i) => (i.id === id ? { ...i, statusPembayaran: status } : i));
    });
    apiService.updateInvoicePayment({ id, statusPembayaran: status, status }).catch(() => {});
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    apiService.deleteInvoice(id).catch(() => {});
  };

  // Document Chain Resolver
  const getDocumentChain = (docType: string, docId: string): DocumentChainData | null => {
    let targetPOC: POCustomer | undefined;
    let povList: POVendor[] = [];
    let ttbList: GoodsReceipt[] = [];
    let sjList: DeliveryNote[] = [];
    let invList: Invoice[] = [];

    if (docType === 'poc') {
      targetPOC = poCustomers.find((p) => p.id === docId);
    } else if (docType === 'pov') {
      const pov = poVendors.find((p) => p.id === docId);
      if (pov && pov.poCustomerId) {
        targetPOC = poCustomers.find((p) => p.id === pov.poCustomerId);
      } else if (pov) {
        povList = [pov];
      }
    } else if (docType === 'ttb') {
      const ttb = goodsReceipts.find((g) => g.id === docId);
      if (ttb && ttb.poCustomerId) {
        targetPOC = poCustomers.find((p) => p.id === ttb.poCustomerId);
      } else if (ttb) {
        const pov = poVendors.find((p) => p.id === ttb.poVendorId);
        if (pov && pov.poCustomerId) {
          targetPOC = poCustomers.find((p) => p.id === pov.poCustomerId);
        }
      }
    } else if (docType === 'sj') {
      const sj = deliveryNotes.find((d) => d.id === docId);
      if (sj && sj.poCustomerId) {
        targetPOC = poCustomers.find((p) => p.id === sj.poCustomerId);
      } else if (sj && sj.poCustomerNomorRef) {
        targetPOC = poCustomers.find((p) => p.nomorReferensi === sj.poCustomerNomorRef || p.nomorPO === sj.poCustomerNomorRef);
      }
    } else if (docType === 'inv') {
      const inv = invoices.find((i) => i.id === docId);
      if (inv && inv.poCustomerId) {
        targetPOC = poCustomers.find((p) => p.id === inv.poCustomerId);
      } else if (inv && inv.poCustomerNomorRef) {
        targetPOC = poCustomers.find((p) => p.nomorReferensi === inv.poCustomerNomorRef || p.nomorPO === inv.poCustomerNomorRef);
      } else if (inv && inv.deliveryNoteId) {
        const linkedSJ = deliveryNotes.find((d) => d.id === inv.deliveryNoteId);
        if (linkedSJ?.poCustomerId) {
          targetPOC = poCustomers.find((p) => p.id === linkedSJ.poCustomerId);
        }
      }
    }

    if (targetPOC) {
      povList = poVendors.filter(
        (pov) =>
          pov.poCustomerId === targetPOC?.id ||
          targetPOC?.poVendorIds?.includes(pov.id) ||
          (pov.poCustomerNomorRef && (pov.poCustomerNomorRef === targetPOC?.nomorReferensi || pov.poCustomerNomorRef === targetPOC?.nomorPO))
      );
      ttbList = goodsReceipts.filter(
        (ttb) =>
          ttb.poCustomerId === targetPOC?.id ||
          povList.some((pov) => pov.id === ttb.poVendorId) ||
          targetPOC?.goodsReceiptIds?.includes(ttb.id) ||
          (ttb.poCustomerNomorRef && (ttb.poCustomerNomorRef === targetPOC?.nomorReferensi || ttb.poCustomerNomorRef === targetPOC?.nomorPO))
      );
      sjList = deliveryNotes.filter(
        (sj) =>
          sj.poCustomerId === targetPOC?.id ||
          targetPOC?.deliveryNoteIds?.includes(sj.id) ||
          (sj.poCustomerNomorRef && (sj.poCustomerNomorRef === targetPOC?.nomorReferensi || sj.poCustomerNomorRef === targetPOC?.nomorPO))
      );
      invList = invoices.filter(
        (inv) =>
          inv.poCustomerId === targetPOC?.id ||
          targetPOC?.invoiceIds?.includes(inv.id) ||
          sjList.some((sj) => sj.id === inv.deliveryNoteId || sj.nomorSuratJalan === inv.nomorSuratJalan) ||
          (inv.poCustomerNomorRef && (inv.poCustomerNomorRef === targetPOC?.nomorReferensi || inv.poCustomerNomorRef === targetPOC?.nomorPO))
      );
    }

    const poCustomerDone = !!targetPOC;
    const poVendorDone = povList.length > 0;
    const ttbDone = ttbList.length > 0;
    const sjDone = sjList.length > 0;
    const invoiceDone = invList.length > 0;

    let overallStatus = 'PO Customer Dibuat';
    if (invoiceDone) overallStatus = 'Selesai (Invoice Diterbitkan)';
    else if (sjDone) overallStatus = 'Barang Sedang Dikirim / Diterima Customer';
    else if (ttbDone) overallStatus = 'Barang Diterima di Gudang (Siap Kirim)';
    else if (poVendorDone) overallStatus = 'Menunggu Pengiriman dari Vendor';

    return {
      poCustomer: targetPOC,
      poVendors: povList,
      goodsReceipts: ttbList,
      deliveryNotes: sjList,
      invoices: invList,
      overallStatus,
      stepProgress: {
        poCustomerDone,
        poVendorDone,
        ttbDone,
        sjDone,
        invoiceDone,
      },
    };
  };

  // Stock Ledger Resolver
  const getStockCard = (productId: string) => {
    return stockMovements
      .filter((sm) => sm.productId === productId)
      .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());
  };

  // Global Search
  const globalSearch = (q: string) => {
    const term = q.trim().toLowerCase();
    if (!term) {
      return {
        poCustomers: [],
        poVendors: [],
        goodsReceipts: [],
        deliveryNotes: [],
        invoices: [],
        products: [],
        customers: [],
      };
    }

    return {
      poCustomers: poCustomers.filter(
        (p) =>
          p.nomorPO.toLowerCase().includes(term) ||
          p.nomorReferensi.toLowerCase().includes(term) ||
          p.customerName.toLowerCase().includes(term) ||
          p.items.some((i) => i.namaBarang.toLowerCase().includes(term))
      ),
      poVendors: poVendors.filter(
        (p) =>
          p.nomorPOVendor.toLowerCase().includes(term) ||
          p.vendorName.toLowerCase().includes(term) ||
          (p.poCustomerNomorRef && p.poCustomerNomorRef.toLowerCase().includes(term)) ||
          p.items.some((i) => i.namaBarang.toLowerCase().includes(term))
      ),
      goodsReceipts: goodsReceipts.filter(
        (g) =>
          g.nomorTTB.toLowerCase().includes(term) ||
          g.nomorPOVendor.toLowerCase().includes(term) ||
          g.vendorName.toLowerCase().includes(term) ||
          g.items.some((i) => i.namaBarang.toLowerCase().includes(term))
      ),
      deliveryNotes: deliveryNotes.filter(
        (d) =>
          d.nomorSuratJalan.toLowerCase().includes(term) ||
          d.customerName.toLowerCase().includes(term) ||
          d.namaDriver.toLowerCase().includes(term) ||
          d.noPolisi.toLowerCase().includes(term) ||
          d.items.some((i) => i.namaBarang.toLowerCase().includes(term))
      ),
      invoices: invoices.filter(
        (i) =>
          i.nomorInvoice.toLowerCase().includes(term) ||
          i.nomorSuratJalan.toLowerCase().includes(term) ||
          i.customerName.toLowerCase().includes(term)
      ),
      products: products.filter(
        (p) =>
          p.kodeBarang.toLowerCase().includes(term) ||
          p.namaBarang.toLowerCase().includes(term) ||
          p.spesifikasi.toLowerCase().includes(term)
      ),
      customers: customers.filter(
        (c) =>
          c.kodeCustomer.toLowerCase().includes(term) ||
          c.namaCustomer.toLowerCase().includes(term) ||
          c.kota.toLowerCase().includes(term)
      ),
    };
  };

  const resetAllDataToDemo = () => {
    setCompanySettings(initialCompanySettings);
    setCustomers(initialCustomers);
    setVendors(initialVendors);
    setProducts(initialProducts);
    setDrivers(initialDrivers);
    setVehicles(initialVehicles);
    setPOCustomers(initialPOCustomers);
    setPOVendors(initialPOVendors);
    setGoodsReceipts(initialGoodsReceipts);
    setDeliveryNotes(initialDeliveryNotes);
    setInvoices(initialInvoices);
    setStockMovements(initialStockMovements);
    setActivities(initialActivities);
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedDocForChain,
        setSelectedDocForChain,
        selectedDocForPrint,
        setSelectedDocForPrint,
        companySettings,
        updateCompanySettings,
        customers,
        vendors,
        products,
        units,
        drivers,
        vehicles,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addVendor,
        updateVendor,
        deleteVendor,
        addProduct,
        updateProduct,
        deleteProduct,
        addDriver,
        updateDriver,
        deleteDriver,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        poCustomers,
        poVendors,
        goodsReceipts,
        deliveryNotes,
        invoices,
        stockMovements,
        activities,
        createPOCustomer,
        updatePOCustomer,
        deletePOCustomer,
        createPOVendor,
        updatePOVendor,
        deletePOVendor,
        createGoodsReceipt,
        updateGoodsReceipt,
        deleteGoodsReceipt,
        createDeliveryNote,
        updateDeliveryNote,
        deleteDeliveryNote,
        createInvoice,
        updateInvoice,
        updateInvoicePaymentStatus,
        deleteInvoice,
        getNextPOCustomerNumber,
        getNextPOVendorNumber,
        getNextTTBNumber,
        getNextSJNumber,
        getNextInvoiceNumber,
        getDocumentChain,
        getStockCard,
        globalSearch,
        resetAllDataToDemo,
        resetToDefaultData: resetAllDataToDemo,
        currentUser,
        users,
        login,
        loginAs,
        logout,
        updateAdminProfile,
        isDbConnected,
        dbInfo,
        apiUrl,
        setApiUrl,
        checkDbConnection,
        syncDataFromDb,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
