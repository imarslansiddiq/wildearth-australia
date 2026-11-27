// Wild Earth Australia - Clean Modern Architecture & E-Commerce Engine
import { STORES, CATEGORIES, BRANDS, ARTICLES, PRODUCTS } from './data.js';
import { initDoodleCrewFooter } from './doodle-crew-footer.js';

// Application State
const state = {
  cart: [
    {
      id: PRODUCTS[0].id || 'prod-1',
      name: PRODUCTS[0].name,
      brand: PRODUCTS[0].brand,
      price: PRODUCTS[0].price,
      imageUrl: PRODUCTS[0].imageUrl,
      qty: 1
    }
  ],
  selectedCategory: 'all',
  sortBy: 'featured',
  activeStore: STORES[0],
  quickViewProduct: null,
  searchQuery: '',
  productsLimit: 8,
  showAllProducts: false
};

// ==========================================
// 1. 3D QUICK-VIEW TURNTABLE VIEWER (Three.js)
// ==========================================
class QuickView3D {
  constructor() {
    this.modal = document.getElementById('quick-view-modal');
    this.canvas = document.getElementById('quick-view-3d-canvas');
    if (!this.canvas) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 5, 14);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.initLights();
    this.isDragging = false;
    this.prevMouse = { x: 0, y: 0 };
    this.modelGroup = new THREE.Group();
    this.scene.add(this.modelGroup);

    this.bindEvents();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 1.4);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xff8833, 2);
    dirLight.position.set(10, 15, 10);
    this.scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1);
    fillLight.position.set(-10, -5, -10);
    this.scene.add(fillLight);
  }

  loadModelForProduct(product) {
    while (this.modelGroup.children.length > 0) {
      this.modelGroup.remove(this.modelGroup.children[0]);
    }

    const cat = (product.category || '').toLowerCase();
    
    if (cat.includes('tent')) {
      const tentGeo = new THREE.ConeGeometry(5.5, 4.5, 6, 2);
      const tentMat = new THREE.MeshStandardMaterial({
        color: 0xea580c,
        roughness: 0.6,
        metalness: 0.1,
        flatShading: true
      });
      const tent = new THREE.Mesh(tentGeo, tentMat);
      tent.position.y = 2;
      this.modelGroup.add(tent);

      const frameWire = new THREE.LineSegments(
        new THREE.WireframeGeometry(tentGeo),
        new THREE.LineBasicMaterial({ color: 0x334155, linewidth: 2 })
      );
      frameWire.position.y = 2;
      this.modelGroup.add(frameWire);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(5.6, 5.6, 0.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
      );
      this.modelGroup.add(base);
    } else if (cat.includes('backpack') || cat.includes('pack')) {
      const packBody = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 6.2, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7, metalness: 0.1 })
      );
      packBody.position.y = 3;
      this.modelGroup.add(packBody);

      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.4, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.6 })
      );
      lid.position.y = 6.4;
      this.modelGroup.add(lid);

      const pocketL = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 3.5, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x134e4a })
      );
      pocketL.position.set(-2.0, 2.5, 0);
      this.modelGroup.add(pocketL);

      const pocketR = pocketL.clone();
      pocketR.position.x = 2.0;
      this.modelGroup.add(pocketR);
    } else if (cat.includes('boot')) {
      const sole = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.8, 6.5),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
      );
      this.modelGroup.add(sole);

      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 3.0, 4.0),
        new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })
      );
      upper.position.set(0, 1.8, -0.8);
      this.modelGroup.add(upper);

      const toe = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.6 })
      );
      toe.rotation.x = Math.PI / 2;
      toe.position.set(0, 1.2, 1.8);
      this.modelGroup.add(toe);
    } else {
      const lanternBase = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.5, 5, 16),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 })
      );
      lanternBase.position.y = 2.5;
      this.modelGroup.add(lanternBase);

      const glowCore = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.6, 2.5, 16),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xea580c,
          emissiveIntensity: 1.2
        })
      );
      glowCore.position.y = 2.5;
      this.modelGroup.add(glowCore);
    }

    this.modelGroup.rotation.set(0, 0, 0);
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.camera.aspect = rect.width / rect.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(rect.width, rect.height);
    }
  }

  bindEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.prevMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.prevMouse.x;
      const dy = e.clientY - this.prevMouse.y;
      this.modelGroup.rotation.y += dx * 0.01;
      this.modelGroup.rotation.x += dy * 0.01;
      this.prevMouse = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    window.addEventListener('touchmove', (e) => {
      if (!this.isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - this.prevMouse.x;
      const dy = e.touches[0].clientY - this.prevMouse.y;
      this.modelGroup.rotation.y += dx * 0.01;
      this.modelGroup.rotation.x += dy * 0.01;
      this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (!this.isDragging && this.modelGroup) {
      this.modelGroup.rotation.y += 0.005;
    }
    this.renderer.render(this.scene, this.camera);
  }
}

// ==========================================
// 2. INTERACTIVE CLOTHING RAIL HERO COMPONENT
// ==========================================
const RAIL_GARMENTS = [
  {
    id: "patagonia-granite-crest",
    name: "Patagonia Granite Crest 3L Rain Jacket",
    brand: "Patagonia",
    description: "Built with NetPlus 100% postconsumer recycled nylon made from recycled fishing nets. 3-layer H2No shell for torrential downpours.",
    image: "assets/garments/patagonia-granite-crest.webp"
  },
  {
    id: "mont-high-country",
    name: "Mont High Country Down Alpine Jacket",
    brand: "Mont Equipment",
    description: "Australian-designed 850+ loft premium Polish white goose down with Hydronaute XT windproof water-resistant shell. Tested on Mt Kosciuszko winter summits.",
    image: "assets/garments/mont-high-country.webp"
  },
  {
    id: "arcteryx-beta-lt",
    name: "Arc'teryx Beta LT GORE-TEX Shell",
    brand: "Arc'teryx",
    description: "Lightweight, highly versatile 3-layer GORE-TEX fabric with GORE C-KNIT backer technology for waterproof, windproof, breathable alpine protection.",
    image: "assets/garments/arcteryx-beta-lt.webp"
  },
  {
    id: "patagonia-torrentshell",
    name: "Patagonia Torrentshell 3L Waterproof Jacket",
    brand: "Patagonia",
    description: "Simple and unpretentious, trusted Torrentshell 3L Jacket uses 3-layer H2No Performance Standard technology for exceptional waterproof performance.",
    image: "assets/garments/patagonia-torrentshell.webp"
  },
  {
    id: "icebreaker-oasis-200",
    name: "Icebreaker Merino 200 Oasis Long Sleeve",
    brand: "Icebreaker",
    description: "100% Merino wool thermal baselayer top. Natural temperature regulation, odour resistance, and next-to-skin softness for multiday Australian bushwalks.",
    image: "assets/garments/icebreaker-oasis-200.webp"
  },
  {
    id: "patagonia-better-sweater",
    name: "Patagonia Better Sweater 1/4-Zip Fleece",
    brand: "Patagonia",
    description: "Warm, low-bulk quarter-zip fleece pullover made of soft, 100% recycled polyester fleece dyed with a low-impact process.",
    image: "assets/garments/patagonia-better-sweater.webp"
  },
  {
    id: "tnf-dryzzle",
    name: "The North Face Dryzzle FUTURELIGHT Shell",
    brand: "The North Face",
    description: "Breathable-waterproof, seam-sealed FUTURELIGHT shell engineered to adapt to your output on demanding ridge scrambles and alpine ascents.",
    image: "assets/garments/tnf-dryzzle.webp"
  },
  {
    id: "sea-to-summit-poncho",
    name: "Sea to Summit Ultra-Sil Nano Tarp Poncho",
    brand: "Sea to Summit",
    description: "15D Ultra-Sil Nano silicone-coated waterproof fabric. Functions as a full-coverage rain poncho over a large backpack or emergency shelter.",
    image: "assets/garments/sea-to-summit-poncho.webp"
  }
];

let activeRailIndex = 0;
let railIntervalTimer = null;

function renderClothingRail() {
  const container = document.getElementById('rail-stage-container');
  if (!container) return;

  const count = RAIL_GARMENTS.length;
  const stageWidth = container.clientWidth || 1100;
  const isMobile = stageWidth < 640;
  const paddingX = isMobile ? Math.max(35, stageWidth * 0.08) : Math.max(80, stageWidth * 0.08);
  const gap = (stageWidth - paddingX * 2) / Math.max(1, count - 1);
  const startX = paddingX;
  const slotW = isMobile ? 56 : 85;

  container.innerHTML = `
    <!-- Top Satin Metal Rail Bar -->
    <div class="absolute inset-x-0 top-6 sm:top-7 z-10 pointer-events-none">
      <div class="h-2 sm:h-2.5 mx-4 sm:mx-8 rounded-full bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 shadow-sm border-t border-white/60"></div>
      <div class="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-3 sm:w-4 h-6 sm:h-7 rounded bg-slate-500 border border-slate-300 shadow-md"></div>
      <div class="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-3 sm:w-4 h-6 sm:h-7 rounded bg-slate-500 border border-slate-300 shadow-md"></div>
    </div>

    <!-- Garments Hanging On Studio Rail (Evenly distributed from end to end) -->
    <div id="rail-garments-track" class="absolute inset-0">
      ${RAIL_GARMENTS.map((item, idx) => {
        const isFront = idx === activeRailIndex;
        const posX = startX + idx * gap;
        return `
          <div
            role="button"
            tabindex="0"
            data-rail-index="${idx}"
            onclick="selectRailGarment(${idx})"
            onmouseenter="selectRailGarment(${idx})"
            class="rail-garment-slot absolute top-3 sm:top-5 w-28 sm:w-40 md:w-48 h-[240px] sm:h-[270px] md:h-[295px] cursor-pointer outline-none transition-all duration-500 group"
            style="left: ${posX - slotW}px; z-index: ${isFront ? 40 : 15 + idx};"
            title="${item.name}"
          >
            <!-- Hanging Cutout Garment (Smooth natural boutique perspective) -->
            <div
              class="rail-garment-turn relative w-full h-full flex items-center justify-center transition-all duration-500"
              style="transform: perspective(1000px) rotateY(${isFront ? '0deg' : '-40deg'}) scale(${isFront ? '1.06' : '0.90'}); transform-origin: top center;"
            >
              <img
                src="${item.image}"
                alt="${item.name}"
                class="w-full h-full object-contain filter drop-shadow-xl transition-all duration-300 ${isFront ? 'brightness-100 contrast-105' : 'brightness-95 opacity-80 group-hover:opacity-100 group-hover:brightness-100'}"
              />
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  if (!railIntervalTimer) {
    railIntervalTimer = setInterval(() => {
      selectRailGarment((activeRailIndex + 1) % count, false);
    }, 4500);
  }
}

window.selectRailGarment = function(idx, userInteracted = true) {
  activeRailIndex = idx;
  const item = RAIL_GARMENTS[idx];
  if (!item) return;

  if (userInteracted && railIntervalTimer) {
    clearInterval(railIntervalTimer);
    railIntervalTimer = null;
  }

  // Update caption
  const titleEl = document.getElementById('rail-caption-title');
  const descEl = document.getElementById('rail-caption-desc');
  if (titleEl) titleEl.innerText = item.name;
  if (descEl) descEl.innerText = item.description;

  // Update 3D orientation
  const slots = document.querySelectorAll('.rail-garment-slot');
  slots.forEach((slot, i) => {
    const isFront = i === idx;
    const turnEl = slot.querySelector('.rail-garment-turn');
    const imgEl = slot.querySelector('img');
    slot.style.zIndex = isFront ? 40 : 15 + i;

    if (turnEl) {
      turnEl.style.transform = `perspective(1000px) rotateY(${isFront ? '0deg' : '-40deg'}) scale(${isFront ? '1.06' : '0.90'})`;
    }
    if (imgEl) {
      imgEl.className = `w-full h-full object-contain filter drop-shadow-xl transition-all duration-300 ${isFront ? 'brightness-100 contrast-105' : 'brightness-95 opacity-80 group-hover:opacity-100 group-hover:brightness-100'}`;
    }
  });
};

// ==========================================
// 3. DYNAMIC CONTENT RENDERERS
// ==========================================

// HELPER: 1-ITEM MOBILE SLIDER CONTROLLER
function setupMobileSlider(trackId, counterId, prevBtnId, nextBtnId) {
  const track = document.getElementById(trackId);
  const counter = document.getElementById(counterId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  if (!track) return;

  const updateCounter = () => {
    const items = track.querySelectorAll('.mobile-slider-item');
    if (!items.length) return;
    const total = items.length;
    const itemWidth = items[0].offsetWidth || track.offsetWidth || 1;
    const current = Math.min(total, Math.max(1, Math.round(track.scrollLeft / itemWidth) + 1));
    if (counter) {
      counter.innerText = `${current} / ${total}`;
    }
  };

  if (!track.dataset.sliderInitialized) {
    track.dataset.sliderInitialized = 'true';
    let isTicking = false;
    track.addEventListener('scroll', () => {
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          updateCounter();
          isTicking = false;
        });
        isTicking = true;
      }
    }, { passive: true });

    // Handle touch swipe / resize updates
    window.addEventListener('resize', () => {
      updateCounter();
    }, { passive: true });
  }

  if (prevBtn) {
    prevBtn.onclick = (e) => {
      e.preventDefault();
      const items = track.querySelectorAll('.mobile-slider-item');
      if (!items.length) return;
      const itemWidth = items[0].offsetWidth || track.offsetWidth;
      track.scrollBy({ left: -itemWidth, behavior: 'smooth' });
    };
  }

  if (nextBtn) {
    nextBtn.onclick = (e) => {
      e.preventDefault();
      const items = track.querySelectorAll('.mobile-slider-item');
      if (!items.length) return;
      const itemWidth = items[0].offsetWidth || track.offsetWidth;
      track.scrollBy({ left: itemWidth, behavior: 'smooth' });
    };
  }

  updateCounter();
}

