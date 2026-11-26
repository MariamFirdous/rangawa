/* ============================================================
   RANGAWA — ethnic streetwear store (front-end demo)
   Hash-routed single page app. No build step, no dependencies.
   ============================================================ */

/* ---------- Data ---------- */
const INK = '#171310';
let PRODUCTS = [
  { id: 1,  name: 'Kalamkari Oversized Tee',   cat: 'men',    type: 'tee',    price: 1599, old: null, base: '#b4492b', a: '#f3ede2', b: '#d8a03a', pat: 'buta',     bg: '#ebcfbe', tag: 'NEW',     stock: 40,  craft: 'Hand-block printed in Machilipatnam',  desc: 'A heavyweight 240gsm boxy tee carrying a Kalamkari-inspired buta print. Drop shoulders, ribbed neck, pre-washed so it feels lived in from day one.' },
  { id: 2,  name: 'Ajrakh Boxy Shirt',         cat: 'men',    type: 'shirt',  price: 2799, old: 3299, base: '#2b3a67', a: '#f3ede2', b: '#b4492b', pat: 'ajrakh',   bg: '#e7dccb', tag: 'SALE',    stock: 40,  craft: 'Natural indigo, resist-dyed in Kutch',  desc: 'Camp-collar shirt in breathable cotton with a geometric Ajrakh pattern. Wear it open over a tee or buttoned up to the neck.' },
  { id: 3,  name: 'Bandhani Hoodie',           cat: 'unisex', type: 'hoodie', price: 3599, old: null, base: '#d8a03a', a: '#b4492b', b: '#171310', pat: 'bandhani', bg: '#f3ede2', tag: 'LIMITED', stock: 6,  craft: 'Tie-dyed dot by dot in Jamnagar',       desc: '420gsm brushed fleece, oversized fit, and a tie-dye dot pattern that is different on every piece. Kangaroo pocket, double-layer hood.' },
  { id: 4,  name: 'Kantha Stitch Bomber',      cat: 'unisex', type: 'jacket', price: 6299, old: null, base: '#5f6b4a', a: '#f3ede2', b: '#d8a03a', pat: 'kantha',   bg: '#ebcfbe', tag: 'LIMITED', stock: 4,  craft: 'Running-stitch quilting from Bengal',   desc: 'A bomber quilted with kantha running stitches in contrast thread. Satin lining, ribbed cuffs, brass snap closures.' },
  { id: 5,  name: 'Dhoti Cargo Pants',         cat: 'men',    type: 'pants',  price: 3199, old: null, base: '#e7dccb', a: '#171310', b: '#b4492b', pat: 'stripe',   bg: '#ebcfbe', tag: '',        stock: 40,  craft: 'Draped dhoti cut, cargo utility',       desc: 'The drape of a dhoti meets cargo pockets. Wide leg, tapered ankle with toggles, and a pull-on waist that works with everything.' },
  { id: 6,  name: 'Mirror-Work Crop Kurta',    cat: 'women',  type: 'crop',   price: 2299, old: null, base: '#b4492b', a: '#d8a03a', b: '#f3ede2', pat: 'mandala',  bg: '#f3ede2', tag: 'NEW',     stock: 40,  craft: 'Shisha mirror embroidery',              desc: 'A cropped boxy kurta with mandala motifs and hand-set mirrors. Pair with the Patiala joggers for a full fit.' },
  { id: 7,  name: 'Lehenga Street Skirt',      cat: 'women',  type: 'skirt',  price: 2699, old: 3199, base: '#2b3a67', a: '#d8a03a', b: '#f3ede2', pat: 'mandala',  bg: '#ebcfbe', tag: 'SALE',    stock: 40,  craft: 'Panelled for twirl, cut for the street', desc: 'A tiered midi skirt with a lehenga sweep and an elasticated waist. Moves like festival wear, wears like denim.' },
  { id: 8,  name: 'Chikankari Longline Kurta', cat: 'women',  type: 'kurta',  price: 3099, old: null, base: '#f3ede2', a: '#171310', b: '#b4492b', pat: 'chevron',  bg: '#e7dccb', tag: '',        stock: 40,  craft: 'Shadow-work embroidery from Lucknow',   desc: 'An ivory longline kurta with chikankari-style chevron embroidery. Side slits, mandarin collar, easy on the shoulders.' },
  { id: 9,  name: 'Nehru Puffer Jacket',       cat: 'men',    type: 'jacket', price: 5799, old: 6799, base: '#171310', a: '#d8a03a', b: '#b4492b', pat: 'chevron',  bg: '#e7dccb', tag: 'NEW',     stock: 40,  craft: 'Quilted with a mandarin Nehru collar',  desc: 'A lightweight puffer with a Nehru collar and gold chevron quilting. Water-resistant shell, hidden zip pockets.' },
  { id: 10, name: 'Jaipur Block-Print Kurta',  cat: 'women',  type: 'kurta',  price: 3499, old: null, base: '#5f6b4a', a: '#f3ede2', b: '#d8a03a', pat: 'buta',     bg: '#f3ede2', tag: '',        stock: 40,  craft: 'Hand-block printed in Sanganer',        desc: 'A relaxed kurta dress with an all-over hand-block buta print. Throw on sneakers and a puffer and you are done.' },
  { id: 11, name: 'Patiala Joggers',           cat: 'unisex', type: 'pants',  price: 2399, old: null, base: '#d8a03a', a: '#171310', b: '#f3ede2', pat: 'stripe',   bg: '#ebcfbe', tag: 'NEW',     stock: 40,  craft: 'Pleated Patiala volume, jogger cuff',   desc: 'Pleated, gathered and cuffed. Soft cotton-linen with an elasticated waist and side pockets.' },
  { id: 12, name: 'Phulkari Stole',            cat: 'unisex', type: 'stole',  price: 1299, old: null, base: '#b4492b', a: '#d8a03a', b: '#f3ede2', pat: 'ajrakh',   bg: '#e7dccb', tag: '',        stock: 40,  craft: 'Inspired by Punjab Phulkari',           desc: 'An oversized woven stole with a geometric Phulkari-style border. Wear as a scarf, a shawl or a bag charm.' }
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
let FREE_SHIP_MIN = 3499, SHIP_FEE = 99;
let PROMOS = { RANGA10: 0.10, FESTIVE15: 0.15 };
const QUOTES = [
  ['I wore the bandhani hoodie to a wedding sangeet and to class the same week. Both times people asked where it was from.', 'Aanya · Hyderabad'],
  ['Finally, ethnic wear that does not feel like a costume. The kantha bomber is the best thing in my wardrobe.', 'Rohan · Bengaluru'],
  ['The fabric is heavy, the prints are crisp, and the fit is exactly the oversized I wanted.', 'Meher · Pune']
];

/* ---------- Helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => PRODUCTS.find(p => p.id === Number(id));
const catLabel = c => ({ men: "Men's", women: "Women's", unisex: 'Unisex' }[c]);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- Backend API (falls back to the built-in demo data if no server is running) ---------- */
const API = {
  ok: false, user: null, cfg: { razorpay_key: null },
  async req(method, url, body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(url, {
        method, credentials: 'same-origin', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'GET' ? undefined : JSON.stringify(body || {})
      });
      let data = null; try { data = await r.json(); } catch (e) {}
      if (!r.ok || data === null) {
        const er = new Error((data && data.error) || 'Something went wrong. Please try again.');
        er.fields = data && data.fields; er.status = r.status; throw er;
      }
      return data;
    } catch (er) {
      if (er.name === 'AbortError') throw new Error('The server took too long to respond. Please try again.');
      throw er;
    } finally { clearTimeout(timer); }
  },
  get(u) { return this.req('GET', u); },
  post(u, b) { return this.req('POST', u, b); }
};
async function loadProducts() { PRODUCTS = await API.get('/api/products'); }
async function loadBackend() {
  try {
    const [cfg, prods, me] = await Promise.all([API.get('/api/config'), API.get('/api/products'), API.get('/api/auth/me')]);
    FREE_SHIP_MIN = cfg.free_ship_min; SHIP_FEE = cfg.ship_fee; PROMOS = cfg.promos;
    API.cfg = cfg; PRODUCTS = prods; API.user = me.user; API.ok = true;
  } catch (e) { API.ok = false; }
}

