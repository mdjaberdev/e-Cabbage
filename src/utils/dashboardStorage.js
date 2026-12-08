const STORAGE_KEYS = {
  PRODUCTS: 'cabbage_products',
  ORDERS: 'cabbage_orders',
  COUPONS: 'cabbage_coupons',
};

const DUMMYJSON_GROCERIES_URL = 'https://dummyjson.com/products/category/groceries';

const SEED_ORDERS = [
  {
    id: 'ORD-1001',
    customerName: 'Aria Vance',
    customerEmail: 'aria.vance@example.com',
    items: [
      { productId: 16, title: 'Apple', quantity: 4, price: 1.99 },
      { productId: 21, title: 'Cucumber', quantity: 2, price: 1.49 },
    ],
    total: 10.94,
    status: 'Delivered',
    paymentMethod: 'Card',
    createdAt: '2026-12-01T10:15:00.000Z',
  },
  {
    id: 'ORD-1002',
    customerName: 'Liam Mercer',
    customerEmail: 'liam.mercer@example.com',
    items: [
      { productId: 18, title: 'Cat Food', quantity: 2, price: 8.99 },
      { productId: 28, title: 'Ice Cream', quantity: 1, price: 5.49 },
    ],
    total: 23.47,
    status: 'Processing',
    paymentMethod: 'Cash on Delivery',
    createdAt: '2026-12-03T14:40:00.000Z',
  },
  {
    id: 'ORD-1003',
    customerName: 'Nadia Rahman',
    customerEmail: 'nadia.rahman@example.com',
    items: [
      { productId: 24, title: 'Fish Steak', quantity: 2, price: 14.99 },
      { productId: 29, title: 'Juice', quantity: 3, price: 3.99 },
    ],
    total: 41.95,
    status: 'Shipped',
    paymentMethod: 'Card',
    createdAt: '2026-12-05T09:20:00.000Z',
  },
  {
    id: 'ORD-1004',
    customerName: 'Tariq Hassan',
    customerEmail: 'tariq.hassan@example.com',
    items: [
      { productId: 27, title: 'Honey Jar', quantity: 1, price: 6.99 },
      { productId: 33, title: 'Milk', quantity: 2, price: 3.49 },
    ],
    total: 13.97,
    status: 'Pending',
    paymentMethod: 'Mobile Wallet',
    createdAt: '2026-12-07T16:05:00.000Z',
  },
  {
    id: 'ORD-1005',
    customerName: 'Elena Rostova',
    customerEmail: 'elena.rostova@example.com',
    items: [
      { productId: 20, title: 'Cooking Oil', quantity: 2, price: 4.99 },
      { productId: 36, title: 'Protein Powder', quantity: 1, price: 19.99 },
    ],
    total: 29.97,
    status: 'Cancelled',
    paymentMethod: 'Card',
    createdAt: '2026-12-08T11:50:00.000Z',
  },
];

const SEED_COUPONS = [
  {
    id: 'CPN-101',
    code: 'CABBAGE10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 20,
    expiresAt: '2027-03-31',
    isActive: true,
    usageCount: 14,
  },
  {
    id: 'CPN-102',
    code: 'FRESH5',
    discountType: 'fixed',
    discountValue: 5,
    minOrderAmount: 30,
    expiresAt: '2027-06-30',
    isActive: true,
    usageCount: 7,
  },
];

const isEmptyStoredValue = (raw) => {
  if (raw === null || raw === undefined) return true;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '[]' || trimmed === 'null') return true;
  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed.length === 0 : !parsed;
  } catch {
    return true;
  }
};

const readCollection = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCollection = (key, items) => {
  localStorage.setItem(key, JSON.stringify(items));
  return items;
};

const generateId = (items, prefix = '') => {
  if (!prefix) {
    const numericIds = items
      .map((item) => Number(item.id))
      .filter((num) => Number.isFinite(num));
    const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 1000;
    return maxId + 1;
  }
  return `${prefix}-${Date.now()}`;
};

const getById = (key, id) =>
  readCollection(key).find((item) => String(item.id) === String(id)) || null;