// CATEGORIES GRID (Modern Clean Editorial Design)
function renderCategories() {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  container.innerHTML = CATEGORIES.map(cat => `
    <div class="mobile-slider-item group cursor-pointer flex flex-col h-full" onclick="filterByCategory('${cat.filterKey}')">
      <div class="bg-white rounded-2xl p-3 border border-slate-200/80 hover:border-orange-500/50 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full">
        
        <!-- Category Banner Image Container (Exact 285x402 portrait ratio, 100% uncut) -->
        <div class="category-image-stage relative w-full aspect-[285/402] rounded-xl overflow-hidden bg-white flex items-center justify-center mb-3">
          <img 
            src="${cat.image}" 
            alt="${cat.name}" 
            class="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-500" 
            loading="lazy" 
          />
          <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur text-slate-800 text-[11px] font-bold border border-slate-200/60 shadow-sm">
            ${cat.count}
          </span>
        </div>

        <!-- Category Metadata -->
        <div class="px-1.5 pb-1 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
              ${cat.name}
            </h3>
            <p class="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              ${cat.description}
            </p>
          </div>

          <div class="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-orange-600">
            <span>Shop Collection</span>
            <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
          </div>
        </div>

      </div>
    </div>
  `).join('');

  setupMobileSlider('categories-grid', 'categories-slider-counter', 'categories-slider-prev', 'categories-slider-next');
}