/* ---------- Illustration: block-print patterns + garments ---------- */
let uid = 0;
function patDef(kind, id, a, b) {
  const open = (w, h, extra = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${extra}>`;
  switch (kind) {
    case 'buta':     return open(26, 26) + `<path d="M13 3C20 3 21 12 13 18 5 12 6 3 13 3Z" fill="${a}"/><circle cx="13" cy="22" r="1.8" fill="${b}"/><circle cx="13" cy="9" r="1.6" fill="${b}"/></pattern>`;
    case 'stripe':   return open(18, 18) + `<rect width="5" height="18" fill="${a}"/><rect x="10" width="2" height="18" fill="${b}"/></pattern>`;
    case 'ajrakh':   return open(30, 30) + `<path d="M15 2L28 15 15 28 2 15Z" fill="none" stroke="${a}" stroke-width="2"/><circle cx="15" cy="15" r="3.2" fill="${b}"/><circle cx="0" cy="0" r="2" fill="${a}"/><circle cx="30" cy="0" r="2" fill="${a}"/><circle cx="0" cy="30" r="2" fill="${a}"/><circle cx="30" cy="30" r="2" fill="${a}"/></pattern>`;
    case 'bandhani': return open(20, 20) + `<circle cx="5" cy="5" r="2.4" fill="${a}"/><circle cx="15" cy="15" r="2.4" fill="${a}"/><circle cx="15" cy="5" r="1.2" fill="${b}"/><circle cx="5" cy="15" r="1.2" fill="${b}"/></pattern>`;
    case 'kantha':   return open(20, 14, 'patternTransform="rotate(28)"') + `<path d="M0 7H20" stroke="${a}" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M0 0H20" stroke="${b}" stroke-width="1" stroke-dasharray="2 3"/></pattern>`;
    case 'mandala':  return open(38, 38) + `<circle cx="19" cy="19" r="14" fill="none" stroke="${a}" stroke-width="1.6"/><circle cx="19" cy="19" r="8" fill="none" stroke="${b}" stroke-width="1.4"/><circle cx="19" cy="19" r="2.6" fill="${a}"/><circle cx="19" cy="5" r="1.5" fill="${b}"/><circle cx="19" cy="33" r="1.5" fill="${b}"/><circle cx="5" cy="19" r="1.5" fill="${b}"/><circle cx="33" cy="19" r="1.5" fill="${b}"/></pattern>`;
    case 'chevron':  return open(22, 16) + `<path d="M0 11L11 3 22 11" fill="none" stroke="${a}" stroke-width="2"/><path d="M0 16L11 8 22 16" fill="none" stroke="${b}" stroke-width="1.2"/></pattern>`;
  }
  return open(10, 10) + '</pattern>';
}

const SHAPES = {
  tee:    '<path d="M60 30L85 20Q100 40 115 20L140 30 178 68 152 90 138 76V178H62V76L48 90 22 68Z"/>',
  crop:   '<path d="M62 42L85 30Q100 50 115 30L138 42 176 76 150 94 138 84V128H62V84L50 94 24 76Z"/>',
  shirt:  '<path d="M58 30L84 20 100 44 116 20 142 30 180 74 154 96 140 82V178H60V82L46 96 20 74Z"/>',
  kurta:  '<path d="M62 28L86 22Q100 36 114 22L138 28 172 62 150 86 138 74 142 186H108L100 152 92 186H58L62 74 50 86 28 62Z"/>',
  hoodie: '<path d="M60 36L84 26Q100 44 116 26L140 36 178 100 152 116 138 90V178H62V90L48 116 22 100Z"/><path d="M76 28Q100-6 124 28 120 58 100 64 80 58 76 28Z"/>',
  jacket: '<path d="M58 32L84 22Q100 36 116 22L142 32 180 104 154 120 140 94V176H60V94L46 120 20 104Z"/>',
  pants:  '<path d="M60 20H140L152 184H108L100 86 92 184H48Z"/>',
  skirt:  '<path d="M68 34H132L172 174H28Z"/>',
  stole:  '<path d="M66 14H134V172H66Z"/>'
};
function details(p) {
  const s = `stroke="${INK}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  switch (p.type) {
    case 'tee': case 'crop': return `<path d="M86 24Q100 42 114 24" ${s}/>`;
    case 'shirt': return `<path d="M100 44V178" ${s}/><path d="M84 20L100 44 116 20" ${s}/>` + [70, 96, 122, 148].map(y => `<circle cx="100" cy="${y}" r="2.2" fill="${INK}"/>`).join('');
    case 'kurta': return `<path d="M86 22Q100 40 114 22" ${s}/><path d="M100 36V96" ${s}/>` + [50, 66, 82].map(y => `<circle cx="100" cy="${y}" r="2" fill="${INK}"/>`).join('') + `<path d="M62 120L60 186M138 120L142 186" ${s} stroke-dasharray="3 5"/>`;
    case 'hoodie': return `<path d="M92 66V92M108 66V92" ${s}/><path d="M78 136H122L128 168H72Z" ${s}/>`;
    case 'jacket': return `<path d="M100 34V176" ${s}/><path d="M60 156H140" ${s} opacity=".6"/>`;
    case 'pants': return `<path d="M60 36H140" ${s}/><path d="M64 60L56 180M136 60L144 180" ${s} stroke-dasharray="4 5"/>`;
    case 'skirt': return `<path d="M84 38L52 172M100 38V172M116 38L148 172" ${s} opacity=".6"/>`;
    case 'stole': return [70, 78, 86, 94, 102, 110, 118, 126, 134, 142].map(x => `<path d="M${x - 4} 172v10" ${s}/>`).join('').slice(0, 900) + `<path d="M66 40H134M66 148H134" ${s}/>`;
  }
  return '';
}
function garment(p, mode = 'main') {
  const id = 'pt' + (++uid);
  const defs = patDef(p.pat, id, p.a, p.b);
  if (mode === 'swatch') {
    return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(p.name)} fabric close-up"><defs>${defs}</defs><rect width="200" height="200" fill="${p.base}"/><g transform="scale(1.6)"><rect width="200" height="200" fill="url(#${id})"/></g></svg>`;
  }
  const bgLayer = mode === 'styled' ? `<rect width="200" height="200" fill="${p.base}"/><rect width="200" height="200" fill="url(#${id})" opacity=".35"/>` : '';
  const g = mode === 'styled' ? 'transform="translate(20 22) scale(.8)"' : '';
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(p.name)}"><defs>${defs}</defs>${bgLayer}<g ${g} stroke-linejoin="round">
    <g fill="${p.base}" stroke="${INK}" stroke-width="3">${SHAPES[p.type]}</g>
    <g fill="url(#${id})" stroke="none">${SHAPES[p.type]}</g>
    <g fill="none" stroke="${INK}" stroke-width="3">${SHAPES[p.type]}</g>${details(p)}</g></svg>`;
}
/* A flat decorative motif strip (for craft cards / lookbook) */
function motif(kind, base, a, b) {
  const id = 'mt' + (++uid);
  return `<svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 200 60" aria-hidden="true"><defs>${patDef(kind, id, a, b)}</defs><rect width="200" height="60" fill="${base}"/><rect width="200" height="60" fill="url(#${id})"/></svg>`;
}

/* ---------- State ---------- */
let cart = store.get('rg_cart', []);
let promo = store.get('rg_promo', null);
let wish = store.get('rg_wish', []);
const shop = { cat: 'all', sort: 'featured', price: 'all' };
let pdp = { size: 'M', view: 0 };

const saveCart = () => { store.set('rg_cart', cart); store.set('rg_promo', promo); };
const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
const subtotal = () => cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
const discount = () => (promo && PROMOS[promo] ? Math.round(subtotal() * PROMOS[promo]) : 0);
const shipping = () => (!cart.length || subtotal() - discount() >= FREE_SHIP_MIN ? 0 : SHIP_FEE);
const total = () => subtotal() - discount() + shipping();

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, isErr = false) {
  const t = $('#toast'); t.textContent = msg; t.classList.toggle('err', isErr); t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

/* ---------- Wishlist ---------- */
function toggleWish(id) {
  id = Number(id);
  const on = wish.includes(id);
  wish = on ? wish.filter(x => x !== id) : [...wish, id];
  store.set('rg_wish', wish);
  $('#wishCount').textContent = wish.length; bump($('#wishCount'));
  $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('on', !on));
  toast(on ? 'Removed from wishlist' : 'Saved to wishlist');
  if (parseHash().path === 'wishlist') route();
}

