/**
 * API Service Client for PHP MySQL Localhost Backend
 * PT Aneka Mitra Sejahtera - Sistem Rantai Distribusi & Dokumen Terpadu
 */

import {
  Customer,
  Vendor,
  Product,
  Driver,
  Vehicle,
  POCustomer,
  POVendor,
  GoodsReceipt,
  DeliveryNote,
  Invoice,
  StockMovement,
  ActivityLog,
  CompanySettings,
  User,
} from '../types';

// Default API URL detector:
// 1. Check if localStorage has custom API URL configured
// 2. Auto-detect based on current page URL (works in Laragon subfolder or any deployment)
const getBaseApiUrl = (): string => {
  const custom = localStorage.getItem('ams_api_base_url');
  if (custom) return custom.replace(/\/+$/, '');
  
  if (typeof window !== 'undefined') {
    // Auto-detect: derive API URL from current page location
    // e.g. http://localhost/ams/ → http://localhost/ams/api
    // e.g. http://localhost/PT-Aneka-Mitra-Sejahtera---Sistem-Rantai-Distribusi/ → .../api
    const origin = window.location.origin;
    const pathname = window.location.pathname.replace(/\/+$/, '');
    
    // Remove dist/ or index.php from the path if present
    const basePath = pathname
      .replace(/\/dist(\/.*)?$/, '')
      .replace(/\/index\.(php|html)$/, '');
    
    return `${origin}${basePath}/api`;
  }
  return '/api';
};

class ApiService {
  private baseUrl: string = getBaseApiUrl();

  public setBaseUrl(url: string) {
    this.baseUrl = url.replace(/\/+$/, '');
    localStorage.setItem('ams_api_base_url', this.baseUrl);
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Health check to test if PHP MySQL backend is connected
   */
  public async testConnection(): Promise<{
    connected: boolean;
    database?: string;
    host?: string;
    tablesCount?: number;
    message?: string;
  }> {
    try {
      const urlsToTry = [
        this.baseUrl,
        `${window.location.origin}${window.location.pathname.replace(/\/+$/, '').replace(/\/dist(\/.*)?$/, '').replace(/\/index\.(php|html)$/, '')}/api`,
      ];

      for (const url of urlsToTry) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1800);
          const res = await fetch(`${url}/test_connection.php`, {
            signal: controller.signal,
            headers: { 'Accept': 'application/json' }
          });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            if (data && data.success) {
              this.setBaseUrl(url);
              return {
                connected: true,
                database: data.data?.database || 'ams_db',
                host: data.data?.host || 'localhost',
                tablesCount: data.data?.tables_count || 0,
                message: data.message || 'Terhubung ke MySQL Localhost'
              };
            }
          }
        } catch {
          // Continue trying next URL
        }
      }

      return {
        connected: false,
        message: 'Tidak dapat terhubung ke server PHP / MySQL localhost'
      };
    } catch (err: any) {
      return {
        connected: false,
        message: err?.message || 'Koneksi error'
      };
    }
  }

  /**
   * Fetch full synchronized dataset from PHP MySQL backend
   */
  public async fetchFullSync(): Promise<{
    companySettings?: CompanySettings;
    customers?: Customer[];
    vendors?: Vendor[];
    products?: Product[];
    drivers?: Driver[];
    vehicles?: Vehicle[];
    users?: User[];
    poCustomers?: POCustomer[];
    poVendors?: POVendor[];
    goodsReceipts?: GoodsReceipt[];
    deliveryNotes?: DeliveryNote[];
    invoices?: Invoice[];
    stockMovements?: StockMovement[];
    activities?: ActivityLog[];
  } | null> {
    try {
      const res = await fetch(`${this.baseUrl}/sync.php`);
      if (!res.ok) return null;
      const json = await res.json();
      return json.success ? json.data : null;
    } catch {
      return null;
    }
  }

  // -------------------------------------------------------------
  // CRUD Methods
  // -------------------------------------------------------------

  public async saveCompanySettings(settings: CompanySettings): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/company_settings.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async createPOCustomer(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_customers.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updatePOCustomer(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_customers.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deletePOCustomer(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_customers.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async createPOVendor(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_vendors.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updatePOVendor(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_vendors.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deletePOVendor(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/po_vendors.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async createGoodsReceipt(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/goods_receipts.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async createDeliveryNote(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/delivery_notes.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async createInvoice(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/invoices.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updateInvoicePayment(data: any): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/invoices.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async saveCustomer(data: any, isNew: boolean = false): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/customers.php`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteCustomer(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/customers.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async saveVendor(data: any, isNew: boolean = false): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/vendors.php`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteVendor(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/vendors.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async saveProduct(data: any, isNew: boolean = false): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/products.php`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteProduct(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/products.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async saveDriver(data: any, isNew: boolean = false): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/drivers.php`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteDriver(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/drivers.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async saveVehicle(data: any, isNew: boolean = false): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/vehicles.php`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteVehicle(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/vehicles.php?id=${id}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const apiService = new ApiService();
