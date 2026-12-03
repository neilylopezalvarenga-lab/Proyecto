# StockMaster Pro - Sistema de Inventario, Facturación y Catálogo de Clientes

Bienvenido al sistema integral de comercio, inventario y facturación desarrollado para **Distribuidora López**.

---

## 🚀 ¿Cómo abrir y usar el programa?

Instala las dependencias y inicia el backend:

```bash
npm install
npm start
```

Luego abre `http://localhost:3000`.

La aplicación utiliza PostgreSQL mediante Neon y expone una API REST JSON. Configura `DATABASE_URL`, `JWT_SECRET`, `ADMIN_USERNAME` y `ADMIN_PASSWORD` en `.env`; `PORT` es opcional. Los secretos deben permanecer en `.env`, que está excluido de Git.

---

## 🔐 Acceso de Administrador

El inicio de sesión se realiza contra el backend mediante una API protegida con JWT.
Las credenciales se configuran mediante `ADMIN_USERNAME` y `ADMIN_PASSWORD` en `.env`.
Las contraseñas se almacenan cifradas en PostgreSQL con bcrypt.

### Roles disponibles

- **ADMIN:** acceso completo al inventario, facturación, historial y creación de usuarios.
- **FACTURADOR:** puede emitir facturas, consultarlas y reimprimir comprobantes. No puede modificar inventario, anular facturas ni crear usuarios.

---

## ✨ Módulos y Funcionalidades Principales

### 1. 🛍️ Catálogo Público (Para Clientes)
- **Visualización Atractiva:** Tarjetas modernas con fotos de los productos, precios oficiales, categorías y distintivos de disponibilidad (*En Stock*, *Pocas Unidades*, *Agotado*).
- **Buscador y Filtros Rápidos:** Búsqueda en tiempo real por texto o por categorías con un solo clic.
- **Detalle de Producto:** Haz clic en cualquier tarjeta para ver la imagen en alta definición y especificaciones completas.
- **Cotizador / Pedidos vía WhatsApp:** Los clientes pueden añadir artículos a una cotización y presionar *"Solicitar Pedido por WhatsApp"* para enviarte la lista detallada y calculada directamente a tu teléfono.

### 2. 📦 Control de Inventario (Administrador)
- **Registro de Productos:** Permite ingresar Código/SKU, Categoría, Nombre, Precio de Compra, Precio de Venta, Stock actual y Alerta de stock mínimo.
- **Carga de Imágenes:** 
  - Puedes **subir fotos directamente desde tu computadora** arrastrándolas o haciendo clic en el cuadro de subida.
  - O puedes **pegar un enlace web (URL)** de la imagen.
  - La foto se optimiza y comprime de manera automática para un rendimiento ultra veloz.
- **Sincronización Inmediata:** Todo producto guardado o editado se refleja de forma instantánea en el catálogo público y en la facturación.
- **Control Rápido de Stock:** Botones directos `+` y `-` en la tabla para actualizar existencias sin necesidad de abrir el formulario.
- **Métricas KPI:** Resumen en vivo del valor total del inventario, productos bajo stock mínimo y categorías activas.
- **Copia de Seguridad:** Botón *"Exportar Datos"* para descargar un respaldo en formato JSON en cualquier momento.

### 3. 🧾 Facturación y Punto de Venta (Administrador)
- **Emisión Rápida de Facturas:** 
  - Datos del cliente (Nombre, Cédula/RUC, Teléfono, Método de Pago).
  - Buscador inteligente de productos en stock.
  - Ajuste de cantidades con validación estricta de inventario (no permite vender más de lo disponible).
- **Cálculo Automático:** Descuentos porcentuales, IVA/impuesto configurable y total neto a pagar.
- **Descuento Automático de Stock:** Al presionar *"Emitir e Imprimir Factura"*, el sistema descuenta inmediatamente las unidades vendidas en el inventario y catálogo.
- **Comprobante Imprimible:** Genera un recibo formal y elegante listo para imprimir en papel o guardar como archivo PDF (`Ctrl + P`).

### 4. 📜 Historial de Facturas Emitidas (Administrador)
- Consulta de todas las ventas realizadas con filtros por número de factura o nombre de cliente.
- Opción de **Reimprimir** cualquier factura en cualquier momento.
- Opción de **Anular Factura**: si un cliente cancela o devuelve una compra, al anular la factura el sistema **devuelve y restaura el stock automáticamente** al inventario.

---

## 💾 Persistencia de Datos y Seguridad

Los productos, configuraciones y facturas se almacenan en PostgreSQL mediante Neon.
Las operaciones críticas utilizan transacciones y bloqueos para evitar ventas sin stock disponible.
La comunicación entre el navegador y el servidor utiliza endpoints JSON.