/* ---------- Cart ---------- */
const inCart = id => cart.filter(i => i.id === id).reduce((n, i) => n + i.qty, 0);
function addToCart(id, size = 'M', open = true) {
  const p = byId(id);
  if (!p || p.stock <= 0) { toast('Sorry, this piece is sold out', true); return false; }
  if (inCart(id) >= p.stock) { toast(`Only ${p.stock} available`, true); return false; }
  const line = cart.find(i => i.id === id && i.size === size);
  if (line) line.qty++; else cart.push({ id, size, qty: 1 });
  saveCart(); updateCartUI(); bump($('#cartCount'));
  toast(`${p.name} (${size}) added to bag`);
  if (open) openCart();
  return true;
}
function changeQty(id, size, d) {
  const line = cart.find(i => i.id === id && i.size === size); if (!line) return;
  if (d > 0 && inCart(id) >= byId(id).stock) { toast(`Only ${byId(id).stock} available`, true); return; }
  line.qty += d; if (line.qty <= 0) cart = cart.filter(i => i !== line);
  saveCart(); updateCartUI(); if (parseHash().path === 'checkout') renderSummary();
}
function removeLine(id, size) {
  cart = cart.filter(i => !(i.id === id && i.size === size));
  saveCart(); updateCartUI(); if (parseHash().path === 'checkout') renderSummary();
}
function applyPromo(code) {
  code = (code || '').trim().toUpperCase();
  if (PROMOS[code]) { promo = code; toast(`${code} applied — ${PROMOS[code] * 100}% off`); }
  else { promo = null; toast('That code is not valid', true); }
  saveCart(); updateCartUI(); if (parseHash().path === 'checkout') renderSummary();
}
function updateCartUI() {
  $('#cartCount').textContent = cartCount();
  $('#wishCount').textContent = wish.length;
  const body = $('#drawerBody'), foot = $('#drawerFoot'), meter = $('#shipMeter');
  if (!cart.length) {
    meter.innerHTML = '';
    body.innerHTML = `<div class="empty-state"><h3>Bag is empty</h3><p>Nothing here yet. Let's find your next favourite fit.</p><a href="#/shop" class="btn" data-close>Start shopping</a></div>`;
    foot.style.display = 'none'; return;
  }
  foot.style.display = '';
  const net = subtotal() - discount(), left = Math.max(0, FREE_SHIP_MIN - net);
  meter.innerHTML = left ? `Add <b>${money(left)}</b> more for free shipping<div class="meter"><i style="width:${Math.min(100, net / FREE_SHIP_MIN * 100)}%"></i></div>` : `🎉 You've unlocked <b>free shipping</b><div class="meter"><i style="width:100%"></i></div>`;
  body.innerHTML = cart.map(i => {
    const p = byId(i.id);
    return `<div class="line">
      <div class="line-img" style="background:${p.bg}">${garment(p)}</div>
      <div><h4>${esc(p.name)}</h4><small>Size ${i.size} · ${money(p.price)}</small>
        <div class="qty"><button data-dec="${i.id}|${i.size}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-inc="${i.id}|${i.size}" aria-label="Increase">+</button></div></div>
      <div class="line-right"><span>${money(p.price * i.qty)}</span><button class="remove" data-rm="${i.id}|${i.size}">Remove</button></div></div>`;
  }).join('');
  foot.innerHTML = `
    <div class="sum-row"><span>Subtotal</span><span>${money(subtotal())}</span></div>
    ${promo ? `<div class="sum-row"><span>Code ${promo}</span><span>−${money(discount())}</span></div>` : ''}
    <div class="sum-row"><span>Shipping</span><span>${shipping() ? money(shipping()) : 'Free'}</span></div>
    <div class="sum-row total"><span>Total</span><span>${money(total())}</span></div>
    <a href="#/checkout" class="btn terra block" data-close>Checkout</a>`;
}
function openCart()  { $('#drawer').classList.add('open'); $('#overlay').classList.add('open'); document.body.classList.add('lock'); }
function closeCart() { $('#drawer').classList.remove('open'); $('#overlay').classList.remove('open'); document.body.classList.remove('lock'); }

/* ---------- Search ---------- */
function openSearch() { $('#search').classList.add('open'); document.body.classList.add('lock'); setTimeout(() => $('#searchInput').focus(), 350); renderSearch(''); }
function closeSearch() { $('#search').classList.remove('open'); document.body.classList.remove('lock'); }
function renderSearch(q) {
  q = q.trim().toLowerCase();
  const list = PRODUCTS.filter(p => !q || [p.name, p.type, p.cat, p.craft, p.pat].join(' ').toLowerCase().includes(q)).slice(0, 8);
  $('#searchResults').innerHTML = list.length ? list.map(p => `<a class="sr" href="#/product/${p.id}" data-closesearch>
    <div class="sr-img" style="background:${p.bg}">${garment(p)}</div><div><b>${esc(p.name)}</b><small>${catLabel(p.cat)} · ${p.type}</small></div><span class="price">${money(p.price)}</span></a>`).join('') : `<p class="empty">No matches for “${esc(q)}”. Try “hoodie” or “bandhani”.</p>`;
}

/* ---------- Cards ---------- */
function card(p) {
  return `<article class="card reveal">
    <div class="card-media">
      ${p.stock <= 0 ? '<span class="tag">SOLD OUT</span>' : p.tag ? `<span class="tag ${p.tag === 'SALE' ? 'sale' : ''}">${p.tag}</span>` : ''}
      <a href="#/product/${p.id}" class="card-img" style="background:${p.bg}" data-cursor="VIEW" aria-label="${esc(p.name)}">${garment(p)}</a>
      <button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Add to wishlist">♥</button>
      <button class="quick" data-quick="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Sold out' : 'Quick add · M'}</button>
    </div>
    <div class="card-body"><div><h3>${esc(p.name)}</h3><span class="card-cat">${catLabel(p.cat)} · ${p.type}</span></div>
      <div class="price">${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ''}</div></div>
  </article>`;
}

/* ---------- Views ---------- */
const views = {};

