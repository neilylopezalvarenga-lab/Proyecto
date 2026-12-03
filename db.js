/**
 * DB.JS - Capa de almacenamiento y persistencia con IndexedDB
 * Base de datos: SistemaInventarioFacturacion
 */

const DB_NAME = 'InventarioFacturacionDB';
const DB_VERSION = 1;

class Database {
  constructor() {
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Store para Productos
        if (!db.objectStoreNames.contains('products')) {
          const productStore = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
          productStore.createIndex('code', 'code', { unique: true });
          productStore.createIndex('category', 'category', { unique: false });
          productStore.createIndex('name', 'name', { unique: false });
        }

        // Store para Facturas
        if (!db.objectStoreNames.contains('invoices')) {
          const invoiceStore = db.createObjectStore('invoices', { keyPath: 'id', autoIncrement: true });
          invoiceStore.createIndex('invoiceNumber', 'invoiceNumber', { unique: true });
          invoiceStore.createIndex('date', 'date', { unique: false });
          invoiceStore.createIndex('customerName', 'customerName', { unique: false });
        }

        // Store para Configuración del Negocio
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = async (event) => {
        this.db = event.target.result;
        await this.seedInitialData();
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('Error al abrir IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  // --- PRODUCTOS ---

  async getAllProducts() {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readonly');
      const store = tx.objectStore('products');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getProductById(id) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readonly');
      const store = tx.objectStore('products');
      const request = store.get(Number(id));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getProductByCode(code) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readonly');
      const store = tx.objectStore('products');
      const index = store.index('code');
      const request = index.get(code);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addProduct(product) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readwrite');
      const store = tx.objectStore('products');
      product.createdAt = new Date().toISOString();
      product.updatedAt = new Date().toISOString();
      const request = store.add(product);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updateProduct(product) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readwrite');
      const store = tx.objectStore('products');
      product.updatedAt = new Date().toISOString();
      const request = store.put(product);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteProduct(id) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('products', 'readwrite');
      const store = tx.objectStore('products');
      const request = store.delete(Number(id));
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async adjustStock(productId, delta) {
    const product = await this.getProductById(productId);
    if (!product) throw new Error('Producto no encontrado');
    const newStock = Math.max(0, (Number(product.stock) || 0) + delta);
    product.stock = newStock;
    await this.updateProduct(product);
    return product;
  }

  // --- FACTURAS ---

  async getAllInvoices() {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('invoices', 'readonly');
      const store = tx.objectStore('invoices');
      const request = store.getAll();
      request.onsuccess = () => {
        const invoices = request.result || [];
        invoices.sort((a, b) => new Date(b.date) - new Date(a.date));
        resolve(invoices);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getInvoiceById(id) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('invoices', 'readonly');
      const store = tx.objectStore('invoices');
      const request = store.get(Number(id));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async createInvoice(invoiceData) {
    // 1. Verificar stock disponible para cada ítem
    for (const item of invoiceData.items) {
      const product = await this.getProductById(item.productId);
      if (!product) {
        throw new Error(`El producto "${item.name}" ya no existe en el catálogo.`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para "${item.name}". Disponible: ${product.stock}, solicitado: ${item.quantity}`);
      }
    }

    // 2. Descontar stock de cada producto
    for (const item of invoiceData.items) {
      await this.adjustStock(item.productId, -Number(item.quantity));
    }

    // 3. Generar número de factura correlativo si no viene dado
    const count = (await this.getAllInvoices()).length + 1;
    invoiceData.invoiceNumber = invoiceData.invoiceNumber || `FAC-${String(count).padStart(5, '0')}`;
    invoiceData.date = invoiceData.date || new Date().toISOString();
    invoiceData.status = invoiceData.status || 'Completada';

    // 4. Guardar factura
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('invoices', 'readwrite');
      const store = tx.objectStore('invoices');
      const request = store.add(invoiceData);
      request.onsuccess = () => resolve({ id: request.result, ...invoiceData });
      request.onerror = () => reject(request.error);
    });
  }

  async cancelInvoice(invoiceId) {
    const invoice = await this.getInvoiceById(invoiceId);
    if (!invoice) throw new Error('Factura no encontrada');
    if (invoice.status === 'Anulada') throw new Error('La factura ya está anulada');

    // Restaurar stock
    for (const item of invoice.items) {
      try {
        await this.adjustStock(item.productId, Number(item.quantity));
      } catch (err) {
        console.warn(`No se pudo restaurar stock para producto ID ${item.productId}:`, err);
      }
    }

    invoice.status = 'Anulada';
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('invoices', 'readwrite');
      const store = tx.objectStore('invoices');
      const request = store.put(invoice);
      request.onsuccess = () => resolve(invoice);
      request.onerror = () => reject(request.error);
    });
  }

  // --- CONFIGURACIÓN ---

  async getSettings() {
    return new Promise((resolve) => {
      const tx = this.db.transaction('settings', 'readonly');
      const store = tx.objectStore('settings');
      const request = store.get('general');
      request.onsuccess = () => {
        resolve(request.result?.value || {
          businessName: 'Distribuidora & Comercial López',
          ownerName: 'Ney Lopez',
          phone: '+505 8888-9999',
          email: 'contacto@distribuidoralopez.com',
          address: 'Avenida Principal #124, Managua',
          currency: '$',
          taxPercent: 15,
          invoicePrefix: 'FAC-'
        });
      };
      request.onerror = () => resolve({});
    });
  }

  async saveSettings(settings) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('settings', 'readwrite');
      const store = tx.objectStore('settings');
      const request = store.put({ key: 'general', value: settings });
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  // --- SEMILLAS INICIALES ---

  async seedInitialData() {
    const existing = await this.getAllProducts();
    if (existing && existing.length > 0) return;

    // Productos iniciales listos para visualizar un catálogo hermoso de inmediato
    const sampleProducts = [
      {
        code: 'PRD-001',
        name: 'Laptop Ultra Slim Pro 15.6"',
        category: 'Tecnología',
        purchasePrice: 650.00,
        salePrice: 899.99,
        stock: 12,
        minStock: 3,
        description: 'Procesador de última generación, 16GB RAM, 512GB NVMe SSD, pantalla FHD IPS con biseles ultradelgados y batería de larga duración.',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'
      },
      {
        code: 'PRD-002',
        name: 'Auriculares Inalámbricos Noise Cancelling',
        category: 'Audio',
        purchasePrice: 45.00,
        salePrice: 79.50,
        stock: 25,
        minStock: 5,
        description: 'Cancelación activa de ruido híbrida, audio de alta resolución con graves profundos, micrófono integrado y hasta 35 horas de reproducción.',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
      },
      {
        code: 'PRD-003',
        name: 'Reloj Inteligente Smartwatch Sport V4',
        category: 'Wearables',
        purchasePrice: 35.00,
        salePrice: 59.99,
        stock: 18,
        minStock: 4,
        description: 'Monitoreo cardíaco 24/7, SpO2, GPS integrado, resistente al agua 50m y notificaciones inteligentes de mensajes y llamadas.',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
      },
      {
        code: 'PRD-004',
        name: 'Mochila Ejecutiva Ergonómica Impermeable',
        category: 'Accesorios',
        purchasePrice: 20.00,
        salePrice: 39.90,
        stock: 30,
        minStock: 6,
        description: 'Compartimento acolchado para laptops de hasta 16", puerto de carga USB exterior, tejido resistente al agua y diseño antirrobo.',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
      },
      {
        code: 'PRD-005',
        name: 'Teclado Mecánico RGB Switch Blue',
        category: 'Periféricos',
        purchasePrice: 28.00,
        salePrice: 49.00,
        stock: 8,
        minStock: 4,
        description: 'Interruptores mecánicos táctiles, retroiluminación RGB personalizable con 18 modos dinámicos y cable trenzado desmontable.',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80'
      },
      {
        code: 'PRD-006',
        name: 'Cámara Mirrorless 4K Compact',
        category: 'Fotografía',
        purchasePrice: 480.00,
        salePrice: 699.00,
        stock: 2,
        minStock: 3,
        description: 'Sensor de 24.2 MP, grabación de video cinematográfico 4K a 60fps, enfoque ocular en tiempo real y conectividad WiFi directa.',
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80'
      }
    ];

    for (const prod of sampleProducts) {
      await this.addProduct(prod);
    }
  }

  // --- EXPORTAR E IMPORTAR DATOS ---

  async exportBackup() {
    const products = await this.getAllProducts();
    const invoices = await this.getAllInvoices();
    const settings = await this.getSettings();
    return JSON.stringify({
      version: 1,
      exportDate: new Date().toISOString(),
      products,
      invoices,
      settings
    }, null, 2);
  }

  async importBackup(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (!Array.isArray(data.products)) throw new Error('Formato inválido: falta lista de productos');

      // Limpiar y restaurar
      const tx = this.db.transaction(['products', 'invoices', 'settings'], 'readwrite');
      const prodStore = tx.objectStore('products');
      const invStore = tx.objectStore('invoices');

      prodStore.clear();
      invStore.clear();

      for (const p of data.products) {
        delete p.id; // regenerar id limpio
        prodStore.add(p);
      }

      if (Array.isArray(data.invoices)) {
        for (const inv of data.invoices) {
          delete inv.id;
          invStore.add(inv);
        }
      }

      if (data.settings) {
        tx.objectStore('settings').put({ key: 'general', value: data.settings });
      }

      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      throw new Error('Error al importar copia de seguridad: ' + err.message);
    }
  }
}

// Instancia global
window.appDB = new Database();
