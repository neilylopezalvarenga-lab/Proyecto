require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const requiredEnv = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD'];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length) {
  console.error(`Faltan variables de entorno requeridas: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false }
});

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.static(__dirname));

function createToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'No autorizado' });

  try {
    const tokenUser = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      'SELECT id, username, role, is_active FROM users WHERE id=$1',
      [tokenUser.id]
    );
    const user = result.rows[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'La cuenta está deshabilitada o ya no existe.' });
    }
    req.user = { id: user.id, username: user.username, role: user.role };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Sesión inválida o vencida' });
    }
    console.error('Error al validar la sesión:', error);
    res.status(503).json({ error: 'No se pudo validar la sesión.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'No tienes permisos para realizar esta acción.' });
    }
    next();
  };
}

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Administrador General',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT,
      purchase_price NUMERIC(12,2) NOT NULL DEFAULT 0,
      sale_price NUMERIC(12,2) NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 0,
      description TEXT,
      image TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id SERIAL PRIMARY KEY,
      invoice_number TEXT UNIQUE NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      customer_name TEXT NOT NULL,
      customer_id TEXT,
      customer_phone TEXT,
      payment_method TEXT,
      notes TEXT,
      items JSONB NOT NULL DEFAULT '[]'::jsonb,
      subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
      discount_percent NUMERIC(8,2) NOT NULL DEFAULT 0,
      discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      tax_percent NUMERIC(8,2) NOT NULL DEFAULT 0,
      tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      total NUMERIC(12,2) NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Completada',
      issuer TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL
    );
  `);
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE');
  await pool.query('UPDATE users SET is_active=TRUE WHERE is_active IS NULL');

  const adminUser = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const existing = await pool.query('SELECT id FROM users WHERE username = $1', [adminUser]);
  if (existing.rowCount === 0) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await pool.query(
      'INSERT INTO users (username, password_hash, name, role) VALUES ($1, $2, $3, $4)',
      [adminUser, hash, 'Administrador', 'ADMIN']
    );
  } else {
    await pool.query(
      "UPDATE users SET role='ADMIN' WHERE username=$1 AND role NOT IN ('ADMIN','FACTURADOR')",
      [adminUser]
    );
  }

  await pool.query(
    `INSERT INTO settings (key, value)
     VALUES ('general', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify({
      businessName: 'Distribuidora & Comercial López',
      ownerName: 'Ney Lopez',
      phone: '+504 8888-9999',
      email: 'contacto@distribuidoralopez.com',
      address: 'Avenida Principal #124, Tegucigalpa',
      currency: 'L.',
      taxPercent: 15,
      invoicePrefix: 'FAC-'
    })]
  );

  const productCount = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  if (productCount.rows[0].count === 0) {
    const sampleProducts = [
      ['PRD-001', 'Laptop Ultra Slim Pro 15.6"', 'Tecnología', 650, 899.99, 12, 3, 'Procesador de última generación, 16GB RAM y 512GB SSD.', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'],
      ['PRD-002', 'Auriculares Inalámbricos Noise Cancelling', 'Audio', 45, 79.50, 25, 5, 'Cancelación activa de ruido y 35 horas de reproducción.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'],
      ['PRD-003', 'Reloj Inteligente Smartwatch Sport V4', 'Wearables', 35, 59.99, 18, 4, 'Monitoreo cardíaco, SpO2 y GPS integrado.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'],
      ['PRD-004', 'Mochila Ejecutiva Impermeable', 'Accesorios', 20, 39.90, 30, 6, 'Compartimento acolchado para laptop y diseño antirrobo.', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80']
    ];
    for (const p of sampleProducts) {
      await pool.query(
        `INSERT INTO products (code,name,category,purchase_price,sale_price,stock,min_stock,description,image)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        p
      );
    }
  }
}

app.post('/api/auth/login', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Credenciales incorrectas. Verifique el usuario y la contraseña.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ error: 'Este usuario está deshabilitado.' });
    }
    if (user.role !== 'ADMIN' && user.role !== 'FACTURADOR') {
      return res.status(403).json({ error: 'El usuario no tiene un rol válido.' });
    }
    res.json({
      token: createToken(user),
      user: { username: user.username, name: user.name, role: user.role }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

app.get('/api/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const result = await pool.query(
    'SELECT id, username, name, role, is_active, created_at FROM users ORDER BY created_at DESC'
  );
  res.json(result.rows);
});

