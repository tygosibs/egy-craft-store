import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_MARKETPLACE_CONFIG,
  INITIAL_SEED_STORES,
  createDefaultWelcomePopup,
} from './src/data/seedStores.ts';
import type { ArtisanStore, MarketplaceConfig, OrderRecord } from './src/types/platform.ts';

const PORT = 3000;
const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'platform-db.json');

interface PlatformDb {
  marketplace: MarketplaceConfig;
  stores: ArtisanStore[];
}

const CURATED_IDS = new Set(INITIAL_SEED_STORES.map((s) => s.id));

function readDb(): PlatformDb {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const seed: PlatformDb = {
        marketplace: DEFAULT_MARKETPLACE_CONFIG,
        stores: INITIAL_SEED_STORES,
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PlatformDb>;
    if (!parsed || !Array.isArray(parsed.stores) || parsed.stores.length === 0) {
      const seed: PlatformDb = {
        marketplace: DEFAULT_MARKETPLACE_CONFIG,
        stores: INITIAL_SEED_STORES,
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }

    let dirty = false;
    const marketplace: MarketplaceConfig = parsed.marketplace || DEFAULT_MARKETPLACE_CONFIG;
    if (!parsed.marketplace) dirty = true;

    // Clean out old mass-generated theme-clone stores (zero orders & not curated & not user-registered)
    // User-registered stores use store-<digits> or brand-<digits>; curated use CURATED_IDS.
    const filteredStores = parsed.stores.filter((st) => {
      if (CURATED_IDS.has(st.id)) return true;
      if (st.orders && st.orders.length > 0) return true;
      if (/^store-\d+$/.test(st.id)) return true;
      dirty = true;
      return false;
    });

    const existingIds = new Set(filteredStores.map((s) => s.id));
    const mergedStores = filteredStores.map((st) => {
      const matchingSeed = INITIAL_SEED_STORES.find((seedSt) => seedSt.id === st.id);
      let storeChanged = false;

      const updatedProducts = (st.products || []).map((prod, idx) => {
        const seedProd =
          matchingSeed?.products.find((sp) => sp.id === prod.id) || matchingSeed?.products[idx];
        if (!seedProd) return prod;

        const needsTaxonomy = !prod.workshopStyle || !prod.craftSubcategory || !prod.itemType;
        const needsVariants = !prod.variantOptions || prod.variantOptions.length === 0;
        if (!needsTaxonomy && !needsVariants) return prod;

        storeChanged = true;
        return {
          ...prod,
          workshopStyle: prod.workshopStyle || seedProd.workshopStyle,
          craftSubcategory: prod.craftSubcategory || seedProd.craftSubcategory,
          itemType: prod.itemType || seedProd.itemType,
          variantOptions: needsVariants ? seedProd.variantOptions : prod.variantOptions,
        };
      });

      if (!st.promoOffers || !st.welcomePopup || storeChanged) {
        dirty = true;
        return {
          ...st,
          products: updatedProducts,
          promoOffers: st.promoOffers || matchingSeed?.promoOffers,
          welcomePopup: st.welcomePopup || createDefaultWelcomePopup(st.brandName),
          shippingFee: st.shippingFee ?? matchingSeed?.shippingFee ?? 65,
          freeShippingThreshold:
            st.freeShippingThreshold ?? matchingSeed?.freeShippingThreshold ?? 2500,
          featuredInMarketplace:
            st.featuredInMarketplace ?? matchingSeed?.featuredInMarketplace ?? false,
        };
      }
      return st;
    });

    for (const seedStore of INITIAL_SEED_STORES) {
      if (!existingIds.has(seedStore.id)) {
        mergedStores.push(seedStore);
        dirty = true;
      }
    }

    if (dirty) {
      const updatedDb: PlatformDb = { marketplace, stores: mergedStores };
      fs.writeFileSync(DB_FILE, JSON.stringify(updatedDb, null, 2), 'utf-8');
      return updatedDb;
    }

    return { marketplace, stores: mergedStores };
  } catch {
    return { marketplace: DEFAULT_MARKETPLACE_CONFIG, stores: INITIAL_SEED_STORES };
  }
}

function writeDb(db: PlatformDb): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist platform DB:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Get & update Multi-Vendor Marketplace global theme & welcome popup config
  app.get('/api/marketplace', (_req, res) => {
    const db = readDb();
    res.json({ marketplace: db.marketplace });
  });

  app.put('/api/marketplace', (req, res) => {
    const db = readDb();
    const updated: MarketplaceConfig = {
      ...db.marketplace,
      ...(req.body as Partial<MarketplaceConfig>),
    };
    db.marketplace = updated;
    writeDb(db);
    res.json({ marketplace: updated });
  });

  // List all artisan stores
  app.get('/api/stores', (_req, res) => {
    const db = readDb();
    res.json({ stores: db.stores, marketplace: db.marketplace });
  });

  // Get single store by id or slug
  app.get('/api/stores/:idOrSlug', (req, res) => {
    const db = readDb();
    const key = req.params.idOrSlug;
    const found = db.stores.find((s) => s.id === key || s.slug === key);
    if (!found) {
      return res.status(404).json({ error: 'المتجر غير موجود' });
    }
    res.json({ store: found });
  });

  // Register a new artisan store
  app.post('/api/stores', (req, res) => {
    const payload = req.body as Partial<ArtisanStore>;
    if (!payload.brandName || !payload.artistName) {
      return res.status(400).json({ error: 'اسم المتجر واسم الفنان مطلوبان' });
    }

    const db = readDb();
    const id = payload.id || `store-${Date.now()}`;
    const baseSlug = (payload.slug || payload.brandName)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = baseSlug || id;

    const newStore: ArtisanStore = {
      ...(payload as ArtisanStore),
      id,
      slug,
      createdAt: new Date().toISOString(),
      orders: payload.orders || [],
    };

    db.stores.unshift(newStore);
    writeDb(db);
    res.status(201).json({ store: newStore });
  });

  // Update an existing store (theme, layout, palette, typography, brand, or products)
  app.put('/api/stores/:id', (req, res) => {
    const db = readDb();
    const idx = db.stores.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      // Upsert gracefully if client created locally
      const incoming = req.body as ArtisanStore;
      if (!incoming?.id) {
        return res.status(404).json({ error: 'المتجر غير موجود' });
      }
      db.stores.unshift(incoming);
      writeDb(db);
      return res.json({ store: incoming });
    }

    const updated: ArtisanStore = {
      ...db.stores[idx],
      ...req.body,
      id: db.stores[idx].id,
    };
    db.stores[idx] = updated;
    writeDb(db);
    res.json({ store: updated });
  });

  // Submit a customer order to a store
  app.post('/api/stores/:id/orders', (req, res) => {
    const db = readDb();
    const idx = db.stores.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'المتجر غير موجود' });
    }

    const body = req.body as Partial<OrderRecord>;
    if (!body.customerName || !body.customerPhone || !body.items?.length) {
      return res.status(400).json({ error: 'بيانات العميل والمنتجات مطلوبة لإتمام الطلب' });
    }

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `#HRF-${Math.floor(1000 + Math.random() * 9000)}`,
      storeId: db.stores[idx].id,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerAddress: body.customerAddress || 'استلام من الورشة',
      paymentMethod: body.paymentMethod === 'card' ? 'card' : 'cod',
      notes: body.notes || '',
      items: body.items,
      subtotal: body.subtotal ?? body.total ?? 0,
      discountAmount: body.discountAmount ?? 0,
      shippingFee: body.shippingFee ?? 0,
      appliedPromoCode: body.appliedPromoCode,
      freeGiftNote: body.freeGiftNote,
      total: body.total || 0,
      currency: body.currency || 'ج.م',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    db.stores[idx].orders = [order, ...(db.stores[idx].orders || [])];

    // Increment order count on purchased products
    for (const item of order.items) {
      const p = db.stores[idx].products.find((prod) => prod.id === item.productId);
      if (p) {
        p.ordersCount = (p.ordersCount || 0) + item.quantity;
        p.stock = Math.max(0, (p.stock || 0) - item.quantity);
      }
    }

    writeDb(db);
    res.status(201).json({ order, store: db.stores[idx] });
  });

  // Export store portable JSON schema for external system integration
  app.get('/api/export/:id', (req, res) => {
    const db = readDb();
    const store = db.stores.find((s) => s.id === req.params.id);
    if (!store) {
      return res.status(404).json({ error: 'المتجر غير موجود' });
    }
    res.json({
      schemaVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      store,
    });
  });

  const escapeAttr = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const escapeText = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const injectSocialMetaTags = (html: string, req: express.Request, db: PlatformDb): string => {
    const rawAppUrl = process.env.APP_URL?.trim();
    const fallbackOrigin = `${req.protocol}://${req.get('host') || `localhost:${PORT}`}`;
    const origin = (rawAppUrl && rawAppUrl !== 'MY_APP_URL' ? rawAppUrl : fallbackOrigin).replace(
      /\/$/,
      ''
    );

    const defaultHero = '/src/assets/images/hero_ceramic_atelier_1796079538277.jpg';
    const toAbsUrl = (img?: string) => {
      const candidate = img && !img.startsWith('data:') ? img : defaultHero;
      if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
        return candidate;
      }
      return `${origin}${candidate.startsWith('/') ? '' : '/'}${candidate}`;
    };

    const storeParam = typeof req.query.store === 'string' ? req.query.store.trim() : '';
    const productParam = typeof req.query.product === 'string' ? req.query.product.trim() : '';
    const viewParam = typeof req.query.view === 'string' ? req.query.view.trim() : '';

    let title = `${db.marketplace.name} | منصة متاجر الحرفيين`;
    let description = db.marketplace.heroSubtitle || db.marketplace.tagline;
    let image = toAbsUrl(db.marketplace.welcomePopup?.imageUrl || defaultHero);
    let shareUrl = viewParam === 'marketplace' ? `${origin}/?view=marketplace` : `${origin}/`;

    if (storeParam) {
      const foundStore = db.stores.find(
        (s) => s.slug === storeParam || s.id === storeParam || decodeURIComponent(storeParam) === s.slug
      );
      if (foundStore) {
        const foundProduct = productParam
          ? foundStore.products.find((p) => p.id === productParam)
          : undefined;
        if (foundProduct) {
          const basePrice = foundProduct.variantOptions?.[0]?.price ?? foundProduct.price;
          title = `${foundProduct.title} (${basePrice.toLocaleString('ar-EG')} ${foundProduct.currency}) — ${foundStore.brandName}`;
          description = foundProduct.subtitle || foundProduct.description;
          image = toAbsUrl(foundProduct.images?.[0] || foundStore.logoUrl || defaultHero);
          shareUrl = `${origin}/?store=${encodeURIComponent(foundStore.slug || foundStore.id)}&product=${encodeURIComponent(foundProduct.id)}`;
        } else {
          title = `${foundStore.brandName} | ${foundStore.specialty}`;
          description = foundStore.bio || `${foundStore.artistName} · ${foundStore.location}`;
          const storeMedia =
            foundStore.sections?.find((s) => s.mediaUrl)?.mediaUrl ||
            foundStore.products?.[0]?.images?.[0];
          image = toAbsUrl(foundStore.logoUrl || storeMedia || defaultHero);
          shareUrl = `${origin}/?store=${encodeURIComponent(foundStore.slug || foundStore.id)}`;
        }
      }
    }

    const replaceMeta = (
      source: string,
      attr: 'name' | 'property',
      key: string,
      content: string
    ) => {
      const regex = new RegExp(
        `<meta\\s+${attr}=["']${key}["'][^>]*content=["'][^"']*["'][^>]*>`,
        'i'
      );
      const tag = `<meta ${attr}="${key}" content="${escapeAttr(content)}" />`;
      if (regex.test(source)) {
        return source.replace(regex, tag);
      }
      return source.replace('</head>', `  ${tag}\n  </head>`);
    };

    let result = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeText(title)}</title>`);
    result = replaceMeta(result, 'name', 'description', description);
    result = replaceMeta(result, 'property', 'og:title', title);
    result = replaceMeta(result, 'property', 'og:description', description);
    result = replaceMeta(result, 'property', 'og:url', shareUrl);
    result = replaceMeta(result, 'property', 'og:image', image);
    result = replaceMeta(result, 'name', 'twitter:title', title);
    result = replaceMeta(result, 'name', 'twitter:description', description);
    result = replaceMeta(result, 'name', 'twitter:image', image);
    return result;
  };

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(['/', '/index.html'], async (req, res, next) => {
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const db = readDb();
        const finalHtml = injectSocialMetaTags(transformed, req, db);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src/assets')));
    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      const distHtmlPath = path.join(distPath, 'index.html');
      const rawHtml = fs.readFileSync(distHtmlPath, 'utf-8');
      const db = readDb();
      const finalHtml = injectSocialMetaTags(rawHtml, req, db);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Herfa Studio server running at http://localhost:${PORT}`);
  });
}

startServer();