views.home = () => `
<section class="hero" id="hero">
  <div>
    <span class="eyebrow reveal">Autumn–Festive '26 · Ethnic streetwear</span>
    <h1><span class="ln reveal"><span style="--d:.05s">Rooted.</span></span><span class="ln reveal"><span style="--d:.18s"><em>Re</em>mixed.</span></span></h1>
    <p class="hero-sub reveal" style="--d:.35s">Oversized kurtas, bandhani hoodies and kantha bombers. Heritage prints and hand-block craft, cut for the street.</p>
    <div class="hero-cta reveal" style="--d:.5s"><a href="#/shop" class="btn">Shop the drop</a><a href="#/story" class="link-arrow">Our story →</a></div>
  </div>
  <div class="arches" id="arches">
    <svg class="badge-spin" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
      <text><textPath href="#circ" textLength="480" lengthAdjust="spacing">ROOTED ✦ REMIXED ✦ ROOTED ✦ REMIXED ✦</textPath></text></svg>
    <div class="arch a1">${garment(byId(3))}</div>
    <div class="arch a2">${garment(byId(4))}</div>
    <div class="arch a3">${garment(byId(6))}</div>
  </div>
  <div class="hero-scroll"><i></i>Scroll</div>
</section>

<div class="strip"><div class="strip-track">${Array(8).fill('<span>Hand-block</span><i>✦</i><span>Heavyweight</span><i>✦</i><span>Oversized</span><i>✦</i><span>Limited drops</span><i>✦</i>').join('')}</div></div>

<section class="statement">
  <p class="kicker reveal">The Rangawa idea</p>
  <p class="scrub" id="scrub">Rang means colour. We don't dress up tradition, we turn it up. Every piece starts with a craft that took generations to perfect, then gets cut loose, oversized and ready for your city.</p>
</section>

<section class="block">
  <div class="sec-head"><div><span class="label reveal">Collections</span><h2><span class="ln reveal"><span>Pick your <em>rang</em></span></span></h2></div><p class="reveal">Three ways into the world of Rangawa. Mix them freely. The rules are optional.</p></div>
  <div class="collections">
    <a href="#/shop?cat=men" class="coll reveal" data-cursor="SHOP"><div class="coll-arch" style="background:var(--indigo)">${garment(byId(2))}</div><h3>Men <small>4 pieces</small></h3></a>
    <a href="#/shop?cat=women" class="coll reveal" style="--d:.12s" data-cursor="SHOP"><div class="coll-arch" style="background:var(--blush)">${garment(byId(8))}</div><h3>Women <small>4 pieces</small></h3></a>
    <a href="#/shop?cat=unisex" class="coll reveal" style="--d:.24s" data-cursor="SHOP"><div class="coll-arch" style="background:var(--saffron)">${garment(byId(11))}</div><h3>Unisex <small>4 pieces</small></h3></a>
  </div>
</section>

<section class="drop" id="drop">
  <div>
    <span class="label reveal">Drop 03 · Limited run</span>
    <h2><span class="ln reveal"><span>Monsoon</span></span><span class="ln reveal"><span style="--d:.12s"><em style="color:var(--saffron)">Maharani</em></span></span></h2>
    <p class="reveal">A capsule of 40 pieces per style in indigo, saffron and terracotta. When it's gone, it's gone.</p>
    <div class="timer reveal" id="timer"><div><b id="cd-d">00</b><span>Days</span></div><div><b id="cd-h">00</b><span>Hours</span></div><div><b id="cd-m">00</b><span>Mins</span></div><div><b id="cd-s">00</b><span>Secs</span></div></div>
    <a href="#/shop?cat=new" class="btn light reveal">Preview the drop</a>
  </div>
  <div class="drop-art reveal"><div class="arch-big">${garment(byId(9))}</div></div>
</section>

<section class="block">
  <div class="sec-head"><div><span class="label reveal">Bestsellers</span><h2><span class="ln reveal"><span>Most <em>loved</em></span></span></h2></div><a href="#/shop" class="link-arrow reveal">View all →</a></div>
  <div class="rail" id="rail">${[3, 1, 6, 4, 8, 2].map(i => card(byId(i))).join('')}</div>
</section>

<section class="block craft">
  <div class="sec-head"><div><span class="label reveal">The craft</span><h2><span class="ln reveal"><span>Made <em>slowly</em></span></span></h2></div><p class="reveal">Small batches and real hands. Three steps from the loom to your wardrobe.</p></div>
  <div class="craft-grid">
    <div class="step reveal"><div class="num">01</div><h3>Block &amp; print</h3><p>Hand-carved wooden blocks stamp each pattern onto heavyweight cotton, one repeat at a time.</p><div class="motif">${motif('buta', '#b4492b', '#f3ede2', '#d8a03a')}</div></div>
    <div class="step reveal" style="--d:.12s"><div class="num">02</div><h3>Dye &amp; resist</h3><p>Indigo vats, bandhani ties and mud-resist. Every colour is a little different, as it should be.</p><div class="motif">${motif('bandhani', '#d8a03a', '#b4492b', '#171310')}</div></div>
    <div class="step reveal" style="--d:.24s"><div class="num">03</div><h3>Cut for the street</h3><p>Then we break the rules: oversized boxy cuts, drop shoulders and utility details. Heritage, remixed.</p><div class="motif">${motif('kantha', '#5f6b4a', '#f3ede2', '#d8a03a')}</div></div>
  </div>
</section>

<section class="block">
  <div class="sec-head"><div><span class="label reveal">Lookbook</span><h2><span class="ln reveal"><span>Worn <em>loud</em></span></span></h2></div><p class="reveal">Drag to explore. Textures, prints and moods from the new season.</p></div>
  <div class="rail" id="rail2">
    ${[['ajrakh', '#2b3a67', '#f3ede2', '#b4492b', 'Indigo hour', 'Ajrakh geometry on a boxy shirt.'], ['bandhani', '#d8a03a', '#b4492b', '#171310', 'Dot by dot', 'Tie-dye that is never the same twice.'], ['mandala', '#b4492b', '#d8a03a', '#f3ede2', 'Mirror & marigold', 'Shisha work meets the festival season.'], ['kantha', '#5f6b4a', '#f3ede2', '#d8a03a', 'Stitched stories', 'Running stitches, quilted for winter.'], ['chevron', '#171310', '#d8a03a', '#b4492b', 'After dark', 'Gold chevrons on night-black nylon.']]
      .map(([k, b, a, c, t, d], n) => `<div class="look reveal" style="--d:${n * .08}s"><div class="look-art">${motif(k, b, a, c).replace('viewBox="0 0 200 60"', 'viewBox="0 0 200 270"').replace(/height="60"/g, 'height="270"')}<div class="cap">${t}</div></div><p>${d}</p></div>`).join('')}
  </div>
</section>

<section class="quotes">
  <span class="label reveal" style="color:var(--saffron)">Kind words</span>
  <div class="quote-stage" id="quotes">${QUOTES.map((q, i) => `<div class="quote ${i === 0 ? 'on' : ''}"><p>“${q[0]}”</p><cite>${q[1]}</cite></div>`).join('')}</div>
  <div class="dots" id="qdots">${QUOTES.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-q="${i}" aria-label="Quote ${i + 1}"></button>`).join('')}</div>
</section>`;

views.shop = () => `
<section class="page-head"><span class="label reveal">The collection</span><h1><span class="ln reveal"><span id="shopTitle">All <em>pieces</em></span></span></h1><p class="reveal" id="shopCount"></p></section>
<div class="controls">
  <div class="chips" id="chips">${[['all', 'All'], ['men', 'Men'], ['women', 'Women'], ['unisex', 'Unisex'], ['new', 'New'], ['limited', 'Limited'], ['sale', 'Sale']].map(([k, l]) => `<button class="chip" data-chip="${k}">${l}</button>`).join('')}</div>
  <div class="selects">
    <select id="priceSel" aria-label="Price range"><option value="all">Any price</option><option value="u2500">Under ₹2,500</option><option value="m">₹2,500 – ₹4,000</option><option value="o4000">Over ₹4,000</option></select>
    <select id="sortSel" aria-label="Sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A–Z</option></select>
  </div>