// PRODUCTS SECTION (Curated Responsive Catalog with Smooth Progressive Loading)
function renderProducts() {
  const grid = document.getElementById('products-grid');
  const countBadge = document.getElementById('products-count');
  const paginationContainer = document.getElementById('products-pagination-container');
  if (!grid) return;

  let filtered = [...PRODUCTS];

  if (state.selectedCategory !== 'all') {
    if (state.selectedCategory === 'hoodies') {
      filtered = filtered.filter(p =>
        (p.name && (p.name.toLowerCase().includes('hoodie') || p.name.toLowerCase().includes('shirt') || p.name.toLowerCase().includes('sweatshirt') || p.name.toLowerCase().includes('anorak') || p.name.toLowerCase().includes('fleece'))) ||
        (p.category && (p.category.toLowerCase().includes('jacket') || p.category.toLowerCase().includes('hoodie')))
      );
    } else {
      filtered = filtered.filter(p => (p.category || '').toLowerCase().includes(state.selectedCategory.toLowerCase()));
    }
  }

  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  if (state.sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'rating') {
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  if (countBadge) {
    countBadge.innerText = `${filtered.length} Authentic Gear Items`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200">
        <div class="w-16 h-16 rounded-full bg-white border border-slate-200 mx-auto flex items-center justify-center text-slate-400 shadow-sm">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <p class="text-lg font-bold text-slate-900">No gear matched your filter</p>
        <p class="text-sm text-slate-500">Try switching categories or clearing search keywords.</p>
        <button onclick="filterByCategory('all')" class="we-btn we-btn-primary px-6 py-2.5 text-xs font-bold">Reset Filters</button>
      </div>
    `;
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  // Progressive curation: show limited initial batch when on all/large views
  const isLimited = !state.showAllProducts && filtered.length > state.productsLimit;
  const displayed = isLimited ? filtered.slice(0, state.productsLimit) : filtered;

  grid.innerHTML = displayed.map(p => {
    const discount = p.msrp > p.price ? Math.round(((p.msrp - p.price) / p.msrp) * 100) : 0;
    return `
      <div class="mobile-slider-item group flex flex-col h-full">
        <div class="bg-white rounded-2xl overflow-hidden flex flex-col flex-1 border border-slate-200/80 hover:border-orange-500/50 shadow-sm hover:shadow-lg transition-all p-4 h-full">
          
          <!-- Image Stage (Stage for uncut cutout product images) -->
          <div class="card-image-stage relative w-full aspect-square rounded-xl bg-slate-50 overflow-hidden flex items-center justify-center mb-3">
            <img src="${p.imageUrl}" alt="${p.name}" class="max-h-full max-w-full object-contain p-3 group-hover:scale-105 transition-transform duration-300" loading="lazy" onerror="this.src='https://www.wildearth.com.au/assets/website_logo.png?1768454032'" />
            
            ${discount > 0 ? `
              <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-black uppercase tracking-wide shadow-sm">
                -${discount}% OFF
              </span>
            ` : p.badge ? `
              <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-orange-600 text-white text-[11px] font-bold uppercase tracking-wide shadow-sm">
                ${p.badge}
              </span>
            ` : ''}

            <!-- 3D Turntable Trigger Button (Visible on Touch / Hover on Desktop) -->
            <button onclick="openQuickView('${p.id || p.sku}')" class="absolute bottom-2.5 inset-x-2.5 py-2 we-btn we-btn-dark text-xs font-bold opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 shadow-md">
              <svg class="w-4 h-4 text-orange-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              <span>3D Quick View</span>
            </button>
          </div>

          <!-- Brand & Ratings -->
          <div class="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span class="font-extrabold uppercase tracking-wider text-orange-600">${p.brand || 'Wild Earth'}</span>
            <div class="flex items-center gap-1 text-amber-500 font-semibold">
              <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
              <span class="text-slate-700">${p.rating ? p.rating.toFixed(1) : '4.8'}</span>
              <span class="text-slate-400">(${p.reviews || 8})</span>
            </div>
          </div>

          <!-- Product Title -->
          <h4 class="text-sm font-bold text-slate-900 line-clamp-2 leading-snug mb-2 group-hover:text-orange-600 transition-colors">
            ${p.name}
          </h4>

          <!-- Price & Action -->
          <div class="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div class="text-lg font-black text-slate-900">
                $${p.price.toFixed(2)}
              </div>
              ${p.msrp > p.price ? `
                <div class="text-xs text-slate-400 line-through">
                  RRP $${p.msrp.toFixed(2)}
                </div>
              ` : `
                <div class="text-[11px] text-emerald-600 font-semibold">
                  In Stock - Fast AU Dispatch
                </div>
              `}
            </div>

            <button onclick="addToCart('${p.id || p.sku}')" class="w-9 h-9 we-btn-icon we-btn-icon-orange text-white" title="Add to Adventure Pack">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            </button>
          </div>

        </div>
      </div>
    `;
  }).join('');

  // Initialize mobile 1-item slider controls
  setupMobileSlider('products-grid', 'products-slider-counter', 'products-slider-prev', 'products-slider-next');

  // Render pagination/load-more controls
  if (paginationContainer) {
    if (isLimited) {
      const remaining = filtered.length - state.productsLimit;
      paginationContainer.innerHTML = `
        <button onclick="expandProducts()" class="we-btn we-btn-dark w-full sm:w-auto px-7 py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2">
          <span>Show More Gear (${remaining} more items)</span>
          <svg class="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </button>
        <button onclick="showAllProductsView()" class="we-btn we-btn-outline w-full sm:w-auto px-6 py-3 text-xs uppercase tracking-wider justify-center text-center">
          View All ${filtered.length} Items
        </button>
      `;
    } else if (state.showAllProducts && filtered.length > 8) {
      paginationContainer.innerHTML = `
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
          <span class="text-xs text-slate-500 font-semibold text-center">Showing all ${filtered.length} items</span>
          <button onclick="collapseProducts()" class="we-btn we-btn-outline w-full sm:w-auto px-6 py-2.5 text-xs uppercase tracking-wider flex items-center justify-center gap-2">
            <span>Show Less (Featured 8)</span>
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/></svg>
          </button>
        </div>
      `;
    } else {
      paginationContainer.innerHTML = '';
    }
  }
}

window.expandProducts = function() {
  state.productsLimit += 8;
  if (state.productsLimit >= PRODUCTS.length) {
    state.showAllProducts = true;
  }
  renderProducts();
};

window.showAllProductsView = function() {
  state.showAllProducts = true;
  renderProducts();
};

window.collapseProducts = function() {
  state.showAllProducts = false;
  state.productsLimit = 8;
  const pGrid = document.getElementById('products-grid');
  if (pGrid) pGrid.scrollLeft = 0;
  renderProducts();
  const prodSec = document.getElementById('products-section');
  if (prodSec) {
    prodSec.scrollIntoView({ behavior: 'smooth' });
  }
};

window.toggleMobileCatHub = function(forceState) {
  const panel = document.getElementById('mobile-cat-hub-panel');
  const btn = document.getElementById('mobile-cat-hub-toggle');
  const arrow = document.getElementById('mobile-cat-hub-arrow');
  if (!panel) return;

  const isClosed = panel.classList.contains('hidden');
  const nextOpen = forceState !== undefined ? forceState : isClosed;

  if (nextOpen) {
    panel.classList.remove('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (arrow) arrow.style.transform = 'rotate(180deg)';
  } else {
    panel.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (arrow) arrow.style.transform = 'rotate(0deg)';
  }
};

// Auto-close category hub when clicking anywhere outside
document.addEventListener('click', (e) => {
  const panel = document.getElementById('mobile-cat-hub-panel');
  const btn = document.getElementById('mobile-cat-hub-toggle');
  if (panel && !panel.classList.contains('hidden')) {
    if (!panel.contains(e.target) && (!btn || !btn.contains(e.target))) {
      window.toggleMobileCatHub(false);
    }
  }
});

window.filterByCategory = function(catKey) {
  state.selectedCategory = catKey;
  // If user selected a specific category, show all in that category
  if (catKey !== 'all') {
    state.showAllProducts = true;
  } else {
    state.showAllProducts = false;
    state.productsLimit = 8;
  }

  // Update mobile category hub trigger label
  const hubLabel = document.getElementById('mobile-cat-hub-label');
  if (hubLabel) {
    const catMap = {
      'all': 'All Gear',
      'tents': 'Tents',
      'backpack': 'Packs',
      'jacket': 'Jackets',
      'boots': 'Boots',
      'sleeping bag': 'Sleep',
      'headlamp': 'Lighting',
      'hoodies': 'Hoodies'
    };
    hubLabel.innerText = catMap[catKey] || 'Categories';
  }

  document.querySelectorAll('.cat-filter-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-cat') === catKey;
    btn.classList.toggle('active', isTarget);
    if (isTarget) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });

  const pGrid = document.getElementById('products-grid');
  if (pGrid) pGrid.scrollLeft = 0;

  renderProducts();

  if (catKey === 'hoodies') {
    const rwEl = document.getElementById('try-the-look-runway-container');
    if (rwEl) {
      rwEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  }

  const prodSec = document.getElementById('products-section');
  if (prodSec) {
    prodSec.scrollIntoView({ behavior: 'smooth' });
  }
};

window.sortProducts = function(sortValue) {
  state.sortBy = sortValue;
  const pGrid = document.getElementById('products-grid');
  if (pGrid) pGrid.scrollLeft = 0;
  renderProducts();
};

// BRANDS INFINITE CAROUSEL MARQUEE
function renderBrands() {
  const container = document.getElementById('brands-marquee');
  if (!container) return;

  const renderCard = (brand) => `
    <div 
      class="flex-shrink-0 group/brand flex items-center justify-center px-6 py-4 h-20 w-48 sm:w-52 rounded-2xl bg-white border border-slate-200/90 hover:border-orange-500/60 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer hover:scale-105"
      data-brand="${brand.name.replace(/"/g, '&quot;')}"
      onclick="filterByBrand(this.getAttribute('data-brand'))"
      title="Filter gear: ${brand.name}"
    >
      <img 
        src="${brand.logo}" 
        alt="${brand.name}" 
        class="max-h-10 max-w-[140px] w-auto h-auto object-contain opacity-85 group-hover/brand:opacity-100 transition-opacity duration-300"
        loading="lazy"
      />
    </div>
  `;

  const trackA = `<div class="flex items-center gap-6 sm:gap-8 flex-shrink-0">${BRANDS.map(renderCard).join('')}</div>`;
  const trackB = `<div class="flex items-center gap-6 sm:gap-8 flex-shrink-0" aria-hidden="true">${BRANDS.map(renderCard).join('')}</div>`;

  container.innerHTML = trackA + trackB;
}

window.filterByBrand = function(brandName) {
  const searchInput = document.getElementById('search-input');
  const mobSearchInput = document.getElementById('mobile-search-input');
  if (searchInput) searchInput.value = brandName;
  if (mobSearchInput) mobSearchInput.value = brandName;
  state.searchQuery = brandName.toLowerCase();
  state.selectedCategory = 'all';
  
  document.querySelectorAll('.cat-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === 'all');
  });

  renderProducts();

  const prodSection = document.getElementById('products-section');
  if (prodSection) {
    prodSection.scrollIntoView({ behavior: 'smooth' });
  }

  showToast(`Showing technical gear from ${brandName}`);
};

// ARTICLES / FIELD GUIDES (Magazine Editorial Grade)
function renderArticles() {
  const container = document.getElementById('articles-grid');
  if (!container) return;

  container.innerHTML = ARTICLES.map(art => `
    <div class="mobile-slider-item flex flex-col h-full">
      <article class="bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-orange-500/40 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group cursor-pointer h-full">
        <div class="aspect-square w-full overflow-hidden bg-slate-100 relative">
          <img 
            src="${art.image}" 
            alt="${art.title}" 
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            loading="lazy" 
            onerror="this.src='https://www.wildearth.com.au/assets/website_logo.png?1768454032'"
          />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur text-slate-900 text-[11px] font-extrabold uppercase tracking-wider border border-slate-200/70 shadow-sm">
            ${art.category}
          </span>
        </div>
        <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div class="flex items-center gap-2.5 text-xs text-slate-400 mb-2 font-semibold">
              <span>${art.date}</span>
              <span>•</span>
              <span>${art.readTime}</span>
            </div>
            <h3 class="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
              ${art.title}
            </h3>
            <p class="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
              ${art.summary}
            </p>
          </div>
          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-orange-600">
            <span>Read Field Guide</span>
            <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </div>
        </div>
      </article>
    </div>
  `).join('');

  setupMobileSlider('articles-grid', 'articles-slider-counter', 'articles-slider-prev', 'articles-slider-next');
}

// STORE LOCATIONS
function renderStores() {
  const container = document.getElementById('stores-grid');
  if (!container) return;

  container.innerHTML = STORES.map(store => `
    <div class="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-orange-500/50 shadow-sm hover:shadow-md transition-all space-y-4">
      <div class="flex items-start justify-between">
        <div>
          <span class="inline-block px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold uppercase tracking-wider mb-2 border border-orange-200/60">
            ${store.tag}
          </span>
          <h3 class="text-xl font-bold text-slate-900">${store.name}</h3>
        </div>
        <div class="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-orange-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        </div>
      </div>

      <div class="space-y-2 text-sm text-slate-600">
        <p class="flex items-center gap-2">
          <svg class="w-4 h-4 text-orange-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          <a href="${store.mapUrl}" target="_blank" class="hover:text-orange-600 underline decoration-slate-300">${store.fullAddress}</a>
        </p>
        <p class="flex items-center gap-2">
          <svg class="w-4 h-4 text-orange-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
          <a href="tel:1800841847" class="hover:text-orange-600 font-bold font-mono text-slate-900">${store.phone} (Toll Free)</a>
        </p>
      </div>

      <!-- Trading Hours Table -->
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
        <div class="font-bold text-slate-900 mb-2 uppercase tracking-wider text-[11px] text-orange-600">Opening / Trading Hours:</div>
        ${store.hours.map(h => `
          <div class="flex justify-between text-slate-600">
            <span>${h.days}</span>
            <span class="font-semibold text-slate-900">${h.time}</span>
          </div>
        `).join('')}
      </div>

      <!-- Features Tags -->
      <div class="flex flex-wrap gap-1.5 pt-1">
        ${store.features.map(f => `
          <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200">
            ✓ ${f}
          </span>
        `).join('')}
      </div>

      <div class="pt-2 flex gap-3">
        <a href="${store.mapUrl}" target="_blank" class="we-btn we-btn-primary flex-1 py-3 text-xs font-bold text-center">
          Google Directions
        </a>
        <a href="tel:1800841847" class="we-btn we-btn-outline px-5 py-3 text-xs font-bold text-center">
          Call Store
        </a>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 4. QUICK VIEW MODAL & CART DRAWER
// ==========================================
let quickView3D = null;

window.openQuickView = function(productId) {
  const product = PRODUCTS.find(p => (p.id === productId || p.sku === productId)) || PRODUCTS[0];
  state.quickViewProduct = product;

  const modal = document.getElementById('quick-view-modal');
  if (!modal) return;

  document.getElementById('qv-title').innerText = product.name;
  document.getElementById('qv-brand').innerText = product.brand || 'Wild Earth';
  document.getElementById('qv-price').innerText = `$${product.price.toFixed(2)}`;
  document.getElementById('qv-rrp').innerText = product.msrp > product.price ? `RRP $${product.msrp.toFixed(2)}` : '';
  const rawDesc = product.description || 'Engineered for extreme performance and maximum durability under Australian wilderness conditions.';
  const cleanDesc = rawDesc
    .replace(/&amp;#39;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;amp;/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/WaterBloc[^\s\w]*/g, 'WaterBloc™')
    .replace(/[\uFFFD\u0080-\u009F]/g, '');
  document.getElementById('qv-desc').textContent = cleanDesc;
  document.getElementById('qv-rating').innerText = `${product.rating ? product.rating.toFixed(1) : '4.8'} (${product.reviews || 12} Verified Reviews)`;

  if (quickView3D) {
    quickView3D.loadModelForProduct(product);
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.closeQuickView = function() {
  const modal = document.getElementById('quick-view-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.addToCart = function(productId) {
  const product = PRODUCTS.find(p => (p.id === productId || p.sku === productId)) || PRODUCTS[0];
  const existing = state.cart.find(item => item.id === (product.id || product.sku));

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id || product.sku,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl,
      qty: 1
    });
  }

  updateCartUI();
  openCartDrawer();
  showToast(`Added ${product.name} to cart!`);
};

window.updateQty = function(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter(i => i.id !== id);
  }

  updateCartUI();
};

window.removeFromCart = function(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  updateCartUI();
};

function updateCartUI() {
  const countElems = document.querySelectorAll('.cart-count-badge');
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  countElems.forEach(el => {
    el.innerText = totalCount;
    if (totalCount > 0) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });

  const cartList = document.getElementById('cart-items-list');
  const subtotalElem = document.getElementById('cart-subtotal');
  const freeShipBar = document.getElementById('cart-free-shipping-bar');
  const freeShipText = document.getElementById('cart-free-shipping-text');

  if (subtotalElem) {
    subtotalElem.innerText = `$${subtotal.toFixed(2)}`;
  }

  if (freeShipBar && freeShipText) {
    const threshold = 99.00;
    if (subtotal >= threshold) {
      freeShipBar.style.width = '100%';
      freeShipBar.className = 'h-1.5 rounded-full bg-emerald-500 transition-all duration-300';
      freeShipText.innerHTML = '<span class="text-emerald-600 font-bold">🎉 You qualify for FREE Australia-Wide Shipping!</span>';
    } else {
      const remaining = (threshold - subtotal).toFixed(2);
      const pct = Math.min(100, (subtotal / threshold) * 100);
      freeShipBar.style.width = `${pct}%`;
      freeShipBar.className = 'h-1.5 rounded-full bg-orange-500 transition-all duration-300';
      freeShipText.innerHTML = `Add <strong class="text-orange-600">$${remaining}</strong> more for Free Shipping`;
    }
  }

  if (cartList) {
    if (state.cart.length === 0) {
      cartList.innerHTML = `
        <div class="py-16 text-center space-y-3">
          <div class="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center text-slate-400">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          </div>
          <p class="text-base font-bold text-slate-900">Your adventure pack is empty</p>
          <p class="text-xs text-slate-500">Browse our technical gear to load up for your next trek.</p>
        </div>
      `;
    } else {
      cartList.innerHTML = state.cart.map(item => `
        <div class="flex gap-3 py-3 border-b border-slate-100 items-center">
          <img src="${item.imageUrl}" alt="${item.name}" class="w-16 h-16 object-contain rounded-lg bg-slate-50 p-1 border border-slate-200 flex-shrink-0" />
          <div class="flex-1 min-w-0">
            <span class="text-[10px] uppercase font-bold text-orange-600 tracking-wider">${item.brand}</span>
            <h5 class="text-xs font-bold text-slate-900 truncate">${item.name}</h5>
            <div class="text-xs font-extrabold text-slate-900 mt-1">$${item.price.toFixed(2)}</div>
            <div class="flex items-center gap-2 mt-2">
              <div class="flex items-center border-2 border-slate-900 rounded-full bg-white shadow-[0_2px_0_#0f172a] text-xs overflow-hidden">
                <button onclick="updateQty('${item.id}', -1)" class="w-7 h-7 flex items-center justify-center font-bold text-slate-900 hover:bg-slate-100 active:scale-95 transition-transform">-</button>
                <span class="px-2 font-black text-slate-900 text-xs">${item.qty}</span>
                <button onclick="updateQty('${item.id}', 1)" class="w-7 h-7 flex items-center justify-center font-bold text-slate-900 hover:bg-slate-100 active:scale-95 transition-transform">+</button>
              </div>
              <button onclick="removeFromCart('${item.id}')" class="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline ml-1">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (drawer && backdrop) {
    drawer.classList.remove('translate-x-full');
    backdrop.classList.remove('pointer-events-none', 'opacity-0');
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (drawer && backdrop) {
    drawer.classList.add('translate-x-full');
    backdrop.classList.add('pointer-events-none', 'opacity-0');
  }
}

function setupCartDrawer() {
  const closeBtn = document.getElementById('close-cart-btn');
  const openBtns = document.querySelectorAll('.open-cart-trigger');
  const backdrop = document.getElementById('cart-backdrop');

  if (closeBtn) closeBtn.addEventListener('click', closeCartDrawer);
  if (backdrop) backdrop.addEventListener('click', closeCartDrawer);
  openBtns.forEach(btn => btn.addEventListener('click', openCartDrawer));

  const checkoutBtn = document.getElementById('cart-checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      showToast('Redirecting to Secure Wild Earth Checkout (Stripe & Afterpay)...');
    });
  }
}

// Mobile Navigation Drawer Handlers
window.openMobileNav = function() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  if (drawer && backdrop) {
    drawer.classList.remove('-translate-x-full');
    backdrop.classList.remove('pointer-events-none', 'opacity-0');
    document.body.style.overflow = 'hidden';
  }
};

window.closeMobileNav = function() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  if (drawer && backdrop) {
    drawer.classList.add('-translate-x-full');
    backdrop.classList.add('pointer-events-none', 'opacity-0');
    document.body.style.overflow = '';
  }
};

function setupMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const closeBtn = document.getElementById('close-mobile-nav-btn');
  const backdrop = document.getElementById('mobile-nav-backdrop');

  if (toggleBtn) toggleBtn.addEventListener('click', window.openMobileNav);
  if (closeBtn) closeBtn.addEventListener('click', window.closeMobileNav);
  if (backdrop) backdrop.addEventListener('click', window.closeMobileNav);

  // Accordion Toggles inside Mobile Drawer
  const accBtns = document.querySelectorAll('[data-acc-toggle]');
  accBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-acc-toggle');
      const targetPanel = document.getElementById(targetId);
      const isAlreadyExpanded = btn.classList.contains('is-expanded');

      // Close other accordions for neat single-expanded view
      accBtns.forEach(otherBtn => {
        if (otherBtn !== btn) {
          otherBtn.classList.remove('is-expanded');
          const otherId = otherBtn.getAttribute('data-acc-toggle');
          const otherPanel = document.getElementById(otherId);
          if (otherPanel) otherPanel.classList.remove('is-expanded');
        }
      });

      if (isAlreadyExpanded) {
        btn.classList.remove('is-expanded');
        if (targetPanel) targetPanel.classList.remove('is-expanded');
      } else {
        btn.classList.add('is-expanded');
        if (targetPanel) targetPanel.classList.add('is-expanded');
      }
    });
  });
}

// ==========================================
// MEGA MENU NAVIGATION CONTROLLER (Wild Earth)
// ==========================================
window.closeMegaMenu = function() {
  const overlay = document.getElementById('mega-menu-overlay');
  const backdrop = document.getElementById('mega-menu-backdrop');
  if (overlay) overlay.classList.remove('is-open');
  if (backdrop) backdrop.classList.remove('is-open');
  document.querySelectorAll('.mega-nav-trigger').forEach(trig => {
    trig.classList.remove('is-active');
    trig.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.mega-menu-panel').forEach(pan => {
    pan.classList.remove('is-active');
  });
};

window.openMegaPanel = function(panelId) {
  const overlay = document.getElementById('mega-menu-overlay');
  const backdrop = document.getElementById('mega-menu-backdrop');
  const targetPanel = document.querySelector(`.mega-menu-panel[data-mega-panel="${panelId}"]`);
  const activeTrigger = document.querySelector(`.mega-nav-trigger[data-mega-trigger="${panelId}"]`);

  if (!overlay || !targetPanel) return;

  // Deactivate all triggers and panels
  document.querySelectorAll('.mega-nav-trigger').forEach(trig => {
    trig.classList.remove('is-active');
    trig.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.mega-menu-panel').forEach(pan => {
    pan.classList.remove('is-active');
  });

  // Activate matching trigger and panel
  if (activeTrigger) {
    activeTrigger.classList.add('is-active');
    activeTrigger.setAttribute('aria-expanded', 'true');
  }
  targetPanel.classList.add('is-active');
  overlay.classList.add('is-open');
  if (backdrop) backdrop.classList.add('is-open');
};

function setupMegaMenu() {
  const triggers = document.querySelectorAll('.mega-nav-trigger');
  const overlay = document.getElementById('mega-menu-overlay');
  const backdrop = document.getElementById('mega-menu-backdrop');
  let closeTimer = null;

  function cancelClose() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimer = setTimeout(() => {
      window.closeMegaMenu();
    }, 200);
  }

  triggers.forEach(trig => {
    const panelKey = trig.getAttribute('data-mega-trigger');
    if (!panelKey) return;

    // Hover to open
    trig.addEventListener('mouseenter', () => {
      cancelClose();
      window.openMegaPanel(panelKey);
    });

    // Keyboard focus to open
    trig.addEventListener('focus', () => {
      cancelClose();
      window.openMegaPanel(panelKey);
    });

    // Click toggle
    trig.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = trig.classList.contains('is-active');
      if (isOpen) {
        window.closeMegaMenu();
      } else {
        cancelClose();
        window.openMegaPanel(panelKey);
      }
    });

    trig.addEventListener('mouseleave', () => {
      scheduleClose();
    });
  });

  if (overlay) {
    overlay.addEventListener('mouseenter', cancelClose);
    overlay.addEventListener('mouseleave', scheduleClose);
  }

  if (backdrop) {
    backdrop.addEventListener('click', window.closeMegaMenu);
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeMegaMenu();
      window.closeMobileNav();
    }
  });
}

// Brand & Keyword Filter Helpers for Mega Menu Links
window.filterByBrand = function(brandName) {
  state.searchQuery = brandName;
  state.selectedCategory = 'all';
  const sInput = document.getElementById('search-input');
  if (sInput) sInput.value = brandName;
  const mInput = document.getElementById('mobile-search-input');
  if (mInput) mInput.value = brandName;
  renderProducts();
  const prodSec = document.getElementById('products-section');
  if (prodSec) prodSec.scrollIntoView({ behavior: 'smooth' });
};

window.filterByKeyword = function(keyword) {
  state.searchQuery = keyword;
  state.selectedCategory = 'all';
  const sInput = document.getElementById('search-input');
  if (sInput) sInput.value = keyword;
  const mInput = document.getElementById('mobile-search-input');
  if (mInput) mInput.value = keyword;
  renderProducts();
  const prodSec = document.getElementById('products-section');
  if (prodSec) prodSec.scrollIntoView({ behavior: 'smooth' });
};

window.scrollToBrands = function() {
  const brandSec = document.getElementById('brands-section');
  if (brandSec) brandSec.scrollIntoView({ behavior: 'smooth' });
};

// ==========================================
// 5. SEARCH & EVENT BINDINGS
// ==========================================
function setupSearch() {
  const inputs = [
    { input: document.getElementById('search-input'), dropdown: document.getElementById('search-dropdown') },
    { input: document.getElementById('mobile-search-input'), dropdown: document.getElementById('mobile-search-dropdown') }
  ];

  inputs.forEach(({ input, dropdown }) => {
    if (!input || !dropdown) return;

    input.addEventListener('input', (e) => {
      const val = e.target.value.trim().toLowerCase();
      state.searchQuery = val;

      // Sync sibling search input
      inputs.forEach(item => {
        if (item.input && item.input !== input) item.input.value = e.target.value;
      });

      if (val.length < 2) {
        dropdown.classList.add('hidden');
        renderProducts();
        return;
      }

      const matches = PRODUCTS.filter(p =>
        (p.name && p.name.toLowerCase().includes(val)) ||
        (p.brand && p.brand.toLowerCase().includes(val)) ||
        (p.description && p.description.toLowerCase().includes(val))
      ).slice(0, 6);

      if (matches.length > 0) {
        dropdown.innerHTML = matches.map(m => `
          <div class="p-3 hover:bg-slate-50 cursor-pointer flex items-center gap-3 border-b border-slate-100 transition-colors" onclick="quickSelectProduct('${m.id || m.sku}')">
            <img src="${m.imageUrl}" alt="${m.name}" class="w-10 h-10 object-contain rounded bg-slate-50 p-1 border border-slate-100" />
            <div class="flex-1 min-w-0">
              <span class="text-[10px] uppercase font-bold text-orange-600">${m.brand}</span>
              <div class="text-xs font-bold text-slate-900 truncate">${m.name}</div>
            </div>
            <div class="text-xs font-extrabold text-orange-600">$${m.price.toFixed(2)}</div>
          </div>
        `).join('');
        dropdown.classList.remove('hidden');
      } else {
        dropdown.innerHTML = `<div class="p-4 text-xs text-slate-500 text-center">No products matching "${val}"</div>`;
        dropdown.classList.remove('hidden');
      }

      renderProducts();
    });
  });

  document.addEventListener('click', (e) => {
    inputs.forEach(({ input, dropdown }) => {
      if (input && dropdown && !input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });
  });
}

window.quickSelectProduct = function(productId) {
  const d1 = document.getElementById('search-dropdown');
  const d2 = document.getElementById('mobile-search-dropdown');
  if (d1) d1.classList.add('hidden');
  if (d2) d2.classList.add('hidden');
  openQuickView(productId);
};

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]').value;
    const email = form.querySelector('[name="email"]').value;
    const msg = form.querySelector('[name="message"]').value;

    if (!name || !email || !msg) {
      alert('Please fill out all fields.');
      return;
    }

    form.reset();
    showToast(`Thank you, ${name}! Your inquiry has been sent to service@wildearth.com.au.`);
  });
}

function setupNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (input && input.value) {
      input.value = '';
      showToast('Welcome to Wild Earth Club! Your $10 voucher code is: WILDEARTH10');
    }
  });
}

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-orange-600 text-white font-extrabold text-xs border-2 border-slate-900 shadow-[0_4px_0_#0f172a] transition-all duration-300 transform translate-y-12 opacity-0 pointer-events-none flex items-center gap-2';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
    <span>${message}</span>
  `;

  toast.classList.remove('translate-y-12', 'opacity-0', 'pointer-events-none');

  setTimeout(() => {
    toast.classList.add('translate-y-12', 'opacity-0', 'pointer-events-none');
  }, 4000);
}

// LENIS SMOOTH MOMENTUM SCROLL
function initLenis() {
  if (typeof Lenis === 'undefined') return;
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5,
    infinite: false
  });

  if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Smooth in-page anchor jumping via Lenis
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          lenis.scrollTo(targetEl, { duration: 1.2, offset: -20 });
        }
      }
    });
  });

  window.lenis = lenis;


}