app.post('/api/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const name = String(req.body.name || '').trim();
    const role = req.body.role === 'FACTURADOR' ? 'FACTURADOR' : 'ADMIN';
    if (!username || !password || !name) {
      return res.status(400).json({ error: 'Usuario, nombre y contraseña son obligatorios.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      'INSERT INTO users (username, password_hash, name, role, is_active) VALUES ($1,$2,$3,$4,TRUE) RETURNING id, username, name, role, is_active, created_at',
      [username, passwordHash, name, role]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(400).json({
      error: error.code === '23505' ? 'Ya existe un usuario con ese nombre.' : error.message
    });
  }
});

app.put('/api/users/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body.name || '').trim();
    const username = String(req.body.username || '').trim();
    const role = req.body.role === 'FACTURADOR' ? 'FACTURADOR' : 'ADMIN';
    const password = String(req.body.password || '');

    if (!id || !name || !username) {
      return res.status(400).json({ error: 'Nombre y usuario son obligatorios.' });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    }
    if (req.user.id === id && role !== 'ADMIN') {
      return res.status(400).json({ error: 'No puedes quitarte tu propio rol de administrador.' });
    }
    if (role !== 'ADMIN') {
      const target = await pool.query('SELECT role, is_active FROM users WHERE id=$1', [id]);
      if (target.rowCount && target.rows[0].role === 'ADMIN' && target.rows[0].is_active) {
        const adminCount = await pool.query(
          "SELECT COUNT(*)::int AS count FROM users WHERE role='ADMIN' AND is_active=TRUE"
        );
        if (adminCount.rows[0].count <= 1) {
          return res.status(400).json({ error: 'Debe existir al menos un administrador activo.' });
        }
      }
    }

    let query;
    let values;
    if (password) {
      const passwordHash = await bcrypt.hash(password, 12);
      query = `UPDATE users SET name=$1, username=$2, role=$3, password_hash=$4
               WHERE id=$5 RETURNING id, username, name, role, is_active, created_at`;
      values = [name, username, role, passwordHash, id];
    } else {
      query = `UPDATE users SET name=$1, username=$2, role=$3
               WHERE id=$4 RETURNING id, username, name, role, is_active, created_at`;
      values = [name, username, role, id];
    }

    const result = await pool.query(query, values);
    if (!result.rowCount) return res.status(404).json({ error: 'Usuario no encontrado.' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(400).json({
      error: error.code === '23505' ? 'Ya existe un usuario con ese nombre.' : error.message
    });
  }
});

app.patch('/api/users/:id/status', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Usuario inválido.' });
  if (req.user.id === id) {
    return res.status(400).json({ error: 'No puedes deshabilitar tu propia sesión.' });
  }

  const isActive = req.body.isActive === true;
  if (!isActive) {
    const target = await pool.query('SELECT role FROM users WHERE id=$1', [id]);
    if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado.' });
    if (target.rows[0].role === 'ADMIN') {
      const adminCount = await pool.query(
        "SELECT COUNT(*)::int AS count FROM users WHERE role='ADMIN' AND is_active=TRUE"
      );
      if (adminCount.rows[0].count <= 1) {
        return res.status(400).json({ error: 'Debe existir al menos un administrador activo.' });
      }
    }
  }
  const result = await pool.query(
    `UPDATE users SET is_active=$1 WHERE id=$2
     RETURNING id, username, name, role, is_active, created_at`,
    [isActive, id]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Usuario no encontrado.' });
  res.json(result.rows[0]);
});

app.delete('/api/users/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Usuario inválido.' });
  if (req.user.id === id) {
    return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta.' });
  }

  const adminCount = await pool.query(
    "SELECT COUNT(*)::int AS count FROM users WHERE role='ADMIN' AND is_active=TRUE"
  );
  const target = await pool.query('SELECT role, is_active FROM users WHERE id=$1', [id]);
  if (!target.rowCount) return res.status(404).json({ error: 'Usuario no encontrado.' });
  if (target.rows[0].role === 'ADMIN' && target.rows[0].is_active && adminCount.rows[0].count <= 1) {
    return res.status(400).json({ error: 'Debe existir al menos un administrador activo.' });
  }

  await pool.query('DELETE FROM users WHERE id=$1', [id]);
  res.json({ success: true });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'postgresql' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/api/products', async (req, res) => {
  const result = await pool.query('SELECT * FROM products ORDER BY name');
  res.json(result.rows.map(mapProduct));
});