</div>
<section class="block" style="padding-top:3rem"><div class="grid" id="grid"></div></section>`;

function renderGrid() {
  const g = $('#grid'); if (!g) return;
  let list = PRODUCTS.filter(p => shop.cat === 'all' ? true : shop.cat === 'new' ? p.tag === 'NEW' : shop.cat === 'limited' ? p.tag === 'LIMITED' : shop.cat === 'sale' ? !!p.old : p.cat === shop.cat);
  list = list.filter(p => shop.price === 'all' ? true : shop.price === 'u2500' ? p.price < 2500 : shop.price === 'm' ? p.price >= 2500 && p.price <= 4000 : p.price > 4000);
  if (shop.sort === 'low') list.sort((a, b) => a.price - b.price);
  if (shop.sort === 'high') list.sort((a, b) => b.price - a.price);
  if (shop.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  g.innerHTML = list.length ? list.map(card).join('') : '<div class="empty"><h3 style="font-size:2rem">Nothing here yet</h3><p>Try another filter.</p></div>';
  $$('#chips .chip').forEach(c => c.classList.toggle('on', c.dataset.chip === shop.cat));
  $('#sortSel').value = shop.sort; $('#priceSel').value = shop.price;
  $('#shopCount').textContent = `${list.length} piece${list.length === 1 ? '' : 's'} · free shipping over ${money(FREE_SHIP_MIN)}`;
  const titles = { all: 'All <em>pieces</em>', men: 'For <em>him</em>', women: 'For <em>her</em>', unisex: '<em>Unisex</em> fits', new: 'New <em>drop</em>', limited: '<em>Limited</em> runs', sale: 'The <em>sale</em>' };
  $('#shopTitle').innerHTML = titles[shop.cat];
  observeReveals();
}

views.product = id => {
  const p = byId(id); if (!p) return views.home();
  pdp = { size: 'M', view: 0 };
  const rel = PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.type === p.type)).slice(0, 4);
  return `
  <div class="crumbs"><a href="#/">Home</a> / <a href="#/shop?cat=${p.cat}">${catLabel(p.cat)}</a> / ${esc(p.name)}</div>
  <section class="pdp">
    <div class="gallery">
      <div class="thumbs" id="thumbs">${[0, 1, 2].map(i => `<button class="thumb ${i === 0 ? 'on' : ''}" data-view="${i}" style="background:${p.bg}" aria-label="View ${i + 1}">${garment(p, ['main', 'swatch', 'styled'][i])}</button>`).join('')}</div>
      <div class="main-view" id="mainView" style="background:${p.bg}">${garment(p)}</div>
    </div>
    <div class="pdp-info">
      <span class="label">${catLabel(p.cat)} · ${p.type}${p.tag ? ' · ' + p.tag : ''}</span>
      <h1>${esc(p.name)}</h1>
      <div class="price">${money(p.price)}${p.old ? `<s>${money(p.old)}</s>` : ''}</div>
      <div class="stars">★★★★★<small>4.8 · 126 reviews</small></div>
      <p class="desc">${esc(p.desc)}</p>
      <div class="craft-note">✦ <b>Craft:</b> ${esc(p.craft)}</div>
      <div class="mini-label"><span>Size</span><a data-acc="size">Size guide</a></div>
      <div class="sizes" id="sizes">${SIZES.map(s => `<button class="size ${s === 'M' ? 'on' : ''}" data-psize="${s}">${s}</button>`).join('')}</div>
      <div class="pdp-actions"><button class="btn block" data-addpdp="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Sold out' : 'Add to bag'}</button><button class="heart ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Wishlist">♥</button></div>
      <button class="btn ghost block" data-buynow="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>Buy it now</button>
      ${p.stock > 0 && p.stock <= 6 ? `<p class="stock">Only ${p.stock} left in this drop</p>` : ''}
      <div class="pin-check"><input id="pinInput" inputmode="numeric" maxlength="6" placeholder="Enter PIN code" aria-label="PIN code"><button id="pinBtn" type="button">Check</button></div>
      <div class="pin-msg" id="pinMsg"></div>
      <div class="acc" id="acc">
        <div class="acc-item"><button>Details &amp; fabric</button><div class="acc-body"><div><ul><li>Heavyweight, pre-washed cotton</li><li>Oversized fit — size down for a regular fit</li><li>Cold hand wash, dry in shade</li><li>Natural colour variation is part of the craft</li></ul></div></div></div>
        <div class="acc-item" id="accSize"><button>Size guide (inches)</button><div class="acc-body"><div><table><tr><th>Size</th><th>Chest</th><th>Length</th></tr><tr><td>XS</td><td>40</td><td>26</td></tr><tr><td>S</td><td>42</td><td>27</td></tr><tr><td>M</td><td>44</td><td>28</td></tr><tr><td>L</td><td>46</td><td>29</td></tr><tr><td>XL</td><td>48</td><td>30</td></tr></table></div></div></div>
        <div class="acc-item"><button>Shipping &amp; returns</button><div class="acc-body"><div>Dispatch in 48 hours. Delivery in 3–6 working days. Free shipping over ${money(FREE_SHIP_MIN)}. Easy 7-day returns on unworn pieces.</div></div></div>
      </div>
    </div>
  </section>
  <section class="block" style="padding-top:2rem"><div class="sec-head"><h2 style="font-size:clamp(2.2rem,5vw,4rem)">Style it with</h2></div><div class="grid">${rel.map(card).join('')}</div></section>`;
};

views.wishlist = () => `
<section class="page-head"><span class="label">Saved for later</span><h1><span class="ln reveal"><span>Your <em>wishlist</em></span></span></h1></section>
<section class="block" style="padding-top:3rem"><div class="grid">${wish.length ? wish.map(id => card(byId(id))).join('') : `<div class="wish-empty"><h3>Nothing saved yet</h3><p style="color:var(--muted);margin-bottom:1.4rem">Tap the heart on anything you love.</p><a href="#/shop" class="btn">Browse the collection</a></div>`}</div></section>`;

views.story = () => `
<section class="page-head story-hero"><span class="label reveal">Our story</span><h1><span class="ln reveal"><span>Heritage,</span></span><span class="ln reveal"><span style="--d:.12s"><em>remixed.</em></span></span></h1><p class="reveal" style="--d:.3s">Rangawa began with one question: why does tradition have to stay in the wardrobe for weddings only?</p></section>
<section class="manifesto">
  <div>
    <span class="label reveal">Manifesto</span>
    <h2 class="reveal" style="font-size:clamp(2.4rem,5vw,4.4rem)">Rang is not <em>decoration.</em><br>It's identity.</h2>
    <p class="reveal">We work with block printers, bandhani dyers and embroiderers, then hand their craft to designers who think in oversized silhouettes, heavy cotton and utility pockets. The result is clothing that carries a thousand years of craft and still looks right next to your sneakers.</p>
    <p class="reveal">Every drop is small by design. No overproduction, no seasonal discounting circus, just pieces made to be worn until they're soft.</p>
    <div class="stats reveal"><div class="stat"><b data-count="12">0</b><span>Artisan clusters</span></div><div class="stat"><b data-count="40">0</b><span>Pieces per style</span></div><div class="stat"><b data-count="100" data-suffix="%">0</b><span>Pre-washed cotton</span></div></div>
  </div>
  <div class="arch-big reveal">${garment(byId(10))}</div>
</section>
<section class="strip"><div class="strip-track">${Array(8).fill('<span>Made with rang</span><i>✦</i><span>Rooted in craft</span><i>✦</i>').join('')}</div></section>
<section class="block" style="text-align:center"><h2 class="reveal" style="font-size:clamp(2.6rem,7vw,6rem)">Ready to <em>wear it loud?</em></h2><div style="margin-top:2rem" class="reveal"><a href="#/shop" class="btn">Shop the collection</a></div></section>`;

views.contact = () => `
<section class="page-head"><span class="label reveal">Contact</span><h1><span class="ln reveal"><span>Say <em>namaste</em></span></span></h1><p class="reveal">Questions about fit, orders or collaborations? We reply within a day.</p></section>
<section class="two-col">
  <div class="panel reveal"><h3>Send us a note</h3>
    <form class="form" id="contactForm" novalidate>
      <div class="field"><label>Name</label><input name="name"><span class="err-msg">Please enter your name</span></div>
      <div class="field"><label>Email</label><input name="email" type="email"><span class="err-msg">Enter a valid email</span></div>
      <div class="field"><label>Message</label><textarea name="msg" rows="5"></textarea><span class="err-msg">Write us a few words</span></div>
      <button class="btn block" type="submit">Send message</button>
    </form></div>
  <div class="reveal">
    <h3 style="font-size:2.2rem;margin-bottom:1rem">Studio</h3>
    <p style="color:var(--muted)">Rangawa Studio, Road No. 36<br>Jubilee Hills, Hyderabad 500033</p>
    <p style="color:var(--muted);margin:1rem 0">hello@rangawa.example · +91 98765 43210<br>Mon–Sat, 10am–7pm IST</p>
    <div class="faq acc" id="acc">
      <div class="acc-item"><button>How long does delivery take?</button><div class="acc-body"><div>Orders dispatch within 48 hours and arrive in 3–6 working days across India.</div></div></div>
      <div class="acc-item"><button>What is your return policy?</button><div class="acc-body"><div>7-day returns on unworn pieces with tags. Limited-drop items are exchange-only.</div></div></div>
      <div class="acc-item"><button>Is the sizing oversized?</button><div class="acc-body"><div>Yes. Most pieces are cut boxy and oversized. Size down for a regular fit.</div></div></div>
    </div>
  </div>
