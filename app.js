/**
 * APP.JS - Lógica principal del Sistema StockMaster Pro
 * Gestión de Catálogo, Inventario, Facturación POS y Control de Acceso
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Estado reactivo de la aplicación
  const state = {
    currentView: 'catalog',
    products: [],
    categories: [],
    loadError: '',
    catalogFilterCat: 'all',
    catalogSearchQuery: '',
    inventoryFilterCat: 'all',
    inventorySearchQuery: '',
    // Facturación actual
    billingItems: [],
    billingDiscount: 0,
    taxPercent: 15,
    // Carrito de cotización del cliente
    clientCart: [],
    // Foto temporal para el modal de producto
    currentProductImage: ''
  };

  // Referencias al DOM
  const dom = {
    // Header y navegación
    tabs: document.querySelectorAll('.nav-tab-btn'),
    views: document.querySelectorAll('.view-section'),
    authArea: document.getElementById('authArea'),
    headerLoginBtn: document.getElementById('headerLoginBtn'),
    clientCartBtn: document.getElementById('clientCartBtn'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    lockIconInv: document.getElementById('lockIconInv'),
    lockIconBill: document.getElementById('lockIconBill'),
    lockIconHist: document.getElementById('lockIconHist'),
    lockIconUsers: document.getElementById('lockIconUsers'),
    tabInventory: document.getElementById('tabInventory'),
    tabUsers: document.getElementById('tabUsers'),
    usersTableBody: document.getElementById('usersTableBody'),
    btnNewUser: document.getElementById('btnNewUser'),
    userModal: document.getElementById('userModal'),
    userForm: document.getElementById('userForm'),
    userId: document.getElementById('userId'),
    userModalTitle: document.getElementById('userModalTitle'),
    btnSubmitUser: document.getElementById('btnSubmitUser'),
    userName: document.getElementById('userName'),
    userUsername: document.getElementById('userUsername'),
    userPassword: document.getElementById('userPassword'),
    userRole: document.getElementById('userRole'),
    userErrorMsg: document.getElementById('userErrorMsg'),
    closeUserModalBtn: document.getElementById('closeUserModalBtn'),
    btnCancelUser: document.getElementById('btnCancelUser'),

    // Catálogo
    catalogGrid: document.getElementById('catalogProductsGrid'),
    catalogTotalCount: document.getElementById('catalogTotalCount'),
    catalogAvailableCount: document.getElementById('catalogAvailableCount'),
    catalogSearchInput: document.getElementById('catalogSearchInput'),
    catalogCategoryChips: document.getElementById('catalogCategoryChips'),

    // Inventario
    kpiTotalProducts: document.getElementById('kpiTotalProducts'),
    kpiTotalValue: document.getElementById('kpiTotalValue'),
    kpiLowStock: document.getElementById('kpiLowStock'),
    kpiTotalCats: document.getElementById('kpiTotalCats'),
    inventorySearchInput: document.getElementById('inventorySearchInput'),
    inventoryCategoryChips: document.getElementById('inventoryCategoryChips'),
    inventoryTableBody: document.getElementById('inventoryTableBody'),
    btnNewProduct: document.getElementById('btnNewProduct'),
    btnExportData: document.getElementById('btnExportData'),

    // Facturación
    posInvoiceNumber: document.getElementById('posInvoiceNumber'),
    invCustomerName: document.getElementById('invCustomerName'),
    invCustomerId: document.getElementById('invCustomerId'),
    invCustomerPhone: document.getElementById('invCustomerPhone'),
    invPaymentMethod: document.getElementById('invPaymentMethod'),
    posSearchProduct: document.getElementById('posSearchProduct'),
    posSearchResults: document.getElementById('posSearchResults'),
    posItemsTableBody: document.getElementById('posItemsTableBody'),
    posItemsCountBadge: document.getElementById('posItemsCountBadge'),
    posSubtotal: document.getElementById('posSubtotal'),
    posDiscountPercent: document.getElementById('posDiscountPercent'),
    posDiscountAmount: document.getElementById('posDiscountAmount'),
    posTaxLabel: document.getElementById('posTaxLabel'),
    posTaxAmount: document.getElementById('posTaxAmount'),
    posGrandTotal: document.getElementById('posGrandTotal'),
    posNotes: document.getElementById('posNotes'),
    btnSubmitInvoice: document.getElementById('btnSubmitInvoice'),
    btnResetBilling: document.getElementById('btnResetBilling'),

    // Historial
    invoiceHistorySearch: document.getElementById('invoiceHistorySearch'),
    invoicesHistoryTableBody: document.getElementById('invoicesHistoryTableBody'),

    // Modales
    loginModal: document.getElementById('loginModal'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    loginErrorMsg: document.getElementById('loginErrorMsg'),
    closeLoginModalBtn: document.getElementById('closeLoginModalBtn'),

    productModal: document.getElementById('productModal'),
    productForm: document.getElementById('productForm'),
    productModalTitle: document.getElementById('productModalTitle'),
    prodId: document.getElementById('prodId'),
    prodCode: document.getElementById('prodCode'),
    prodCategory: document.getElementById('prodCategory'),
    prodName: document.getElementById('prodName'),
    prodPurchasePrice: document.getElementById('prodPurchasePrice'),
    prodSalePrice: document.getElementById('prodSalePrice'),
    prodStock: document.getElementById('prodStock'),
    prodMinStock: document.getElementById('prodMinStock'),
    prodDesc: document.getElementById('prodDesc'),
    dropzoneBox: document.getElementById('dropzoneBox'),
    prodImageFileInput: document.getElementById('prodImageFileInput'),
    prodImageUrlInput: document.getElementById('prodImageUrlInput'),
    btnApplyImageUrl: document.getElementById('btnApplyImageUrl'),
    imagePreviewBox: document.getElementById('imagePreviewBox'),
    imagePreviewImg: document.getElementById('imagePreviewImg'),
    btnRemoveImage: document.getElementById('btnRemoveImage'),
    closeProductModalBtn: document.getElementById('closeProductModalBtn'),
    btnCancelProduct: document.getElementById('btnCancelProduct'),
    categoryList: document.getElementById('categoryList'),

    // Detalle Producto
    detailModal: document.getElementById('detailModal'),
    detailImg: document.getElementById('detailImg'),
    detailCategory: document.getElementById('detailCategory'),
    detailName: document.getElementById('detailName'),
    detailCode: document.getElementById('detailCode'),
    detailPrice: document.getElementById('detailPrice'),
    detailDescription: document.getElementById('detailDescription'),
    detailStockBadge: document.getElementById('detailStockBadge'),
    btnDetailAddToCart: document.getElementById('btnDetailAddToCart'),
    closeDetailModalBtn: document.getElementById('closeDetailModalBtn'),

    // Carrito de Cotización
    cartModal: document.getElementById('cartModal'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartEstimatedTotal: document.getElementById('cartEstimatedTotal'),
    cartClientName: document.getElementById('cartClientName'),
    btnClearCart: document.getElementById('btnClearCart'),
    btnSendWhatsAppQuote: document.getElementById('btnSendWhatsAppQuote'),
    closeCartModalBtn: document.getElementById('closeCartModalBtn'),

    // Modal de Factura e Impresión
    invoiceModal: document.getElementById('invoiceModal'),
    closeInvoiceModalBtn: document.getElementById('closeInvoiceModalBtn'),
    btnPrintInvoiceAction: document.getElementById('btnPrintInvoiceAction'),
    printStoreName: document.getElementById('printStoreName'),
    printStorePhone: document.getElementById('printStorePhone'),
    printStoreAddress: document.getElementById('printStoreAddress'),
    printInvoiceNum: document.getElementById('printInvoiceNum'),
    printInvoiceDate: document.getElementById('printInvoiceDate'),
    printPaymentMethod: document.getElementById('printPaymentMethod'),
    printClientName: document.getElementById('printClientName'),
    printClientId: document.getElementById('printClientId'),
    printClientPhone: document.getElementById('printClientPhone'),
    printItemsTableBody: document.getElementById('printItemsTableBody'),
    printSubtotal: document.getElementById('printSubtotal'),
    printDiscountRow: document.getElementById('printDiscountRow'),
    printDiscount: document.getElementById('printDiscount'),
    printTax: document.getElementById('printTax'),
    printTotal: document.getElementById('printTotal'),

    toastContainer: document.getElementById('toastContainer')
  };

  let selectedDetailProduct = null;

  // =================================================================
  // SISTEMA DE NOTIFICACIONES (TOAST)
  // =================================================================
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // =================================================================
  // CONTROL DE SESIÓN Y AUTENTICACIÓN
  // =================================================================
  function updateAuthUI(user) {
    if (user && window.authService.isAuthenticated()) {
      const isAdmin = window.authService.isAdmin();
      dom.authArea.innerHTML = `
        <div class="user-badge-active">
          <div class="user-avatar">${isAdmin ? 'AD' : 'FA'}</div>
          <div class="user-details">
            <span class="user-name-text">${user.name}</span>
            <span class="user-role-text">${isAdmin ? 'Administrador' : 'Facturador'}</span>
          </div>
          <button class="btn-logout" id="btnLogoutAction" title="Cerrar sesión">Salir</button>
        </div>
      `;

      document.getElementById('btnLogoutAction')?.addEventListener('click', () => {
        window.authService.logout();
        showToast('Has cerrado la sesión de administrador.', 'info');
        switchView('catalog');
      });

      // Quitar candados visuales
      if (dom.lockIconInv) dom.lockIconInv.style.display = isAdmin ? 'none' : 'inline-flex';
      if (dom.lockIconBill) dom.lockIconBill.style.display = 'none';
      if (dom.lockIconHist) dom.lockIconHist.style.display = 'none';
      if (dom.lockIconUsers) dom.lockIconUsers.style.display = isAdmin ? 'none' : 'inline-flex';
      if (dom.tabInventory) dom.tabInventory.style.display = isAdmin ? '' : 'none';
      if (dom.tabUsers) dom.tabUsers.style.display = isAdmin ? '' : 'none';
    } else {
      // Modo visitante / cliente
      dom.authArea.innerHTML = `
        <button class="auth-status-btn btn-login" id="headerLoginBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          Acceso administrador
        </button>
      `;

      document.getElementById('headerLoginBtn')?.addEventListener('click', () => {
        openModal(dom.loginModal);
      });

      // Mostrar candados en pestañas privadas
      if (dom.lockIconInv) dom.lockIconInv.style.display = 'inline-flex';
      if (dom.lockIconBill) dom.lockIconBill.style.display = 'inline-flex';
      if (dom.lockIconHist) dom.lockIconHist.style.display = 'inline-flex';
      if (dom.lockIconUsers) dom.lockIconUsers.style.display = 'inline-flex';
      if (dom.tabInventory) dom.tabInventory.style.display = '';
      if (dom.tabUsers) dom.tabUsers.style.display = 'none';
    }
  }

  window.authService.onAuthStateChanged((user) => {
    updateAuthUI(user);
  });

  // Login Form Submit
  dom.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = dom.loginUsername.value;
    const pass = dom.loginPassword.value;

    const result = await window.authService.login(user, pass);
    if (result.success) {
      dom.loginErrorMsg.style.display = 'none';
      dom.loginForm.reset();
      closeModal(dom.loginModal);
      showToast(result.message, 'success');
      
      // Si quería ir a una pestaña privada, redirigir
      if (state.targetPendingView) {
        switchView(state.targetPendingView);
        state.targetPendingView = null;
      }
    } else {
      dom.loginErrorMsg.textContent = result.message;
      dom.loginErrorMsg.style.display = 'block';
      // Animación de sacudida
      dom.loginModal.querySelector('.modal-box').animate([
        { transform: 'translateX(0px)' },
        { transform: 'translateX(-10px)' },
        { transform: 'translateX(10px)' },
        { transform: 'translateX(0px)' }
      ], { duration: 250 });
    }
  });

  dom.closeLoginModalBtn.addEventListener('click', () => closeModal(dom.loginModal));

  // =================================================================
  // ENRUTAMIENTO Y PESTAÑAS (NAVEGACIÓN)
  // =================================================================
  function switchView(viewName) {
    if (!window.authService.canAccess(viewName)) {
      state.targetPendingView = viewName;
      openModal(dom.loginModal);
      showToast(
        window.authService.isAuthenticated()
          ? 'Tu rol no tiene permisos para acceder a esta sección.'
          : 'Acceso restringido. Inicie sesión.',
        'warning'
      );
      return;
    }

    state.currentView = viewName;

    // Actualizar tabs
    dom.tabs.forEach((tab) => {
      if (tab.dataset.view === viewName) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Actualizar vista activa
    dom.views.forEach((view) => {
      const id = view.id.replace('view', '').toLowerCase();
      if (id === viewName) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // Cargar o refrescar datos específicos de la vista
    if (viewName === 'inventory') {
      renderInventory();
    } else if (viewName === 'catalog') {
      renderCatalog();
    } else if (viewName === 'billing') {
      prepareBillingView();
    } else if (viewName === 'invoices') {
      renderInvoicesHistory();
    } else if (viewName === 'users') {
      renderUsers();
    }
  }

  dom.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchView(tab.dataset.view);
    });
  });

  document.getElementById('brandLogoBtn')?.addEventListener('click', () => {
    switchView('catalog');
  });

  // =================================================================
  // GESTIÓN DE MODALES
  // =================================================================
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add('active');
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove('active');
  }

  // Cerrar al hacer clic en el backdrop
  [dom.loginModal, dom.productModal, dom.detailModal, dom.cartModal, dom.invoiceModal, dom.userModal].forEach((m) => {
    m?.addEventListener('click', (e) => {
      if (e.target === m) closeModal(m);
    });
  });

  // =================================================================
  // CARGA Y SINCRONIZACIÓN DE DATOS
  // =================================================================
  async function refreshData() {
    state.products = await window.appDB.getAllProducts();
    // Extraer categorías únicas
    const catSet = new Set(state.products.map(p => p.category).filter(Boolean));
    state.categories = Array.from(catSet);

    // Actualizar datalist para autocompletado en formulario
    if (dom.categoryList) {
      dom.categoryList.innerHTML = state.categories.map(c => `<option value="${c}">`).join('');
    }

    renderCatalog();
    renderInventory();
  }

  // =================================================================
  // 1. MÓDULO CATÁLOGO PÚBLICO
  // =================================================================
  function renderCatalog() {
    // 1. Estadísticas del banner
    const totalCount = state.products.length;
    const availableCount = state.products.filter(p => Number(p.stock) > 0).length;
    dom.catalogTotalCount.textContent = totalCount;
    dom.catalogAvailableCount.textContent = availableCount;

    // 2. Render de Chips de categoría
    dom.catalogCategoryChips.innerHTML = `
      <button class="chip-btn ${state.catalogFilterCat === 'all' ? 'active' : ''}" data-cat="all">Todas</button>
      ${state.categories.map(cat => `
        <button class="chip-btn ${state.catalogFilterCat === cat ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
      `).join('')}
    `;

    dom.catalogCategoryChips.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.catalogFilterCat = btn.dataset.cat;
        renderCatalog();
      });
    });

    // 3. Filtrar productos por búsqueda y categoría
    const q = state.catalogSearchQuery.toLowerCase().trim();
    const filtered = state.products.filter(p => {
      const matchCat = (state.catalogFilterCat === 'all') || (p.category === state.catalogFilterCat);
      const matchText = !q || (
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
      return matchCat && matchText;
    });

    // 4. Renderizar tarjetas de producto
    if (filtered.length === 0) {
      dom.catalogGrid.innerHTML = state.loadError
        ? `
          <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
            <h3>No se pudo conectar con el servidor</h3>
            <p>Inicie el backend con <code>npm start</code> y compruebe la conexión a PostgreSQL.</p>
            <button class="btn-primary" id="retryCatalogLoad">Reintentar</button>
          </div>
        `
        : `
          <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <h3>No se encontraron productos</h3>
            <p>Intenta con otra palabra clave o categoría.</p>
          </div>
        `;
      return;
    }

    dom.catalogGrid.innerHTML = filtered.map(prod => {
      const stockNum = Number(prod.stock) || 0;
      const minStockNum = Number(prod.minStock) || 3;

      let stockBadgeHtml = '';
      if (stockNum === 0) {
        stockBadgeHtml = `<div class="badge-stock out-of-stock">🔴 Agotado</div>`;
      } else if (stockNum <= minStockNum) {
        stockBadgeHtml = `<div class="badge-stock low-stock">⚠️ Pocas Unidades (${stockNum})</div>`;
      } else {
        stockBadgeHtml = `<div class="badge-stock in-stock">🟢 En Stock (${stockNum})</div>`;
      }

      const imgUrl = prod.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect fill="%231e293b" width="300" height="200"/><text fill="%2394a3b8" x="50%" y="50%" text-anchor="middle" font-size="16">Sin Imagen</text></svg>';

      return `
        <div class="product-card" data-id="${prod.id}">
          <div class="product-card-img-wrapper">
            <img class="product-card-img" src="${imgUrl}" alt="${escapeHtml(prod.name)}" loading="lazy">
            ${stockBadgeHtml}
            <span class="badge-category">${escapeHtml(prod.category || 'General')}</span>
          </div>
          <div class="product-card-body">
            <span class="product-code-tag">${escapeHtml(prod.code)}</span>
            <h3 class="product-card-title">${escapeHtml(prod.name)}</h3>
            <p class="product-card-desc">${escapeHtml(prod.description || 'Sin descripción detallada.')}</p>
            <div class="product-card-footer">
              <div class="product-price-block">
                <span class="product-price-label">Precio</span>
                <span class="product-price-val">L. ${Number(prod.salePrice).toFixed(2)}</span>
              </div>
              <div style="display: flex; gap: 0.4rem;">
                <button class="btn-catalog-action btn-view-detail" data-id="${prod.id}" title="Ver especificaciones">
                  Ver
                </button>
                <button class="btn-primary btn-add-quote" data-id="${prod.id}" style="padding: 0.5rem 0.8rem; font-size: 0.85rem;" ${stockNum === 0 ? 'disabled' : ''}>
                  Cotizar
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Eventos de botones en tarjetas
    dom.catalogGrid.querySelectorAll('.btn-view-detail').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (prod) openProductDetail(prod);
      });
    });

    dom.catalogGrid.querySelectorAll('.btn-add-quote').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (prod) addToClientCart(prod);
      });
    });

    // Clic en la tarjeta abre el detalle
    dom.catalogGrid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = Number(card.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (prod) openProductDetail(prod);
      });
    });
  }

  // Buscador de Catálogo con debounce
  dom.catalogSearchInput.addEventListener('input', (e) => {
    state.catalogSearchQuery = e.target.value;
    renderCatalog();
  });

  async function connectAndRefresh() {
    try {
      await window.appDB.init();
      state.loadError = '';
      await refreshData();
    } catch (error) {
      state.loadError = error.message;
      renderCatalog();
      showToast(`No se pudo cargar el catálogo: ${error.message}`, 'error');
    }
  }

  dom.catalogGrid.addEventListener('click', (event) => {
    if (event.target.closest('#retryCatalogLoad')) connectAndRefresh();
  });

  // Modal de Detalle de Producto
  function openProductDetail(prod) {
    selectedDetailProduct = prod;
    dom.detailName.textContent = prod.name;
    dom.detailCode.textContent = `SKU / Código: ${prod.code}`;
    dom.detailCategory.textContent = prod.category || 'General';
    dom.detailPrice.textContent = `L. ${Number(prod.salePrice).toFixed(2)}`;
    dom.detailDescription.textContent = prod.description || 'Sin descripción detallada por el momento.';
    dom.detailImg.src = prod.image || '';

    const stockNum = Number(prod.stock) || 0;
    if (stockNum === 0) {
      dom.detailStockBadge.innerHTML = `<span style="color: #ef4444; font-weight: 700;">🔴 Agotado actualmente</span>`;
      dom.btnDetailAddToCart.disabled = true;
    } else {
      dom.detailStockBadge.innerHTML = `<span style="color: #34d399; font-weight: 700;">🟢 Stock disponible: ${stockNum} unidades</span>`;
      dom.btnDetailAddToCart.disabled = false;
    }

    openModal(dom.detailModal);
  }

  dom.closeDetailModalBtn.addEventListener('click', () => closeModal(dom.detailModal));
  
  dom.btnDetailAddToCart.addEventListener('click', () => {
    if (selectedDetailProduct) {
      addToClientCart(selectedDetailProduct);
      closeModal(dom.detailModal);
    }
  });

  // Carrito de Cotización del Cliente (WhatsApp)
  function addToClientCart(prod) {
    const existing = state.clientCart.find(item => item.productId === prod.id);
    if (existing) {
      if (existing.quantity < prod.stock) {
        existing.quantity++;
        showToast(`Se aumentó la cantidad de "${prod.name}" en tu cotización.`, 'info');
      } else {
        showToast(`No puedes agregar más de ${prod.stock} unidades (límite de stock).`, 'warning');
      }
    } else {
      state.clientCart.push({
        productId: prod.id,
        code: prod.code,
        name: prod.name,
        price: Number(prod.salePrice),
        image: prod.image,
        quantity: 1,
        maxStock: prod.stock
      });
      showToast(`¡"${prod.name}" añadido a tu cotización!`, 'success');
    }
    updateCartUI();
  }

  function updateCartUI() {
    const totalItems = state.clientCart.reduce((sum, item) => sum + item.quantity, 0);
    dom.cartCountBadge.textContent = totalItems;

    let totalVal = 0;
    if (state.clientCart.length === 0) {
      dom.cartItemsContainer.innerHTML = `
        <div style="text-align: center; color: var(--text-dim); padding: 2rem;">
          No tienes productos en tu cotización aún.
        </div>
      `;
    } else {
      dom.cartItemsContainer.innerHTML = state.clientCart.map((item, idx) => {
        const sub = item.quantity * item.price;
        totalVal += sub;
        return `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid var(--border-subtle);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <img src="${item.image || ''}" style="width: 40px; height: 40px; border-radius: 6px; object-fit: cover;">
              <div>
                <div style="font-weight: 600; font-size: 0.9rem;">${escapeHtml(item.name)}</div>
                <div style="font-size: 0.78rem; color: var(--text-dim);">L. ${item.price.toFixed(2)} c/u</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <span style="font-weight: 700; color: #38bdf8;">Cant: ${item.quantity}</span>
              <span style="font-weight: 700;">L. ${sub.toFixed(2)}</span>
              <button class="action-icon-btn danger btn-remove-cart-item" data-idx="${idx}" title="Quitar">&times;</button>
            </div>
          </div>
        `;
      }).join('');

      dom.cartItemsContainer.querySelectorAll('.btn-remove-cart-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          state.clientCart.splice(idx, 1);
          updateCartUI();
        });
      });
    }

    dom.cartEstimatedTotal.textContent = `L. ${totalVal.toFixed(2)}`;
  }

  dom.clientCartBtn.addEventListener('click', () => {
    updateCartUI();
    openModal(dom.cartModal);
  });

  dom.closeCartModalBtn.addEventListener('click', () => closeModal(dom.cartModal));
  
  dom.btnClearCart.addEventListener('click', () => {
    state.clientCart = [];
    updateCartUI();
    showToast('Cotización vaciada.', 'info');
  });

  // Enviar Pedido / Cotización a WhatsApp
  dom.btnSendWhatsAppQuote.addEventListener('click', () => {
    if (state.clientCart.length === 0) {
      showToast('Agrega al menos un producto a tu cotización.', 'warning');
      return;
    }

    const clientName = dom.cartClientName.value.trim() || 'Cliente';
    let text = `¡Hola Distribuidora López! Mi nombre es *${clientName}* y deseo solicitar una cotización/pedido:\n\n`;
    
    let total = 0;
    state.clientCart.forEach((item, i) => {
      const sub = item.quantity * item.price;
      total += sub;
      text += `${i + 1}. *${item.name}* (Cód: ${item.code})\n   Cantidad: ${item.quantity} x L. ${item.price.toFixed(2)} = L. ${sub.toFixed(2)}\n`;
    });

    text += `\n*Total Estimado:* L. ${total.toFixed(2)}\n\n¿Tienen disponibilidad para coordinar la entrega? ¡Muchas gracias!`;

    const encoded = encodeURIComponent(text);
    // Enlace directo a WhatsApp del administrador
    const waUrl = `https://wa.me/50488889999?text=${encoded}`;
    window.open(waUrl, '_blank');
  });

  // =================================================================
  // 2. MÓDULO GESTIÓN DE INVENTARIO (NLOPEZ)
  // =================================================================
  function renderInventory() {
    // 1. Métricas KPI
    const totalProd = state.products.length;
    const lowStockCount = state.products.filter(p => Number(p.stock) <= (Number(p.minStock) || 3)).length;
    const totalVal = state.products.reduce((acc, p) => acc + (Number(p.stock) * Number(p.salePrice)), 0);
    const catCount = state.categories.length;

    dom.kpiTotalProducts.textContent = totalProd;
    dom.kpiTotalValue.textContent = `L. ${totalVal.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    dom.kpiLowStock.textContent = lowStockCount;
    dom.kpiTotalCats.textContent = catCount;

    // 2. Categorías Chips
    dom.inventoryCategoryChips.innerHTML = `
      <button class="chip-btn ${state.inventoryFilterCat === 'all' ? 'active' : ''}" data-cat="all">Todas</button>
      ${state.categories.map(c => `
        <button class="chip-btn ${state.inventoryFilterCat === c ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
      `).join('')}
    `;

    dom.inventoryCategoryChips.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.inventoryFilterCat = btn.dataset.cat;
        renderInventory();
      });
    });

    // 3. Filtrar
    const q = state.inventorySearchQuery.toLowerCase().trim();
    const filtered = state.products.filter(p => {
      const matchCat = (state.inventoryFilterCat === 'all') || (p.category === state.inventoryFilterCat);
      const matchText = !q || (
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
      return matchCat && matchText;
    });

    // 4. Render de Tabla
    if (filtered.length === 0) {
      dom.inventoryTableBody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; color: var(--text-dim); padding: 3rem;">
            No se encontraron productos en el inventario.
          </td>
        </tr>
      `;
      return;
    }

    dom.inventoryTableBody.innerHTML = filtered.map(p => {
      const stock = Number(p.stock) || 0;
      const minStock = Number(p.minStock) || 3;
      const buyPrice = Number(p.purchasePrice) || 0;
      const sellPrice = Number(p.salePrice) || 0;
      
      const margin = buyPrice > 0 ? (((sellPrice - buyPrice) / buyPrice) * 100).toFixed(1) : '100.0';

      let statusBadge = '';
      if (stock === 0) {
        statusBadge = `<span class="badge-stock out-of-stock" style="position: static; font-size: 0.72rem;">Agotado</span>`;
      } else if (stock <= minStock) {
        statusBadge = `<span class="badge-stock low-stock" style="position: static; font-size: 0.72rem;">Bajo Stock</span>`;
      } else {
        statusBadge = `<span class="badge-stock in-stock" style="position: static; font-size: 0.72rem;">Óptimo</span>`;
      }

      const imgUrl = p.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="%231e293b" width="40" height="40"/><text fill="%2394a3b8" x="50%" y="55%" text-anchor="middle" font-size="10">Foto</text></svg>';

      return `
        <tr>
          <td>
            <div class="product-row-info">
              <img class="product-thumb" src="${imgUrl}" alt="${escapeHtml(p.name)}">
              <div>
                <span class="product-name-bold">${escapeHtml(p.name)}</span>
                <span style="font-size: 0.75rem; color: var(--text-dim);">${escapeHtml(p.description ? p.description.substring(0, 45) + '...' : '')}</span>
              </div>
            </div>
          </td>
          <td><span style="font-family: monospace; font-weight: 600; color: #a5b4fc;">${escapeHtml(p.code)}</span></td>
          <td><span class="badge-category" style="position: static;">${escapeHtml(p.category || 'General')}</span></td>
          <td>L. ${buyPrice.toFixed(2)}</td>
          <td style="font-weight: 700; color: #38bdf8;">L. ${sellPrice.toFixed(2)}</td>
          <td><span style="color: #34d399; font-weight: 600;">+${margin}%</span></td>
          <td>
            <div class="stock-control-group">
              <button class="btn-stock-step btn-stock-dec" data-id="${p.id}">-</button>
              <span class="stock-value-text">${stock}</span>
              <button class="btn-stock-step btn-stock-inc" data-id="${p.id}">+</button>
            </div>
          </td>
          <td>${statusBadge}</td>
          <td style="text-align: right;">
            <button class="action-icon-btn btn-edit-product" data-id="${p.id}" title="Editar Producto">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>
              </svg>
            </button>
            <button class="action-icon-btn danger btn-delete-product" data-id="${p.id}" title="Eliminar Producto">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Acciones de ajuste rápido de stock
    dom.inventoryTableBody.querySelectorAll('.btn-stock-dec').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        await window.appDB.adjustStock(id, -1);
        await refreshData();
      });
    });

    dom.inventoryTableBody.querySelectorAll('.btn-stock-inc').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        await window.appDB.adjustStock(id, 1);
        await refreshData();
      });
    });

    // Editar Producto
    dom.inventoryTableBody.querySelectorAll('.btn-edit-product').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (prod) openEditProductModal(prod);
      });
    });

    // Eliminar Producto
    dom.inventoryTableBody.querySelectorAll('.btn-delete-product').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (confirm(`¿Estás seguro de que deseas eliminar el producto "${prod?.name}" del inventario?`)) {
          await window.appDB.deleteProduct(id);
          showToast('Producto eliminado del inventario correctamente.', 'success');
          await refreshData();
        }
      });
    });
  }

  dom.inventorySearchInput.addEventListener('input', (e) => {
    state.inventorySearchQuery = e.target.value;
    renderInventory();
  });

  // Modal Crear / Editar Producto
  function openNewProductModal() {
    dom.productForm.reset();
    dom.prodId.value = '';
    dom.productModalTitle.textContent = 'Nuevo Producto para Inventario';
    state.currentProductImage = '';
    updateProductImagePreview('');
    // Sugerir código autoincrementado
    const nextNum = state.products.length + 1;
    dom.prodCode.value = `PRD-${String(nextNum).padStart(3, '0')}`;
    openModal(dom.productModal);
  }

  function openEditProductModal(prod) {
    dom.productForm.reset();
    dom.prodId.value = prod.id;
    dom.productModalTitle.textContent = `Editar Producto: ${prod.name}`;
    dom.prodCode.value = prod.code;
    dom.prodCategory.value = prod.category;
    dom.prodName.value = prod.name;
    dom.prodPurchasePrice.value = prod.purchasePrice;
    dom.prodSalePrice.value = prod.salePrice;
    dom.prodStock.value = prod.stock;
    dom.prodMinStock.value = prod.minStock || 3;
    dom.prodDesc.value = prod.description || '';
    state.currentProductImage = prod.image || '';
    updateProductImagePreview(state.currentProductImage);
    openModal(dom.productModal);
  }

  dom.btnNewProduct.addEventListener('click', () => {
    openNewProductModal();
  });

  dom.closeProductModalBtn.addEventListener('click', () => closeModal(dom.productModal));
  dom.btnCancelProduct.addEventListener('click', () => closeModal(dom.productModal));

  // Manejo de Fotos (Subir desde archivo o URL)
  dom.dropzoneBox.addEventListener('click', () => {
    dom.prodImageFileInput.click();
  });

  // Drag & drop
  dom.dropzoneBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    dom.dropzoneBox.style.borderColor = 'var(--primary)';
  });

  dom.dropzoneBox.addEventListener('dragleave', () => {
    dom.dropzoneBox.style.borderColor = 'rgba(99, 102, 241, 0.4)';
  });

  dom.dropzoneBox.addEventListener('drop', (e) => {
    e.preventDefault();
    dom.dropzoneBox.style.borderColor = 'rgba(99, 102, 241, 0.4)';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  });

  dom.prodImageFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  });

  function handleFileSelected(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Por favor selecciona un archivo de imagen válido (JPG, PNG, WEBP).', 'error');
      return;
    }

    // Comprimir ligeramente la imagen usando Canvas para almacenamiento ultra eficiente
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDimension = 800; // Máximo 800px para que cargue instantáneamente
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        state.currentProductImage = compressedDataUrl;
        updateProductImagePreview(compressedDataUrl);
        showToast('Foto cargada y optimizada para el catálogo.', 'success');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Cargar imagen por URL
  dom.btnApplyImageUrl.addEventListener('click', () => {
    const url = dom.prodImageUrlInput.value.trim();
    if (url) {
      state.currentProductImage = url;
      updateProductImagePreview(url);
      dom.prodImageUrlInput.value = '';
      showToast('Enlace de imagen aplicado con éxito.', 'success');
    }
  });

  function updateProductImagePreview(url) {
    if (url) {
      dom.imagePreviewImg.src = url;
      dom.imagePreviewBox.style.display = 'block';
      dom.dropzoneBox.style.display = 'none';
    } else {
      dom.imagePreviewImg.src = '';
      dom.imagePreviewBox.style.display = 'none';
      dom.dropzoneBox.style.display = 'flex';
    }
  }

  dom.btnRemoveImage.addEventListener('click', () => {
    state.currentProductImage = '';
    updateProductImagePreview('');
  });

  // Guardar Producto (Nuevo o Editar)
  dom.productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = dom.prodId.value ? Number(dom.prodId.value) : null;
    const productData = {
      code: dom.prodCode.value.trim(),
      category: dom.prodCategory.value.trim(),
      name: dom.prodName.value.trim(),
      purchasePrice: parseFloat(dom.prodPurchasePrice.value) || 0,
      salePrice: parseFloat(dom.prodSalePrice.value) || 0,
      stock: parseInt(dom.prodStock.value, 10) || 0,
      minStock: parseInt(dom.prodMinStock.value, 10) || 3,
      description: dom.prodDesc.value.trim(),
      image: state.currentProductImage
    };

    // Validar código duplicado
    const existingWithCode = await window.appDB.getProductByCode(productData.code);
    if (existingWithCode && (!id || existingWithCode.id !== id)) {
      showToast(`Ya existe un producto registrado con el código "${productData.code}".`, 'error');
      return;
    }

    try {
      if (id) {
        productData.id = id;
        await window.appDB.updateProduct(productData);
        showToast('Producto actualizado en inventario y catálogo.', 'success');
      } else {
        await window.appDB.addProduct(productData);
        showToast('Nuevo producto registrado exitosamente.', 'success');
      }

      closeModal(dom.productModal);
      await refreshData();
    } catch (err) {
      console.error(err);
      showToast('Error al guardar producto: ' + err.message, 'error');
    }
  });

  // Exportar Copia de Seguridad JSON
  dom.btnExportData.addEventListener('click', async () => {
    const backupJson = await window.appDB.exportBackup();
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_inventario_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Copia de seguridad descargada correctamente.', 'success');
  });

  // =================================================================
  // 3. MÓDULO FACTURACIÓN Y POS (NLOPEZ)
  // =================================================================
  async function prepareBillingView() {
    const invoices = await window.appDB.getAllInvoices();
    const nextNumber = `FAC-${String(invoices.length + 1).padStart(5, '0')}`;
    dom.posInvoiceNumber.textContent = nextNumber;
    renderBillingItems();
  }

  // Buscador de productos para facturar
  dom.posSearchProduct.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      dom.posSearchResults.classList.remove('active');
      return;
    }

    const matches = state.products.filter(p => {
      const nameMatch = p.name && p.name.toLowerCase().includes(q);
      const codeMatch = p.code && p.code.toLowerCase().includes(q);
      return (nameMatch || codeMatch) && Number(p.stock) > 0;
    });

    if (matches.length === 0) {
      dom.posSearchResults.innerHTML = `<div style="padding: 0.8rem; text-align: center; color: var(--text-dim); font-size: 0.85rem;">No hay productos con stock disponible para "${escapeHtml(q)}"</div>`;
      dom.posSearchResults.classList.add('active');
      return;
    }

    dom.posSearchResults.innerHTML = matches.map(p => `
      <div class="search-result-item" data-id="${p.id}">
        <div>
          <div style="font-weight: 600; font-size: 0.9rem;">${escapeHtml(p.name)}</div>
          <div style="font-size: 0.75rem; color: var(--text-dim); font-family: monospace;">${escapeHtml(p.code)} | Stock: ${p.stock} unidades</div>
        </div>
        <div style="font-weight: 700; color: #38bdf8;">L. ${Number(p.salePrice).toFixed(2)}</div>
      </div>
    `).join('');

    dom.posSearchResults.classList.add('active');

    dom.posSearchResults.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = Number(item.dataset.id);
        const prod = state.products.find(p => p.id === id);
        if (prod) addProductToInvoice(prod);
        dom.posSearchProduct.value = '';
        dom.posSearchResults.classList.remove('active');
      });
    });
  });

  // Cerrar lista desplegable al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (!dom.posSearchProduct.contains(e.target) && !dom.posSearchResults.contains(e.target)) {
      dom.posSearchResults.classList.remove('active');
    }
  });

  function addProductToInvoice(prod) {
    const existing = state.billingItems.find(item => item.productId === prod.id);
    if (existing) {
      if (existing.quantity < prod.stock) {
        existing.quantity++;
        renderBillingItems();
      } else {
        showToast(`Stock máximo alcanzado para "${prod.name}" (${prod.stock} disp.)`, 'warning');
      }
    } else {
      state.billingItems.push({
        productId: prod.id,
        code: prod.code,
        name: prod.name,
        unitPrice: Number(prod.salePrice),
        quantity: 1,
        maxStock: Number(prod.stock)
      });
      renderBillingItems();
    }
  }

  function renderBillingItems() {
    if (state.billingItems.length === 0) {
      dom.posItemsTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-dim); padding: 2rem;">
            No hay productos agregados a la factura aún.
          </td>
        </tr>
      `;
      dom.posItemsCountBadge.textContent = '0 artículos';
      calculateBillingTotals();
      return;
    }

    dom.posItemsTableBody.innerHTML = state.billingItems.map((item, idx) => {
      const sub = item.quantity * item.unitPrice;
      return `
        <tr>
          <td>
            <div style="font-weight: 600; color: #fff;">${escapeHtml(item.name)}</div>
            <div style="font-size: 0.75rem; color: var(--text-dim); font-family: monospace;">${escapeHtml(item.code)} (Disp: ${item.maxStock})</div>
          </td>
          <td style="text-align: center;">
            <input type="number" class="item-qty-input pos-qty-input" data-idx="${idx}" value="${item.quantity}" min="1" max="${item.maxStock}">
          </td>
          <td style="text-align: right;">L. ${item.unitPrice.toFixed(2)}</td>
          <td style="text-align: right; font-weight: 700; color: #38bdf8;">L. ${sub.toFixed(2)}</td>
          <td style="text-align: center;">
            <button class="action-icon-btn danger btn-remove-bill-item" data-idx="${idx}" title="Eliminar ítem">&times;</button>
          </td>
        </tr>
      `;
    }).join('');

    dom.posItemsCountBadge.textContent = `${state.billingItems.length} artículo(s)`;

    // Cambio de cantidad
    dom.posItemsTableBody.querySelectorAll('.pos-qty-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const idx = Number(input.dataset.idx);
        let val = parseInt(e.target.value, 10) || 1;
        const item = state.billingItems[idx];
        if (val > item.maxStock) {
          val = item.maxStock;
          showToast(`Límite de stock excedido. Ajustado al máximo: ${item.maxStock}`, 'warning');
        }
        if (val < 1) val = 1;
        item.quantity = val;
        renderBillingItems();
      });
    });

    // Quitar producto
    dom.posItemsTableBody.querySelectorAll('.btn-remove-bill-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        state.billingItems.splice(idx, 1);
        renderBillingItems();
      });
    });

    calculateBillingTotals();
  }

  function calculateBillingTotals() {
    const subtotal = state.billingItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const discountPercent = parseFloat(dom.posDiscountPercent.value) || 0;
    const discountAmount = (subtotal * discountPercent) / 100;
    const baseAfterDiscount = subtotal - discountAmount;
    const taxAmount = (baseAfterDiscount * state.taxPercent) / 100;
    const grandTotal = baseAfterDiscount + taxAmount;

    dom.posSubtotal.textContent = `L. ${subtotal.toFixed(2)}`;
    dom.posDiscountAmount.textContent = `-L. ${discountAmount.toFixed(2)}`;
    dom.posTaxLabel.textContent = state.taxPercent;
    dom.posTaxAmount.textContent = `L. ${taxAmount.toFixed(2)}`;
    dom.posGrandTotal.textContent = `L. ${grandTotal.toFixed(2)}`;

    return { subtotal, discountPercent, discountAmount, taxAmount, grandTotal };
  }

  dom.posDiscountPercent.addEventListener('input', calculateBillingTotals);

  dom.btnResetBilling.addEventListener('click', () => {
    if (confirm('¿Deseas reiniciar los datos de la factura actual?')) {
      resetBillingForm();
    }
  });

  function resetBillingForm() {
    state.billingItems = [];
    dom.invCustomerName.value = '';
    dom.invCustomerId.value = '';
    dom.invCustomerPhone.value = '';
    dom.posNotes.value = '';
    dom.posDiscountPercent.value = '0';
    renderBillingItems();
  }

  // Emitir Factura y Cobrar
  dom.btnSubmitInvoice.addEventListener('click', async () => {
    const customerName = dom.invCustomerName.value.trim();
    if (!customerName) {
      showToast('Por favor ingrese el nombre del cliente para facturar.', 'error');
      dom.invCustomerName.focus();
      return;
    }

    if (state.billingItems.length === 0) {
      showToast('Debe agregar al menos un producto a la factura.', 'error');
      return;
    }

    const totals = calculateBillingTotals();

    const invoiceData = {
      invoiceNumber: dom.posInvoiceNumber.textContent,
      date: new Date().toISOString(),
      customerName: customerName,
      customerId: dom.invCustomerId.value.trim() || 'C/F',
      customerPhone: dom.invCustomerPhone.value.trim() || 'N/A',
      paymentMethod: dom.invPaymentMethod.value,
      notes: dom.posNotes.value.trim(),
      items: state.billingItems.map(item => ({
        productId: item.productId,
        code: item.code,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.quantity * item.unitPrice
      })),
      subtotal: totals.subtotal,
      discountPercent: totals.discountPercent,
      discountAmount: totals.discountAmount,
      taxPercent: state.taxPercent,
      taxAmount: totals.taxAmount,
      total: totals.grandTotal,
      status: 'Completada',
      issuer: 'Administrador'
    };

    try {
      // Guardar en base de datos y descontar stock automáticamente
      const created = await window.appDB.createInvoice(invoiceData);
      showToast(`¡Factura ${created.invoiceNumber} emitida y stock descontado!`, 'success');

      // Actualizar datos globales (inventario y catálogo reflejan el nuevo stock)
      await refreshData();

      // Abrir modal de comprobante de factura para imprimir
      showInvoicePrintModal(created);

      // Limpiar formulario para la siguiente venta
      resetBillingForm();
      prepareBillingView();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    }
  });

  // Modal para imprimir comprobante de factura
  function showInvoicePrintModal(inv) {
    dom.printInvoiceNum.textContent = inv.invoiceNumber;
    dom.printInvoiceDate.textContent = new Date(inv.date).toLocaleString('es-HN', { dateStyle: 'medium', timeStyle: 'short' });
    dom.printPaymentMethod.textContent = `Método: ${inv.paymentMethod}`;
    dom.printClientName.textContent = inv.customerName;
    dom.printClientId.textContent = `ID: ${inv.customerId}`;
    dom.printClientPhone.textContent = `Tel: ${inv.customerPhone}`;

    dom.printItemsTableBody.innerHTML = inv.items.map(item => `
      <tr>
        <td style="font-family: monospace; font-size: 0.8rem;">${escapeHtml(item.code)}</td>
        <td>${escapeHtml(item.name)}</td>
        <td style="text-align: center;">${item.quantity}</td>
        <td style="text-align: right;">L. ${Number(item.unitPrice).toFixed(2)}</td>
        <td style="text-align: right; font-weight: 600;">L. ${Number(item.subtotal).toFixed(2)}</td>
      </tr>
    `).join('');

    dom.printSubtotal.textContent = `L. ${Number(inv.subtotal).toFixed(2)}`;
    if (inv.discountAmount > 0) {
      dom.printDiscountRow.style.display = 'flex';
      dom.printDiscount.textContent = `-L. ${Number(inv.discountAmount).toFixed(2)}`;
    } else {
      dom.printDiscountRow.style.display = 'none';
    }
    dom.printTax.textContent = `L. ${Number(inv.taxAmount).toFixed(2)}`;
    dom.printTotal.textContent = `L. ${Number(inv.total).toFixed(2)}`;

    openModal(dom.invoiceModal);
  }

  dom.closeInvoiceModalBtn.addEventListener('click', () => closeModal(dom.invoiceModal));

  dom.btnPrintInvoiceAction.addEventListener('click', () => {
    const originalTitle = document.title;
    const invoiceNumber = (dom.printInvoiceNum.textContent || 'Sin-numero')
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');

    document.title = `Factura-${invoiceNumber}`;

    const restoreDocumentTitle = () => {
      document.title = originalTitle;
      window.removeEventListener('afterprint', restoreDocumentTitle);
    };

    window.addEventListener('afterprint', restoreDocumentTitle, { once: true });
    window.print();
  });

  async function renderUsers() {
    if (!window.authService.isAdmin()) return;
    try {
      const users = await window.appDB.getUsers();
      dom.usersTableBody.innerHTML = users.map((user) => `
        <tr>
          <td style="font-weight: 700;">${escapeHtml(user.name)}</td>
          <td style="font-family: monospace;">${escapeHtml(user.username)}</td>
          <td><span class="badge-category" style="position: static;">${escapeHtml(user.role)}</span></td>
          <td>${new Date(user.created_at).toLocaleString('es-HN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
          <td>
            <span class="badge-stock ${user.is_active ? 'in-stock' : 'out-of-stock'}" style="position: static; font-size: 0.72rem;">
              ${user.is_active ? 'Habilitado' : 'Deshabilitado'}
            </span>
          </td>
          <td style="text-align: right;">
            <button class="action-icon-btn btn-edit-user" data-id="${user.id}" title="Editar usuario">✎</button>
            <button class="action-icon-btn btn-toggle-user" data-id="${user.id}" data-active="${user.is_active}" title="${user.is_active ? 'Deshabilitar usuario' : 'Habilitar usuario'}">
              ${user.is_active ? '🔒' : '🔓'}
            </button>
            <button class="action-icon-btn danger btn-delete-user" data-id="${user.id}" title="Eliminar usuario">&times;</button>
          </td>
        </tr>
      `).join('');

      dom.usersTableBody.querySelectorAll('.btn-edit-user').forEach((button) => {
        button.addEventListener('click', () => {
          const user = users.find((item) => item.id === Number(button.dataset.id));
          if (!user) return;
          dom.userForm.reset();
          dom.userId.value = String(user.id);
          dom.userName.value = user.name;
          dom.userUsername.value = user.username;
          dom.userPassword.value = '';
          dom.userPassword.required = false;
          dom.userPassword.placeholder = 'Dejar vacío para conservar la contraseña';
          dom.userRole.value = user.role;
          dom.userModalTitle.textContent = 'Editar Usuario';
          dom.btnSubmitUser.textContent = 'Guardar Cambios';
          dom.userErrorMsg.style.display = 'none';
          openModal(dom.userModal);
        });
      });

      dom.usersTableBody.querySelectorAll('.btn-toggle-user').forEach((button) => {
        button.addEventListener('click', async () => {
          const id = Number(button.dataset.id);
          const isActive = button.dataset.active === 'true';
          if (!confirm(`¿Deseas ${isActive ? 'deshabilitar' : 'habilitar'} este usuario?`)) return;
          try {
            await window.appDB.setUserStatus(id, !isActive);
            showToast(`Usuario ${isActive ? 'deshabilitado' : 'habilitado'} correctamente.`, 'success');
            await renderUsers();
          } catch (error) {
            showToast(error.message, 'error');
          }
        });
      });

      dom.usersTableBody.querySelectorAll('.btn-delete-user').forEach((button) => {
        button.addEventListener('click', async () => {
          const id = Number(button.dataset.id);
          const user = users.find((item) => item.id === id);
          if (!confirm(`¿Estás seguro de eliminar al usuario "${user?.name || ''}"? Esta acción no se puede deshacer.`)) return;
          try {
            await window.appDB.deleteUser(id);
            showToast('Usuario eliminado correctamente.', 'success');
            await renderUsers();
          } catch (error) {
            showToast(error.message, 'error');
          }
        });
      });
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  dom.btnNewUser?.addEventListener('click', () => {
    if (!window.authService.isAdmin()) return;
    dom.userForm.reset();
    dom.userId.value = '';
    dom.userPassword.required = true;
    dom.userPassword.placeholder = '';
    dom.userModalTitle.textContent = 'Nuevo Usuario';
    dom.btnSubmitUser.textContent = 'Crear Usuario';
    dom.userErrorMsg.style.display = 'none';
    dom.userRole.value = 'FACTURADOR';
    openModal(dom.userModal);
  });

  dom.closeUserModalBtn?.addEventListener('click', () => closeModal(dom.userModal));
  dom.btnCancelUser?.addEventListener('click', () => closeModal(dom.userModal));

  dom.userForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    dom.userErrorMsg.style.display = 'none';
    try {
      const userData = {
        name: dom.userName.value.trim(),
        username: dom.userUsername.value.trim(),
        password: dom.userPassword.value,
        role: dom.userRole.value
      };
      if (dom.userId.value) {
        await window.appDB.updateUser(dom.userId.value, userData);
        showToast('Usuario actualizado correctamente.', 'success');
      } else {
        await window.appDB.createUser(userData);
        showToast('Usuario creado correctamente.', 'success');
      }
      closeModal(dom.userModal);
      dom.userForm.reset();
      await renderUsers();
    } catch (error) {
      dom.userErrorMsg.textContent = error.message;
      dom.userErrorMsg.style.display = 'block';
    }
  });

  // =================================================================
  // 4. MÓDULO HISTORIAL DE FACTURAS (NLOPEZ)
  // =================================================================
  async function renderInvoicesHistory() {
    const invoices = await window.appDB.getAllInvoices();
    const q = dom.invoiceHistorySearch.value.toLowerCase().trim();

    const filtered = invoices.filter(inv => {
      if (!q) return true;
      const numMatch = inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(q);
      const nameMatch = inv.customerName && inv.customerName.toLowerCase().includes(q);
      return numMatch || nameMatch;
    });

    if (filtered.length === 0) {
      dom.invoicesHistoryTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; color: var(--text-dim); padding: 3rem;">
            No se han registrado facturas emitidas todavía.
          </td>
        </tr>
      `;
      return;
    }

    dom.invoicesHistoryTableBody.innerHTML = filtered.map(inv => {
      const isAnulada = inv.status === 'Anulada';
      return `
        <tr style="${isAnulada ? 'opacity: 0.6; text-decoration: line-through;' : ''}">
          <td style="font-family: monospace; font-weight: 700; color: #38bdf8;">${escapeHtml(inv.invoiceNumber)}</td>
          <td>${new Date(inv.date).toLocaleString('es-HN', { dateStyle: 'short', timeStyle: 'short' })}</td>
          <td style="font-weight: 600;">${escapeHtml(inv.customerName)}</td>
          <td>${escapeHtml(inv.customerId || 'C/F')}</td>
          <td>${escapeHtml(inv.paymentMethod)}</td>
          <td style="font-weight: 700;">L. ${Number(inv.total).toFixed(2)}</td>
          <td>
            <span class="badge-stock ${isAnulada ? 'out-of-stock' : 'in-stock'}" style="position: static; font-size: 0.72rem;">
              ${inv.status}
            </span>
          </td>
          <td style="text-align: right;">
            <button class="action-icon-btn btn-view-inv" data-id="${inv.id}" title="Ver e Imprimir Comprobante">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            ${!isAnulada && window.authService.isAdmin() ? `
              <button class="action-icon-btn danger btn-cancel-inv" data-id="${inv.id}" title="Anular Factura y Restaurar Stock">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              </button>
            ` : ''}
          </td>
        </tr>
      `;
    }).join('');

    dom.invoicesHistoryTableBody.querySelectorAll('.btn-view-inv').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        const inv = await window.appDB.getInvoiceById(id);
        if (inv) showInvoicePrintModal(inv);
      });
    });

    dom.invoicesHistoryTableBody.querySelectorAll('.btn-cancel-inv').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        if (confirm('¿Estás seguro de anular esta factura? El stock de los productos será restaurado al inventario.')) {
          await window.appDB.cancelInvoice(id);
          showToast('Factura anulada y stock devuelto al inventario.', 'info');
          await refreshData();
          renderInvoicesHistory();
        }
      });
    });
  }

  dom.invoiceHistorySearch.addEventListener('input', renderInvoicesHistory);

  // Utilidad para escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Carga inicial después de registrar los eventos para que un servidor caído
  // no deje la interfaz sin respuesta.
  await connectAndRefresh();
});