// ==========================================================================
// WILD EARTH 360° APPAREL ORBIT CAROUSEL (GSAP + SVG RADIAL ORBIT RAIL)
// ==========================================================================
const APPAREL_ORBIT_ITEMS = [
  {
    id: "arcteryx-beta-lt",
    title: "BREATHABLE STRETCH",
    subtitle: "SKYLINE BUTTON-UP",
    image: "assets/garments/arcteryx-beta-lt.webp",
    alt: "Arc'teryx Skyline LS Technical Trail Shirt",
    eyebrow: "#1 Rated Trail Technical Shirt",
    label: "Skyline Oxford",
    rating: 4.9,
    chef: "Arc'teryx Design Team",
    kitchen: "Coast Mountains, Vancouver BC",
    description: "Lightweight Diem™ technical polyester button-down with mechanical stretch, UPF 45+ sun protection, and moisture-wicking quick-dry performance.",
    likes: 342,
    ingredients: ["Diem™ 100% Recycled Poly", "UPF 45+ Sun Rating", "Mechanical Stretch", "Hidden Chest Pocket", "Quick-Dry Tech"],
    accent: "#0284C7",
    vectorColor: "#8EB5DC"
  },
  {
    id: "patagonia-granite-crest",
    title: "ORGANIC COTTON",
    subtitle: "MUSTARD TRAIL TEE",
    image: "assets/garments/patagonia-granite-crest.webp",
    alt: "Patagonia Organic Cotton Mustard Trail Tee",
    eyebrow: "#2 Most Loved Summer Tee",
    label: "Mustard Trail Tee",
    rating: 4.8,
    chef: "Patagonia Ironclad",
    kitchen: "Ventura, California",
    description: "Built with 100% organic cotton jersey dyed with low-impact dyestuffs for exceptional softness, comfort, and trail-to-tavern versatility.",
    likes: 289,
    ingredients: ["100% Organic Cotton", "Fair Trade Certified", "Taped Shoulder Seams", "PVC-Free Inks", "Low-Impact Dye"],
    accent: "#D97706",
    vectorColor: "#F3C562"
  },
  {
    id: "mont-high-country",
    title: "RECYCLED KNIT",
    subtitle: "MOSS GREEN CARDIGAN",
    image: "assets/garments/mont-high-country.webp",
    alt: "Mont Alpine Textured Moss Green Cardigan",
    eyebrow: "#3 Cozy Alpine Knitwear",
    label: "Moss Cardigan",
    rating: 4.95,
    chef: "Mont Adventure Equipment",
    kitchen: "Canberra, ACT, Australia",
    description: "Warm, low-bulk button cardigan crafted from recycled textured knit fleece. Engineered for alpine hut evenings and crisp mountain dawns.",
    likes: 412,
    ingredients: ["Recycled Knit Fleece", "Reinforced Button Placket", "Ribbed Hem & Cuffs", "Flatlock Seams", "Low-Impact Dye"],
    accent: "#3F6212",
    vectorColor: "#8FA777"
  },
  {
    id: "tnf-dryzzle",
    title: "THERMAL WAFFLE",
    subtitle: "TERRACOTTA HENLEY",
    image: "assets/garments/tnf-dryzzle.webp",
    alt: "The North Face Terracotta Waffle Henley",
    eyebrow: "#4 Warm Shoulder-Season Layer",
    label: "Terracotta Henley",
    rating: 4.7,
    chef: "The North Face Summit",
    kitchen: "San Francisco, California",
    description: "Deep thermal waffle knit offering high-loft heat trapping without bulk. Features ribbed cuffs and durable 3-button alpine placket.",
    likes: 231,
    ingredients: ["Thermal Micro-Waffle", "Anti-Chafe Flat Seams", "UPF 40+ Finish", "Recycled Poly-Cotton", "3-Button Placket"],
    accent: "#C2410C",
    vectorColor: "#DE8A70"
  },
  {
    id: "patagonia-better-sweater",
    title: "HEAVYWEIGHT FLEECE",
    subtitle: "MAESTIQ GREY HOODIE",
    image: "assets/garments/patagonia-better-sweater.webp",
    alt: "Maestiq Heather Grey Pullover Hoodie",
    eyebrow: "#5 Camp Pullover Fleece",
    label: "Maestiq Hoodie",
    rating: 4.85,
    chef: "Patagonia Trailwear",
    kitchen: "Ventura, California",
    description: "Heavyweight brushed fleece hoodie with reinforced kangaroo handwarmer pocket, dual-layer hood, and ribbed side panels for comfort.",
    likes: 378,
    ingredients: ["360gsm Brushed Fleece", "Reinforced Kangaroo Pocket", "Dual-Layer Hood", "Ribbed Side Gussets", "Fair Trade Sewn"],
    accent: "#475569",
    vectorColor: "#B5BAC3"
  },
  {
    id: "icebreaker-oasis-200",
    title: "100% MERINO WOOL",
    subtitle: "CCGATHER BLACK TEE",
    image: "assets/garments/icebreaker-oasis-200.webp",
    alt: "CCgather Charcoal Black Graphic Merino Tee",
    eyebrow: "#6 Pure Thermal Baselayer",
    label: "CCgather Black Tee",
    rating: 4.9,
    chef: "Icebreaker New Zealand",
    kitchen: "Southern Alps, New Zealand",
    description: "Versatile 100% Merino wool graphic crew tee. Naturally odor-resistant, temperature-regulating, and soft next-to-skin for all adventures.",
    likes: 195,
    ingredients: ["200gm Merino Wool", "Flatlock Seams", "Offset Shoulder Seams", "Natural Odor Control", "Drop Tail Hem"],
    accent: "#1E293B",
    vectorColor: "#64748B"
  }
];