</section>`;

views.checkout = () => {
  if (!cart.length) return `<section class="page-head"><h1>Bag is <em>empty</em></h1><p>Add something before checking out.</p><div style="margin-top:1.6rem"><a href="#/shop" class="btn">Go shopping</a></div></section>`;
  const u = API.user || {}, online = !!API.cfg.razorpay_key;
  return `
  <section class="page-head" style="padding-bottom:2rem"><h1 style="font-size:clamp(3rem,9vw,7rem)">Check<em>out</em></h1></section>
  <form class="checkout" id="checkoutForm" novalidate>
    <div>
      <div class="panel"><h3>1 · Delivery</h3>
        <div class="form cols">
          <div class="field"><label>Full name</label><input name="name" autocomplete="name" value="${esc(u.name || '')}"><span class="err-msg">Enter your full name</span></div>
          <div class="field"><label>Email</label><input name="email" type="email" autocomplete="email" value="${esc(u.email || '')}"><span class="err-msg">Enter a valid email</span></div>
          <div class="field"><label>Mobile</label><input name="phone" inputmode="numeric" maxlength="10" autocomplete="tel"><span class="err-msg">Enter a 10-digit mobile number</span></div>
          <div class="field"><label>PIN code</label><input name="pin" inputmode="numeric" maxlength="6"><span class="err-msg">Enter a 6-digit PIN code</span></div>
          <div class="field full"><label>Address</label><input name="address" autocomplete="street-address"><span class="err-msg">Enter your address</span></div>
          <div class="field"><label>City</label><input name="city"><span class="err-msg">Enter your city</span></div>
          <div class="field"><label>State</label><input name="state"><span class="err-msg">Enter your state</span></div>
        </div></div>
      <div class="panel"><h3>2 · Payment</h3>
        <div class="pay-methods ${online ? 'two' : 'one'}">
          ${online ? '<div class="pay-opt"><input type="radio" name="pay" id="pOnline" value="online" checked><label for="pOnline">Pay online<small>UPI · Card · Netbanking</small></label></div>' : ''}
          <div class="pay-opt"><input type="radio" name="pay" id="pCod" value="cod" ${online ? '' : 'checked'}><label for="pCod">Cash on delivery</label></div>
        </div>
        <p class="secure">${online ? '🔒 You enter card or UPI details in Razorpay\'s secure window. They never touch our servers.' : 'Pay in cash when your order arrives.'}</p>
      </div>
    </div>
    <aside class="panel sticky"><h3>Order summary</h3><div id="summary"></div>
      <div class="promo-row"><input id="promoInput" placeholder="Promo code" value="${promo || ''}" aria-label="Promo code"><button type="button" id="promoBtn">Apply</button></div>
      <button class="btn terra block" type="submit" id="payBtn">Place order</button>
    </aside>
  </form>`;
};
function renderSummary() {
  const s = $('#summary'); if (!s) return;
  if (!cart.length) { route(); return; }
  s.innerHTML = cart.map(i => { const p = byId(i.id); return `<div class="summary-line"><span>${esc(p.name)} <small>(${i.size}) × ${i.qty}</small></span><span>${money(p.price * i.qty)}</span></div>`; }).join('') +
    `<div class="summary-line"><span>Subtotal</span><span>${money(subtotal())}</span></div>` +
    (promo ? `<div class="summary-line"><span>Code ${promo}</span><span>−${money(discount())}</span></div>` : '') +
    `<div class="summary-line"><span>Shipping</span><span>${shipping() ? money(shipping()) : 'Free'}</span></div>` +
    `<div class="summary-line total"><span>Total</span><span>${money(total())}</span></div>`;
  const b = $('#payBtn'); if (b && !b.disabled) b.textContent = `Place order · ${money(total())}`;
}

views.success = () => {
  let o = null; try { o = JSON.parse(sessionStorage.getItem('rg_order') || 'null'); } catch (e) {}
  if (!o) return `<section class="page-head"><h1>No recent <em>order</em></h1><div style="margin-top:1.6rem"><a href="#/shop" class="btn">Shop now</a></div></section>`;
  return `<section class="success">
    <div class="seal">✓</div>
    <h1><span class="ln reveal"><span>Dhanyavaad,</span></span><span class="ln reveal"><span style="--d:.1s"><em>${esc(o.name)}!</em></span></span></h1>
    <div class="order-id">${o.id}</div>
    <p style="color:var(--muted)">Your order is confirmed. A receipt is on its way to <b style="color:var(--ink)">${esc(o.email)}</b>.<br>Payment: <b style="color:var(--ink)">${o.pay === 'cod' ? 'Cash on delivery' : 'Paid online'}</b> · Total <b style="color:var(--ink)">${money(o.total)}</b> · Arriving by <b style="color:var(--ink)">${o.eta}</b></p>
    <div class="tracker"><div class="tstep done"><i></i>Confirmed</div><div class="tstep"><i></i>Packed</div><div class="tstep"><i></i>Shipped</div><div class="tstep"><i></i>Delivered</div></div>
    <a href="#/shop" class="btn">Keep shopping</a>
  </section>`;
};

views.account = () => {
  if (!API.ok) return `<section class="page-head"><span class="label">Account</span><h1>Your <em>account</em></h1><p>Accounts and order history need the Rangawa server. Start the backend (see README) and reload this page.</p></section>`;
  if (!API.user) return `
  <section class="page-head"><span class="label reveal">Welcome</span><h1><span class="ln reveal"><span>Your <em>account</em></span></span></h1><p class="reveal">Sign in to see your orders and check out faster.</p></section>
  <section class="two-col">
    <div class="panel reveal">
      <div class="auth-tabs"><button class="chip on" data-authtab="loginForm">Sign in</button><button class="chip" data-authtab="registerForm">Create account</button></div>
      <form class="form auth-form on" id="loginForm" novalidate>
        <div class="field"><label>Email</label><input name="email" type="email" autocomplete="email"></div>
        <div class="field"><label>Password</label><input name="password" type="password" autocomplete="current-password"></div>
        <button class="btn block" type="submit">Sign in</button>
      </form>
      <form class="form auth-form" id="registerForm" novalidate>
        <div class="field"><label>Full name</label><input name="name" autocomplete="name"></div>
        <div class="field"><label>Email</label><input name="email" type="email" autocomplete="email"></div>
        <div class="field"><label>Password (8+ characters)</label><input name="password" type="password" autocomplete="new-password"></div>
        <button class="btn block" type="submit">Create account</button>
      </form>
    </div>
    <div class="reveal"><h3 style="font-size:2.2rem;margin-bottom:1rem">Why sign in?</h3><p style="color:var(--muted)">Track every order and check out faster. Guest checkout always works too.</p></div>
  </section>`;
  const u = API.user;
  return `
  <section class="page-head"><span class="label">Hello</span><h1><span class="ln reveal"><span>${esc(u.name.split(' ')[0])}<em>.</em></span></span></h1><p>${esc(u.email)}</p>
    <div style="margin-top:1.4rem;display:flex;gap:.8rem;flex-wrap:wrap"><button class="btn ghost" data-logout>Sign out</button>${u.is_admin ? '<a class="btn terra" href="/admin">Admin dashboard</a>' : ''}</div></section>
  <section class="block" style="padding-top:3rem"><h2 style="font-size:clamp(2rem,4vw,3.2rem);margin-bottom:1.6rem">Your orders</h2><div id="orders"><p style="color:var(--muted)">Loading…</p></div></section>`;
};
async function bindAccount() {
  const box = $('#orders'); if (!box) return;
  try {
    const list = await API.get('/api/orders');
    box.innerHTML = list.length ? list.map(o => `<div class="order-card"><div class="oc-head"><b>${esc(o.number)}</b><span class="status s-${esc(o.status)}">${esc(o.status.replace(/_/g, ' '))}</span><span>${new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span><b>${money(o.total)}</b></div><p class="oc-items">${o.items.map(i => `${esc(i.name)} (${esc(i.size)}) × ${i.qty}`).join(' · ')}</p></div>`).join('')
      : '<p style="color:var(--muted)">No orders yet. <a href="#/shop" class="link-arrow">Start shopping</a></p>';
  } catch (e) { box.innerHTML = `<p style="color:var(--terra)">${esc(e.message)}</p>`; }
}

views.policies = () => `
<section class="page-head"><span class="label reveal">Good to know</span><h1><span class="ln reveal"><span>The <em>fine print</em></span></span></h1><p class="reveal">Plain-language policies. Template text: have it reviewed before you go live.</p></section>
<section class="block" style="padding-top:3rem;max-width:880px">
  <div class="acc" id="acc">
    <div class="acc-item open"><button>Shipping policy</button><div class="acc-body" style="max-height:600px"><div>Orders dispatch within 48 hours. Delivery takes 3–6 working days across India. Shipping is free over ${money(FREE_SHIP_MIN)}; otherwise ${money(SHIP_FEE)}.</div></div></div>
    <div class="acc-item"><button>Returns, refunds &amp; cancellation</button><div class="acc-body"><div>Unworn pieces with tags can be returned within 7 days of delivery. Refunds go to the original payment method within 5–7 working days of us receiving the return. Orders can be cancelled before they ship. Limited-drop items are exchange-only.</div></div></div>
    <div class="acc-item"><button>Privacy policy</button><div class="acc-body"><div>We collect your name, contact details and delivery address only to fulfil orders and support you. We never store card or UPI details: payments are handled by Razorpay. We do not sell your data. Email us to access or delete your data.</div></div></div>
    <div class="acc-item"><button>Terms of use</button><div class="acc-body"><div>Prices are in INR and include applicable taxes. Colours may vary slightly between screens and hand-crafted pieces. We may cancel orders affected by pricing or stock errors and will refund any payment in full.</div></div></div>
  </div>
  <p style="margin-top:2rem;color:var(--muted)">Questions? <a class="link-arrow" href="#/contact">Contact us</a></p>
</section>`;

/* ---------- Router ---------- */
let cdTimer, qTimer;
function parseHash() {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?');
  const parts = (path || '').split('/');
  return { path: parts[0] || 'home', arg: parts[1], params: new URLSearchParams(qs || '') };
}
function route() {
  const { path, arg, params } = parseHash();
  const name = views[path] ? path : 'home';
  clearInterval(cdTimer); clearInterval(qTimer);
  $('#app').innerHTML = views[name](arg);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  closeCart(); closeSearch(); $('#nav').classList.remove('open'); $('#burger').classList.remove('open'); document.body.classList.remove('lock');
  let active = name;
  if (name === 'shop') {
    shop.cat = params.get('cat') || 'all'; shop.price = 'all';
    active = shop.cat === 'men' ? 'men' : shop.cat === 'women' ? 'women' : 'shop';
    renderGrid();
  }
  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === active));
  if (name === 'home') { startCountdown(); startQuotes(); prepScrub(); bindHero(); }
  if (name === 'story') countUps();
  if (name === 'account') bindAccount();
  if (name === 'checkout' && cart.length) { renderSummary(); bindCheckout(); }
  if (name === 'success') petals();
  if (name === 'product') { const a = $('#acc'); if (a) a.dataset.ready = 1; }
  initRails(); observeReveals(); onScroll();
  const titles = { home: 'Ethnic Streetwear, Reimagined', shop: 'Shop', account: 'Account', policies: 'Policies', product: (byId(arg) || {}).name || 'Product', wishlist: 'Wishlist', story: 'Our story', contact: 'Contact', checkout: 'Checkout', success: 'Order confirmed' };
  document.title = 'RANGAWA — ' + titles[name];
}

/* ---------- Effects ---------- */
let io;
function observeReveals() {
  if (!document.body.classList.contains('loaded')) return;
  if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(e => e.classList.add('in')); return; }
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal:not(.in)').forEach(e => io.observe(e));
}
function startCountdown() {
  let target = store.get('rg_drop', 0);
  if (!target || target < Date.now()) { target = Date.now() + (6 * 24 + 7) * 3600e3; store.set('rg_drop', target); }
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
    [['d', d], ['h', h], ['m', m], ['s', s]].forEach(([k, v]) => { const el = $('#cd-' + k); if (el) el.textContent = String(v).padStart(2, '0'); });
  };
  tick(); cdTimer = setInterval(tick, 1000);
}
function startQuotes() {
  let i = 0;
  const show = n => { i = n; $$('#quotes .quote').forEach((q, k) => q.classList.toggle('on', k === n)); $$('#qdots button').forEach((b, k) => b.classList.toggle('on', k === n)); };
  qTimer = setInterval(() => show((i + 1) % QUOTES.length), 5500);
  $$('#qdots button').forEach(b => b.addEventListener('click', () => show(+b.dataset.q)));
}
function prepScrub() {
  const el = $('#scrub'); if (!el) return;
  el.innerHTML = el.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
}
function countUps() {
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    const run = () => { const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    if (!('IntersectionObserver' in window)) return run();
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { run(); o.disconnect(); } }); o.observe(el);
  });
}
function petals() {
  const cols = ['#b4492b', '#d8a03a', '#5f6b4a', '#2b3a67', '#ebcfbe'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('i'); c.className = 'petal';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length];
    c.style.animationDuration = 2.4 + Math.random() * 2.6 + 's'; c.style.animationDelay = Math.random() * .8 + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 6500);
  }
}
function initRails() {
  $$('.rail').forEach(r => {
    let down = false, sx = 0, sl = 0, moved = 0;
    r.addEventListener('mousedown', e => { down = true; moved = 0; sx = e.pageX; sl = r.scrollLeft; });
    window.addEventListener('mouseup', () => { down = false; r.classList.remove('drag'); });
    r.addEventListener('mousemove', e => { if (!down) return; const dx = e.pageX - sx; moved = Math.abs(dx); if (moved > 4) r.classList.add('drag'); r.scrollLeft = sl - dx; });
    r.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
}
function bindHero() {
  const h = $('#hero'), a = $('#arches'); if (!h || !a) return;
  h.addEventListener('mousemove', e => { const r = h.getBoundingClientRect(); a.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2); a.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2); });
}

/* Scroll handling: progress bar, header hide, scrubbed statement */
let lastY = 0, ticking = false;
function onScroll() {
  const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max > 0 ? y / max * 100 : 0) + '%';
  const hd = $('#header'); hd.classList.toggle('hide', y > lastY && y > 240); lastY = y;
  const sc = $('#scrub');
  if (sc) {
    const r = sc.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const ws = $$('.w', sc), n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* Custom cursor (fine pointers only) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  document.body.classList.add('has-cursor');
  const cur = $('#cursor'), lab = $('#cursorLabel'); let cx = 0, cy = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop() { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.addEventListener('mouseover', e => {
    const lbl = e.target.closest('[data-cursor]'), hov = e.target.closest('a,button,select,input,.chip');
    cur.classList.toggle('label', !!lbl); lab.textContent = lbl ? lbl.dataset.cursor : '';
    cur.classList.toggle('hover', !!hov && !lbl);
  });
}

/* Magnetic buttons */
document.addEventListener('mousemove', e => {
  const b = e.target.closest && e.target.closest('.btn:not(.block)'); if (!b) return;
  const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`;
});
document.addEventListener('mouseout', e => { const b = e.target.closest && e.target.closest('.btn'); if (b) b.style.transform = ''; });