app.post('/api/products', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const p = req.body;
    const result = await pool.query(
      `INSERT INTO products (code, name, category, purchase_price, sale_price, stock, min_stock, description, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [p.code, p.name, p.category || 'General', p.purchasePrice || 0, p.salePrice || 0,
       p.stock || 0, p.minStock || 0, p.description || '', p.image || '']
    );
    res.status(201).json(mapProduct(result.rows[0]));
  } catch (error) {
    res.status(400).json({ error: error.code === '23505' ? 'Ya existe un producto con ese código.' : error.message });
  }
});

app.put('/api/products/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const p = req.body;
  const result = await pool.query(
    `UPDATE products SET code=$1,name=$2,category=$3,purchase_price=$4,sale_price=$5,stock=$6,
     min_stock=$7,description=$8,image=$9,updated_at=NOW() WHERE id=$10 RETURNING *`,
    [p.code, p.name, p.category || 'General', p.purchasePrice || 0, p.salePrice || 0,
     p.stock || 0, p.minStock || 0, p.description || '', p.image || '', req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(mapProduct(result.rows[0]));
});

app.delete('/api/products/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

app.patch('/api/products/:id/stock', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const delta = Number(req.body.delta);
  if (!Number.isFinite(delta)) return res.status(400).json({ error: 'Delta inválido' });
  const result = await pool.query(
    'UPDATE products SET stock=GREATEST(0, stock + $1), updated_at=NOW() WHERE id=$2 RETURNING *',
    [delta, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(mapProduct(result.rows[0]));
});

app.get('/api/settings', async (req, res) => {
  const result = await pool.query("SELECT value FROM settings WHERE key='general'");
  res.json(result.rows[0]?.value || {});
});

app.put('/api/settings', requireAuth, requireRole('ADMIN'), async (req, res) => {
  await pool.query(
    `INSERT INTO settings (key,value) VALUES ('general',$1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`,
    [JSON.stringify(req.body)]
  );
  res.json(req.body);
});

app.get('/api/invoices', requireAuth, requireRole('ADMIN', 'FACTURADOR'), async (req, res) => {
  const result = await pool.query('SELECT * FROM invoices ORDER BY date DESC');
  res.json(result.rows.map(mapInvoice));
});

app.get('/api/invoices/:id', requireAuth, requireRole('ADMIN', 'FACTURADOR'), async (req, res) => {
  const result = await pool.query('SELECT * FROM invoices WHERE id=$1', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Factura no encontrada' });
  res.json(mapInvoice(result.rows[0]));
});

app.post('/api/invoices', requireAuth, requireRole('ADMIN', 'FACTURADOR'), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inv = req.body;

    for (const item of inv.items || []) {
      const product = await client.query('SELECT * FROM products WHERE id=$1 FOR UPDATE', [item.productId]);
      if (!product.rowCount) throw new Error(`El producto "${item.name}" ya no existe.`);
      if (Number(product.rows[0].stock) < Number(item.quantity)) {
        throw new Error(`Stock insuficiente para "${item.name}". Disponible: ${product.rows[0].stock}`);
      }
    }

    for (const item of inv.items || []) {
      await client.query('UPDATE products SET stock=stock-$1,updated_at=NOW() WHERE id=$2',
        [item.quantity, item.productId]);
    }

    if (!inv.invoiceNumber) {
      const count = await client.query('SELECT COUNT(*)::int AS count FROM invoices');
      inv.invoiceNumber = `FAC-${String(count.rows[0].count + 1).padStart(5, '0')}`;
    }

    const result = await client.query(
      `INSERT INTO invoices (
        invoice_number,date,customer_name,customer_id,customer_phone,payment_method,notes,items,
        subtotal,discount_percent,discount_amount,tax_percent,tax_amount,total,status,issuer
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
      [inv.invoiceNumber, inv.date || new Date().toISOString(), inv.customerName, inv.customerId || 'C/F',
       inv.customerPhone || 'N/A', inv.paymentMethod, inv.notes || '', JSON.stringify(inv.items || []),
       inv.subtotal || 0, inv.discountPercent || 0, inv.discountAmount || 0,
       inv.taxPercent || 0, inv.taxAmount || 0, inv.total || 0, inv.status || 'Completada',
       inv.issuer || 'Administrador']
    );
    await client.query('COMMIT');
    res.status(201).json(mapInvoice(result.rows[0]));
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
});

app.post('/api/invoices/:id/cancel', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const invoice = await client.query('SELECT * FROM invoices WHERE id=$1 FOR UPDATE', [req.params.id]);
    if (!invoice.rowCount) throw new Error('Factura no encontrada');
    const inv = mapInvoice(invoice.rows[0]);
    if (inv.status === 'Anulada') throw new Error('La factura ya está anulada');
    for (const item of inv.items || []) {
      await client.query('UPDATE products SET stock=stock+$1,updated_at=NOW() WHERE id=$2',
        [item.quantity, item.productId]);
    }
    const result = await client.query(
      "UPDATE invoices SET status='Anulada' WHERE id=$1 RETURNING *",
      [req.params.id]
    );
    await client.query('COMMIT');
    res.json(mapInvoice(result.rows[0]));
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
});

function mapProduct(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    category: row.category,
    purchasePrice: Number(row.purchase_price),
    salePrice: Number(row.sale_price),
    stock: Number(row.stock),
    minStock: Number(row.min_stock),
    description: row.description,
    image: row.image,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapInvoice(row) {
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    date: row.date,
    customerName: row.customer_name,
    customerId: row.customer_id,
    customerPhone: row.customer_phone,
    paymentMethod: row.payment_method,
    notes: row.notes,
    items: row.items || [],
    subtotal: Number(row.subtotal),
    discountPercent: Number(row.discount_percent),
    discountAmount: Number(row.discount_amount),
    taxPercent: Number(row.tax_percent),
    taxAmount: Number(row.tax_amount),
    total: Number(row.total),
    status: row.status,
    issuer: row.issuer
  };
}

app.get('*splat', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'index.html'));
});

initDatabase()
  .then(() => {
    app.listen(port, () => console.log(`StockMaster API: http://localhost:${port}`));
  })
  .catch((error) => {
    console.error('No se pudo inicializar PostgreSQL:', error.message);
    process.exit(1);
  });