function initApparelOrbitCarousel() {
  const mount = document.getElementById('apparel-orbit-mount');
  if (!mount) return;

  const n = APPAREL_ORBIT_ITEMS.length;
  let currentIndex = 0;
  let currentTab = 'specs';
  let isAnimating = false;
  const likedState = new Array(n).fill(false);
  const likesCount = APPAREL_ORBIT_ITEMS.map(item => item.likes);

  // Orbit Geometry Constants
  const ORBIT_X = 299;
  const ORBIT_Y = -450;
  const ORBIT_R = 650;
  const SWING = 50;
  const ARC_REST = [[50, 98], [46, 124], [60, 126], [40, 100], [52, 110], [44, 118]];
  const ARC_SWEEP = [38, 146];
  const HIDE_1 = "inset(0% 0% 0% 100%)";
  const HIDE_2 = "inset(0% 100% 0% 0%)";
  const SHOW = "inset(0% 0% 0% 0%)";

  function wrapIdx(i) {
    return ((Math.round(i) % n) + n) % n;
  }

  function stepDir(from, to) {
    const fwd = (((to - from) % n) + n) % n;
    return fwd <= n - fwd ? 1 : -1;
  }

  function stripStartIdx(idx, visible = 4) {
    if (n <= visible) return 0;
    return Math.max(0, Math.min(idx - 1, n - visible));
  }

  function arcPathStr(a0, a1, cx = ORBIT_X, cy = ORBIT_Y, r = ORBIT_R, w = 90, steps = 48) {
    const outer = [];
    const inner = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
      const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
      const c = Math.cos(a);
      const s = Math.sin(a);
      outer.push((cx + c * (r + h)).toFixed(1) + " " + (cy + s * (r + h)).toFixed(1));
      inner.push((cx + c * (r - h)).toFixed(1) + " " + (cy + s * (r - h)).toFixed(1));
    }
    return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z";
  }

  // Current arc interpolation angles
  const arcState = {
    a0: ARC_REST[0][0],
    a1: ARC_REST[0][1]
  };

  // Build the HTML Markup (Note: hamburger and searchbar removed per user request)
  mount.innerHTML = `
    <div class="dsh-root">
      <div class="dsh-wash"></div>
      <div class="dsh-dim"></div>
      <div class="dsh-canvas">
        <svg class="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
          <path class="dsh-band" fill="${APPAREL_ORBIT_ITEMS[0].vectorColor}"></path>
        </svg>

        <div class="dsh-pager">
          ${APPAREL_ORBIT_ITEMS.map((item, i) => `
            <button type="button" class="dsh-btn dsh-dot" data-orbit-index="${i}" aria-current="${i === 0 ? 'true' : 'false'}" aria-label="Garment ${i + 1}">
              <i style="background: ${i === 0 ? item.accent : '#0F172A'}"></i>
            </button>
          `).join('')}
        </div>

        <div class="dsh-plates" title="Click or drag to swing garments">
          ${APPAREL_ORBIT_ITEMS.map((item, i) => `
            <div class="dsh-orbit ${i === 0 ? 'active' : ''}" data-orbit-plate="${i}">
              <img src="${item.image}" alt="${item.alt}" draggable="false" />
            </div>
          `).join('')}
        </div>

        <div class="dsh-head">
          ${APPAREL_ORBIT_ITEMS.map((item, i) => `
            <div class="dsh-hd ${i === 0 ? 'active' : ''}" data-orbit-head="${i}">
              <p class="dsh-eye" style="color: ${item.accent}">${item.eyebrow}</p>
              <span class="dsh-t1">${item.title}</span>
              <span class="dsh-t2">${item.subtitle}</span>
            </div>
          `).join('')}
        </div>

        <div class="dsh-acts">
          <button type="button" class="dsh-btn orbit-act-inspect">
            <svg class="dsh-ico dsh-fill" viewBox="0 0 24 24"><path d="M6 3.5v17l14-8.5z"></path></svg>
            <span>360° Inspection</span>
          </button>
          <button type="button" class="dsh-btn orbit-act-specs">
            <svg class="dsh-ico dsh-fill" viewBox="0 0 24 24"><path d="M12 5 3 15h18zM3 18h18v2.5H3z"></path></svg>
            <span>Explore All Shells</span>
          </button>
        </div>

        <div class="dsh-strip">
          <button type="button" class="dsh-btn dsh-arrow orbit-arrow-prev" aria-label="Previous garment">
            <svg viewBox="0 0 12 16"><path d="M11 0v16L0 8z"></path></svg>
          </button>
          <div class="dsh-win">
            <div class="dsh-track">
              ${APPAREL_ORBIT_ITEMS.map((item, i) => `
                <div class="dsh-th">
                  <button type="button" class="dsh-btn" data-orbit-thumb="${i}" aria-current="${i === 0 ? 'true' : 'false'}" style="border-color: ${i === 0 ? item.accent : 'transparent'}">
                    <img src="${item.image}" alt="" width="52" height="52" draggable="false" />
                    <span>${item.label}</span>
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
          <button type="button" class="dsh-btn dsh-arrow orbit-arrow-next" aria-label="Next garment">
            <svg viewBox="0 0 12 16"><path d="M1 0v16l11-8z"></path></svg>
          </button>
        </div>

      </div>
    </div>
  `;

  // Select key DOM nodes
  const root = mount.querySelector('.dsh-root');
  const arcPathEl = mount.querySelector('.dsh-band');
  const dots = mount.querySelectorAll('.dsh-dot');
  const orbits = mount.querySelectorAll('.dsh-orbit');
  const heads = mount.querySelectorAll('.dsh-hd');
  const bodies = mount.querySelectorAll('.dsh-body');
  const track = mount.querySelector('.dsh-track');
  const thumbs = mount.querySelectorAll('.dsh-th .dsh-btn');
  const tabBtns = mount.querySelectorAll('.dsh-tab');
  const platesEl = mount.querySelector('.dsh-plates');

  // Initial Arc Render
  function drawArc() {
    if (arcPathEl) {
      arcPathEl.setAttribute('d', arcPathStr(arcState.a0, arcState.a1));
    }
  }
  drawArc();

  // Initial GSAP Setup
  if (typeof gsap !== 'undefined') {
    orbits.forEach((orbit, i) => {
      if (i === 0) {
        gsap.set(orbit, { autoAlpha: 1, rotation: 0 });
      } else {
        gsap.set(orbit, { autoAlpha: 0, rotation: SWING });
      }
    });
    heads.forEach((head, i) => {
      if (i === 0) {
        gsap.set(head, { autoAlpha: 1 });
      } else {
        gsap.set(head, { autoAlpha: 0 });
      }
    });
    if (bodies && bodies.length > 0) {
      bodies.forEach((body, i) => {
        if (i === 0) {
          gsap.set(body, { autoAlpha: 1, y: 0 });
        } else {
          gsap.set(body, { autoAlpha: 0, y: 12 });
        }
      });
    }
  }

  // Dynamic Responsive Scale
  function updateScale() {
    if (!root) return;
    const w = root.clientWidth;
    const s = Math.min(1, Math.max(0.38, (w - 20) / 960));
    root.style.setProperty('--dsh-s', s.toFixed(3));
  }
  updateScale();
  window.addEventListener('resize', updateScale);

  // Core Orbit Transition Function
  function goTo(targetIndex) {
    if (targetIndex === currentIndex || isAnimating) return;
    isAnimating = true;

    const from = currentIndex;
    const to = wrapIdx(targetIndex);
    const dir = stepDir(from, to);
    const nextItem = APPAREL_ORBIT_ITEMS[to];

    // Sync active classes for mobile responsive layout
    orbits.forEach((orb, i) => orb.classList.toggle('active', i === to));
    heads.forEach((hd, i) => hd.classList.toggle('active', i === to));
    if (bodies && bodies.length > 0) {
      bodies.forEach((bd, i) => bd.classList.toggle('active', i === to));
    }

    // Update dots
    dots.forEach((dot, i) => {
      const isCur = (i === to);
      dot.setAttribute('aria-current', isCur ? 'true' : 'false');
      const icon = dot.querySelector('i');
      if (icon) icon.style.background = isCur ? nextItem.accent : '#0F172A';
    });

    // Update thumbnail strip position (responsive on mobile vs desktop)
    const isMob = window.innerWidth < 768;
    const visCount = isMob ? 2 : 4;
    const thumbWidth = isMob ? 110 : 118;
    const offset = stripStartIdx(to, visCount) * thumbWidth;
    if (track) track.style.transform = `translateX(-${offset}px)`;
    thumbs.forEach((th, i) => {
      const isCur = (i === to);
      th.setAttribute('aria-current', isCur ? 'true' : 'false');
      th.style.borderColor = isCur ? nextItem.accent : 'transparent';
    });

    // Update badge background to match shirt color
    mount.querySelectorAll('.dsh-badge').forEach(badge => {
      badge.style.background = nextItem.accent;
    });

    if (typeof gsap !== 'undefined') {
      const tl = gsap.timeline({
        onComplete: () => {
          currentIndex = to;
          isAnimating = false;
        }
      });

      // 1. Orbit Plate Swing Out / In
      tl.to(orbits[from], {
        rotation: SWING * dir,
        autoAlpha: 0,
        duration: 0.55,
        ease: "power2.in"
      }, 0);

      gsap.set(orbits[to], { autoAlpha: 1, rotation: -SWING * dir });
      tl.to(orbits[to], {
        rotation: 0,
        duration: 0.75,
        ease: "power2.out"
      }, 0.18);

      // 2. Heading Wipe Out / In
      tl.to(heads[from], { autoAlpha: 0, duration: 0.25 }, 0);
      gsap.set(heads[to], { autoAlpha: 1 });
      const t1 = heads[to].querySelector('.dsh-t1');
      const t2 = heads[to].querySelector('.dsh-t2');
      const eye = heads[to].querySelector('.dsh-eye');
      tl.fromTo(eye, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 0.2);
      tl.fromTo(t1, { clipPath: HIDE_1 }, { clipPath: SHOW, duration: 0.5, ease: "power2.out" }, 0.2);
      tl.fromTo(t2, { clipPath: HIDE_2 }, { clipPath: SHOW, duration: 0.5, ease: "power2.out" }, 0.25);

      // 3. Card Body Crossfade (if present)
      if (bodies && bodies.length > 0 && bodies[from] && bodies[to]) {
        tl.to(bodies[from], { autoAlpha: 0, y: -6, duration: 0.25 }, 0);
        gsap.set(bodies[to], { autoAlpha: 0, y: 10 });
        tl.to(bodies[to], { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.2);
      }

      // 4. Arc Stretch & Settle
      const targetRest = ARC_REST[to % ARC_REST.length];
      tl.to(arcState, {
        a0: ARC_SWEEP[0],
        a1: ARC_SWEEP[1],
        duration: 0.3,
        ease: "power2.in",
        onUpdate: drawArc
      }, 0);
      tl.to(arcState, {
        a0: targetRest[0],
        a1: targetRest[1],
        duration: 0.5,
        ease: "power2.out",
        onUpdate: drawArc
      }, 0.3);

      // Arc Color Morph - Background vector color precisely matches the shirt color!
      arcPathEl.setAttribute('fill', nextItem.vectorColor);
      arcPathEl.style.fill = nextItem.vectorColor;
      tl.to(arcPathEl, {
        attr: { fill: nextItem.vectorColor },
        fill: nextItem.vectorColor,
        duration: 0.5
      }, 0.1);

    } else {
      // Fallback if GSAP is not loaded
      orbits[from].classList.remove('active');
      orbits[to].classList.add('active');
      heads[from].classList.remove('active');
      heads[to].classList.add('active');
      if (bodies && bodies.length > 0) {
        if (bodies[from]) bodies[from].classList.remove('active');
        if (bodies[to]) bodies[to].classList.add('active');
      }
      if (arcPathEl) {
        arcPathEl.setAttribute('fill', nextItem.vectorColor);
        arcPathEl.style.fill = nextItem.vectorColor;
      }
      currentIndex = to;
      isAnimating = false;
    }
  }

  // Expose for external navigation / tests
  window.goToApparelOrbit = goTo;

  // Thumbnails click
  thumbs.forEach((th, i) => {
    th.addEventListener('click', () => goTo(i));
  });

  // Pager dots click
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  // Prev / Next Arrows
  const prevBtn = mount.querySelector('.orbit-arrow-prev');
  const nextBtn = mount.querySelector('.orbit-arrow-next');
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  // Mini down button
  const miniNextBtn = mount.querySelectorAll('[data-orbit-next-mini]');
  miniNextBtn.forEach(btn => btn.addEventListener('click', () => goTo(currentIndex + 1)));

  // Drag / Swipe on plates
  if (platesEl) {
    let startX = 0;
    let isDown = false;
    platesEl.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      isDown = true;
    });
    window.addEventListener('pointerup', (e) => {
      if (!isDown) return;
      isDown = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 35) {
        if (dx < 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
    });
  }

  // Keyboard navigation when section is in viewport
  window.addEventListener('keydown', (e) => {
    const sec = document.getElementById('apparel-orbit-section');
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      if (e.key === 'ArrowRight') goTo(currentIndex + 1);
      if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    }
  });

  // Tabs switching: Specifications vs Materials
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.orbitTab;
      currentTab = tab;
      tabBtns.forEach(b => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
      mount.querySelectorAll('.dsh-desc-wrap').forEach(el => {
        el.style.display = tab === 'specs' ? 'block' : 'none';
      });
      mount.querySelectorAll('.dsh-ing-wrap').forEach(el => {
        el.style.display = tab === 'materials' ? 'flex' : 'none';
      });
    });
  });

  // Like buttons
  mount.querySelectorAll('.dsh-like').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      likedState[i] = !likedState[i];
      likesCount[i] = APPAREL_ORBIT_ITEMS[i].likes + (likedState[i] ? 1 : 0);
      btn.setAttribute('aria-pressed', likedState[i] ? 'true' : 'false');
      btn.querySelector('span').textContent = likesCount[i];
    });
  });

  // Action buttons
  const inspectBtn = mount.querySelector('.orbit-act-inspect');
  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      const item = APPAREL_ORBIT_ITEMS[currentIndex];
      if (window.openQuickView) {
        window.openQuickView(item.id);
      } else {
        const prodSec = document.getElementById('products-section');
        if (prodSec) prodSec.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  const specsBtn = mount.querySelector('.orbit-act-specs');
  if (specsBtn) {
    specsBtn.addEventListener('click', () => {
      const prodSec = document.getElementById('products-section');
      if (prodSec) prodSec.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

// BLACK FRIDAY DEALS COUNTDOWN TIMER
function initBlackFridayTimer() {
  const daysEl = document.getElementById('bf-days');
  const hoursEl = document.getElementById('bf-hours');
  const minsEl = document.getElementById('bf-mins');
  const secsEl = document.getElementById('bf-secs');
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  // Real-time ticking target (End of Black Friday / Cyber Week)
  const now = new Date();
  let target = new Date(now.getFullYear(), 10, 30, 23, 59, 59);
  if (target.getTime() <= now.getTime()) {
    target = new Date(now.getTime() + (3 * 24 * 3600 + 14 * 3600 + 42 * 60) * 1000);
  }

  function update() {
    const current = new Date().getTime();
    const diff = Math.max(0, target.getTime() - current);

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent = String(m).padStart(2, '0');
    secsEl.textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  quickView3D = new QuickView3D();
  initLenis();

  renderClothingRail();
  initBlackFridayTimer();
  initApparelOrbitCarousel();
  renderCategories();
  renderProducts();
  renderBrands();
  renderArticles();
  renderStores();
  updateCartUI();
  initDoodleCrewFooter('footer-container');

  setupSearch();
  setupCartDrawer();
  setupMobileNav();
  setupMegaMenu();
  setupContactForm();
  setupNewsletter();

  // ResizeObserver for dynamic rail alignment
  const railContainer = document.getElementById('rail-stage-container');
  if (railContainer && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      renderClothingRail();
    });
    ro.observe(railContainer);
  }

  window.addEventListener('resize', () => {
    renderClothingRail();
    if (quickView3D) quickView3D.resize();
  });
});