/* ---------- Forms ---------- */
const setInvalid = (input, bad) => { input.closest('.field').classList.toggle('invalid', bad); return !bad; };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function finishOrder(o, cust, pay) {
  try { sessionStorage.setItem('rg_order', JSON.stringify({ id: o.number, name: cust.name.split(' ')[0], email: cust.email, pay, total: o.total, eta: o.eta })); } catch (e) {}
  cart = []; promo = null; saveCart(); updateCartUI();
  loadProducts().catch(() => {});            // stock changed: refresh quietly
  location.hash = '#/success';
}
function loadRzp() {
  return new Promise((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = res; s.onerror = () => rej(new Error('Could not load the payment window. Check your connection.'));
    document.head.appendChild(s);
  });
}
async function payOnline(res, cust, reset) {
  await loadRzp();
  let paid = false;
  const rz = new window.Razorpay({
    key: res.razorpay.key, amount: res.razorpay.amount, currency: 'INR', order_id: res.razorpay.order_id,
    name: 'Rangawa', description: 'Order ' + res.order.number, theme: { color: '#b4492b' },
    prefill: { name: cust.name, email: cust.email, contact: cust.phone },
    handler: async r => {
      paid = true;
      try {
        const v = await API.post('/api/payments/verify', { order_number: res.order.number, razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature });
        finishOrder(v.order, cust, 'online');
      } catch (er) { toast(er.message + ' If money was deducted, contact us with order ' + res.order.number, true); reset(); }
    },
    modal: { ondismiss: () => { if (paid) return; API.post('/api/payments/cancel', { order_number: res.order.number }).catch(() => {}); toast('Payment cancelled. Your bag is still here.', true); reset(); } }
  });
  rz.on('payment.failed', r => toast((r.error && r.error.description) || 'Payment failed', true));
  rz.open();
}