const createItem = (key, payload, prefix = '') => {
  const items = readCollection(key);
  const newItem = {
    ...payload,
    id: payload.id ?? generateId(items, prefix),
  };
  writeCollection(key, [newItem, ...items]);
  return newItem;
};

const updateItem = (key, id, updates) => {
  const items = readCollection(key);
  let updatedItem = null;
  const nextItems = items.map((item) => {
    if (String(item.id) !== String(id)) return item;
    updatedItem = { ...item, ...updates, id: item.id };
    return updatedItem;
  });
  if (updatedItem) {
    writeCollection(key, nextItems);
  }
  return updatedItem;
};

const deleteItem = (key, id) => {
  const items = readCollection(key);
  const nextItems = items.filter((item) => String(item.id) !== String(id));
  if (nextItems.length === items.length) return false;
  writeCollection(key, nextItems);
  return true;
};

const seedIfEmpty = (key, seedData) => {
  const raw = localStorage.getItem(key);
  if (isEmptyStoredValue(raw)) {
    return writeCollection(key, structuredClone(seedData));
  }
  return readCollection(key);
};

let initPromise = null;

export const initDashboardStorage = async () => {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    let products = [];
    const rawProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);

    if (isEmptyStoredValue(rawProducts)) {
      const response = await fetch(DUMMYJSON_GROCERIES_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch groceries (${response.status})`);
      }
      const data = await response.json();
      products = Array.isArray(data?.products) ? data.products : [];
      writeCollection(STORAGE_KEYS.PRODUCTS, products);
    } else {
      products = readCollection(STORAGE_KEYS.PRODUCTS);
    }

    const orders = seedIfEmpty(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    const coupons = seedIfEmpty(STORAGE_KEYS.COUPONS, SEED_COUPONS);

    return { products, orders, coupons };
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
};

export const initDashboardData = initDashboardStorage;

export const getProducts = () => readCollection(STORAGE_KEYS.PRODUCTS);
export const getProductById = (id) => getById(STORAGE_KEYS.PRODUCTS, id);
export const addProduct = (product) => createItem(STORAGE_KEYS.PRODUCTS, product);
export const updateProduct = (id, updates) => updateItem(STORAGE_KEYS.PRODUCTS, id, updates);
export const deleteProduct = (id) => deleteItem(STORAGE_KEYS.PRODUCTS, id);

export const getOrders = () => readCollection(STORAGE_KEYS.ORDERS);
export const getOrderById = (id) => getById(STORAGE_KEYS.ORDERS, id);
export const addOrder = (order) =>
  createItem(
    STORAGE_KEYS.ORDERS,
    { createdAt: new Date().toISOString(), status: 'Pending', ...order },
    'ORD',
  );
export const updateOrder = (id, updates) => updateItem(STORAGE_KEYS.ORDERS, id, updates);
export const deleteOrder = (id) => deleteItem(STORAGE_KEYS.ORDERS, id);

export const getCoupons = () => readCollection(STORAGE_KEYS.COUPONS);
export const getCouponById = (id) => getById(STORAGE_KEYS.COUPONS, id);
export const addCoupon = (coupon) =>
  createItem(
    STORAGE_KEYS.COUPONS,
    { isActive: true, usageCount: 0, ...coupon },
    'CPN',
  );
export const updateCoupon = (id, updates) => updateItem(STORAGE_KEYS.COUPONS, id, updates);
export const deleteCoupon = (id) => deleteItem(STORAGE_KEYS.COUPONS, id);

export const resetDummyData = async () => {
  localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
  localStorage.removeItem(STORAGE_KEYS.ORDERS);
  localStorage.removeItem(STORAGE_KEYS.COUPONS);
  return initDashboardStorage();
};

export const exportBackupJSON = () => {
  const backup = {
    exportedAt: new Date().toISOString(),
    products: getProducts(),
    orders: getOrders(),
    coupons: getCoupons(),
  };
  const json = JSON.stringify(backup, null, 2);

  if (typeof document !== 'undefined') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cabbage-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return json;
};