function bindCheckout() {
  const form = $('#checkoutForm'), f = n => form.elements[n];
  ['phone', 'pin'].forEach(n => f(n).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); }));
  $$('input', form).forEach(i => i.addEventListener('input', () => { const fl = i.closest('.field'); if (fl) fl.classList.remove('invalid'); }));
  $('#promoBtn').addEventListener('click', () => applyPromo($('#promoInput').value));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const pay = form.elements.pay.value; let ok = true;
    ['name', 'address', 'city', 'state'].forEach(n => { ok = setInvalid(f(n), f(n).value.trim().length < 2) && ok; });
    ok = setInvalid(f('email'), !EMAIL.test(f('email').value.trim())) && ok;
    ok = setInvalid(f('phone'), !/^[6-9]\d{9}$/.test(f('phone').value)) && ok;
    ok = setInvalid(f('pin'), !/^\d{6}$/.test(f('pin').value)) && ok;
    if (!ok) { toast('Please fix the highlighted fields', true); const bad = $('.field.invalid input', form); if (bad) bad.focus(); return; }

    const cust = { name: f('name').value.trim(), email: f('email').value.trim(), phone: f('phone').value, address: f('address').value.trim(), city: f('city').value.trim(), state: f('state').value.trim(), pin: f('pin').value };
    const btn = $('#payBtn'); btn.disabled = true; btn.textContent = 'Processing…';
    const reset = () => { btn.disabled = false; renderSummary(); };

    if (!API.ok) {   // no server running: demo-only order so the site still works when opened as a plain file
      setTimeout(() => finishOrder({ number: 'RG-' + Math.random().toString(36).slice(2, 8).toUpperCase(), total: total(), eta: new Date(Date.now() + 5 * 864e5).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }, cust, 'cod'), 900);
      return;
    }
    try {
      const res = await API.post('/api/orders', { items: cart.map(i => ({ id: i.id, size: i.size, qty: i.qty })), promo, payment: pay, customer: cust });
      if (pay === 'cod') return finishOrder(res.order, cust, 'cod');
      await payOnline(res, cust, reset);
    } catch (er) {
      if (er.fields) Object.keys(er.fields).forEach(k => f(k) && setInvalid(f(k), true));
      if (er.status === 409) loadProducts().catch(() => {});    // somebody bought the last piece
      toast(er.message, true); reset();
    }
  });
}

/* ---------- Global events ---------- */
document.addEventListener('click', e => {
  const t = e.target, q = s => t.closest(s);
  let el;
  if ((el = q('[data-quick]')))   { addToCart(+el.dataset.quick, 'M'); return; }
  if ((el = q('[data-authtab]'))) { $$('[data-authtab]').forEach(b => b.classList.toggle('on', b === el)); $$('.auth-form').forEach(fm => fm.classList.toggle('on', fm.id === el.dataset.authtab)); return; }
  if (q('[data-logout]'))         { API.post('/api/auth/logout', {}).finally(() => { API.user = null; toast('Signed out'); route(); }); return; }
  if ((el = q('[data-wish]')))    { toggleWish(el.dataset.wish); return; }
  if ((el = q('[data-chip]')))    { shop.cat = el.dataset.chip; history.replaceState(null, '', '#/shop' + (shop.cat === 'all' ? '' : '?cat=' + shop.cat)); renderGrid(); return; }
  if ((el = q('[data-view]')))    { pdp.view = +el.dataset.view; const p = byId(parseHash().arg); const mv = $('#mainView'); mv.className = 'main-view' + (pdp.view === 1 ? ' swatch' : ''); mv.innerHTML = garment(p, ['main', 'swatch', 'styled'][pdp.view]); $$('.thumb').forEach((b, i) => b.classList.toggle('on', i === pdp.view)); return; }
  if ((el = q('[data-psize]')))   { pdp.size = el.dataset.psize; $$('.size').forEach(b => b.classList.toggle('on', b.dataset.psize === pdp.size)); return; }
  if ((el = q('[data-addpdp]')))  { addToCart(+el.dataset.addpdp, pdp.size); return; }
  if ((el = q('[data-buynow]')))  { if (addToCart(+el.dataset.buynow, pdp.size, false)) location.hash = '#/checkout'; return; }
  if (q('[data-acc="size"]'))     { const it = $('#accSize'); it.classList.add('open'); const b = $('.acc-body', it); b.style.maxHeight = b.scrollHeight + 'px'; it.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if ((el = q('.acc-item > button'))) { const it = el.parentElement, b = $('.acc-body', it), open = it.classList.toggle('open'); b.style.maxHeight = open ? b.scrollHeight + 'px' : 0; return; }
  if (q('#pinBtn'))               { const v = $('#pinInput').value.trim(), m = $('#pinMsg'); m.style.color = /^\d{6}$/.test(v) ? '' : 'var(--terra)'; m.textContent = /^\d{6}$/.test(v) ? `✓ Delivery to ${v} in 3–6 working days` : 'Enter a valid 6-digit PIN code'; return; }
  if ((el = q('[data-inc]')))     { const [id, s] = el.dataset.inc.split('|'); changeQty(+id, s, 1); return; }
  if ((el = q('[data-dec]')))     { const [id, s] = el.dataset.dec.split('|'); changeQty(+id, s, -1); return; }
  if ((el = q('[data-rm]')))      { const [id, s] = el.dataset.rm.split('|'); removeLine(+id, s); return; }
  if (q('[data-close]'))          { closeCart(); return; }
  if (q('[data-closesearch]'))    { closeSearch(); return; }
  if (q('#cartBtn'))              { openCart(); return; }
  if (q('#closeCart') || t.id === 'overlay') { closeCart(); return; }
  if (q('#searchBtn'))            { openSearch(); return; }
  if (q('#closeSearch'))          { closeSearch(); return; }
  if (q('#burger'))               { const o = $('#nav').classList.toggle('open'); $('#burger').classList.toggle('open', o); document.body.classList.toggle('lock', o); return; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'sortSel') { shop.sort = e.target.value; renderGrid(); }
  if (e.target.id === 'priceSel') { shop.price = e.target.value; renderGrid(); }
});
document.addEventListener('input', e => { if (e.target.id === 'searchInput') renderSearch(e.target.value); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeSearch(); } });
document.addEventListener('submit', e => {
  if (e.target.id === 'newsForm') {
    e.preventDefault(); const form = e.target, em = form.elements[0].value;
    (API.ok ? API.post('/api/newsletter', { email: em }) : Promise.resolve()).then(() => { toast('Welcome to the circle 🌿'); form.reset(); }).catch(er => toast(er.message, true));
  }
  if (e.target.id === 'loginForm' || e.target.id === 'registerForm') {
    e.preventDefault();
    const reg = e.target.id === 'registerForm', f = e.target.elements, btn = $('button[type=submit]', e.target);
    btn.disabled = true;
    API.post(reg ? '/api/auth/register' : '/api/auth/login', { name: reg ? f.name.value : undefined, email: f.email.value, password: f.password.value })
      .then(r => { API.user = r.user; toast(reg ? 'Welcome to Rangawa!' : 'Welcome back!'); route(); })
      .catch(er => { toast(er.message, true); btn.disabled = false; });
  }
  if (e.target.id === 'contactForm') {
    e.preventDefault(); const f = e.target.elements; let ok = true;
    ok = setInvalid(f.name, f.name.value.trim().length < 2) && ok;
    ok = setInvalid(f.email, !EMAIL.test(f.email.value.trim())) && ok;
    ok = setInvalid(f.msg, f.msg.value.trim().length < 5) && ok;
    if (ok) { const form = e.target; (API.ok ? API.post('/api/contact', { name: f.name.value, email: f.email.value, msg: f.msg.value }) : Promise.resolve()).then(() => { toast("Message sent. We'll reply soon!"); form.reset(); }).catch(er => toast(er.message, true)); } else toast('Please fix the highlighted fields', true);
  }
});

/* ---------- Boot: preloader then router ---------- */
function onLoaded() { document.body.classList.add('loaded'); observeReveals(); }
(function boot() {
  const pre = $('#pre');
  let seen = false; try { seen = sessionStorage.getItem('rg_seen') === '1'; } catch (e) {}
  window.addEventListener('hashchange', route);
  updateCartUI();
  loadBackend().then(() => { cart = cart.filter(i => byId(i.id)); saveCart(); updateCartUI(); route(); });
  if (seen) { pre.remove(); onLoaded(); return; }
  try { sessionStorage.setItem('rg_seen', '1'); } catch (e) {}
  let n = 0;
  const t = setInterval(() => {
    n = Math.min(100, n + 3 + Math.floor(Math.random() * 9));
    $('#preCount').textContent = n; $('#preBar').style.width = n + '%';
    if (n >= 100) { clearInterval(t); setTimeout(() => { pre.classList.add('done'); onLoaded(); setTimeout(() => pre.remove(), 1100); }, 350); }
  }, 70);
})();
