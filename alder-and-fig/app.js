/* ==========================================================================
   Alder & Fig — Interactive Application Logic
   Menu filtering, persistent pickup bag, reservations + .ics, lightbox, RSVP
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_CART = "alder_fig_cart_v1";
  const STORAGE_BOOKINGS = "alder_fig_bookings_v1";

  const state = {
    activeCategory: "morning",
    dietFilter: "all",
    searchQuery: "",
    cart: loadJSON(STORAGE_CART, {}), // { [itemId]: qty }
    promoApplied: false,
    selectedSeat: "Main Dining Room",
    selectedPeriod: "morning",
    selectedTime: "8:00 AM",
    bookings: loadJSON(STORAGE_BOOKINGS, []),
    lastBooking: null,
    lightboxIndex: 0,
    reviewIndex: 0,
    activeEvent: null,
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }

  function money(n) {
    return `$${n.toFixed(2)}`;
  }

  function showToast(message) {
    const region = document.getElementById("toastRegion");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => toast.remove(), 260);
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     1. Live Open Status + Announcement Bar + Sticky Header + Mobile Menu
     ------------------------------------------------------------------------ */
  function initHeaderAndStatus() {
    const statusText = document.getElementById("liveStatusText");
    const statusDot = document.getElementById("liveStatusDot");
    const hour = new Date().getHours();
    const isOpen = hour >= 7 && hour < 22;

    if (statusText && statusDot) {
      if (isOpen) {
        statusText.textContent =
          hour < 11
            ? "Open now · Morning bake & espresso bar"
            : hour < 17
              ? "Open now · All-day kitchen until 10 PM"
              : "Open now · Evening dining & wine bar";
      } else {
        statusDot.classList.add("is-closed");
        statusText.textContent = "Closed now · Opens daily at 7:00 AM";
      }
    }

    const demoBar = document.getElementById("demoBar");
    const closeDemoBar = document.getElementById("closeDemoBar");
    if (closeDemoBar && demoBar) {
      closeDemoBar.addEventListener("click", () => {
        demoBar.style.display = "none";
        document.body.classList.add("bar-closed");
      });
    }

    const header = document.getElementById("siteHeader");
    const heroImg = document.getElementById("heroImg");
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 48);
      if (heroImg && y < window.innerHeight * 1.1) {
        heroImg.style.transform = `scale(${1 + y * 0.00012}) translateY(${y * 0.14}px)`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    document.getElementById("headerReserveBtn")?.addEventListener("click", () => {
      document.getElementById("reserve")?.scrollIntoView({ behavior: "smooth" });
    });

    const toggle = document.getElementById("mobileMenuToggle");
    const drawer = document.getElementById("mobileDrawer");
    const setMobileOpen = (open) => {
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle?.addEventListener("click", () => {
      setMobileOpen(!drawer.classList.contains("is-open"));
    });
    drawer?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setMobileOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Interactive Menu with Sliding Tab Indicator, Dietary Chips & Search
     ------------------------------------------------------------------------ */
  function positionTabIndicator() {
    const tabsContainer = document.getElementById("menuTabs");
    const indicator = document.getElementById("tabIndicator");
    const activeTab = tabsContainer?.querySelector(".menu-tab.is-active");
    if (!tabsContainer || !indicator || !activeTab) return;
    const padLeft = parseFloat(getComputedStyle(tabsContainer).paddingLeft) || 0;
    const padTop = parseFloat(getComputedStyle(tabsContainer).paddingTop) || 0;
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.height = `${activeTab.offsetHeight}px`;
    indicator.style.top = `${activeTab.offsetTop}px`;
    indicator.style.bottom = "auto";
    indicator.style.left = `${padLeft}px`;
    indicator.style.transform = `translateX(${activeTab.offsetLeft - padLeft}px)`;
    void padTop;
  }

  function renderMenuTabs() {
    const container = document.getElementById("menuTabs");
    if (!container) return;

    MENU_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `menu-tab${cat.id === state.activeCategory ? " is-active" : ""}`;
      btn.dataset.category = cat.id;
      btn.setAttribute("aria-selected", String(cat.id === state.activeCategory));
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        state.activeCategory = cat.id;
        container.querySelectorAll(".menu-tab").forEach((t) => {
          const isAct = t.dataset.category === cat.id;
          t.classList.toggle("is-active", isAct);
          t.setAttribute("aria-selected", String(isAct));
        });
        positionTabIndicator();
        renderMenuItems();
      });
      container.appendChild(btn);
    });

    requestAnimationFrame(positionTabIndicator);
    window.addEventListener("resize", positionTabIndicator);
  }

  function badgeClass(tag) {
    if (tag === "Chef's Pick") return "badge badge--pick";
    if (tag === "V") return "badge badge--v";
    if (tag === "VG") return "badge badge--vg";
    if (tag === "GF") return "badge badge--gf";
    return "badge";
  }

  function badgeLabel(tag) {
    return tag === "Chef's Pick" ? "Pick" : tag;
  }

  function renderMenuItems() {
    const grid = document.getElementById("menuGrid");
    const empty = document.getElementById("menuEmpty");
    if (!grid || !empty) return;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = MENU_ITEMS.filter((item) => {
      const inCategory = q.length > 0 ? true : item.category === state.activeCategory;
      const inDiet = state.dietFilter === "all" || item.tags.includes(state.dietFilter);
      const inSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return inCategory && inDiet && inSearch;
    });

    grid.innerHTML = "";
    empty.hidden = filtered.length > 0;

    filtered.forEach((item) => {
      const qty = state.cart[item.id] || 0;
      const card = document.createElement("article");
      card.className = `menu-card${item.image ? " menu-card--featured" : ""}`;

      const thumbHTML = item.image
        ? `<img src="${item.image}" alt="${item.name}" class="menu-card__thumb" loading="lazy" />`
        : "";

      const badgesHTML = item.tags
        .map((t) => `<i class="${badgeClass(t)}">${badgeLabel(t)}</i>`)
        .join("");

      card.innerHTML = `
        ${thumbHTML}
        <div class="menu-card__body">
          <div class="menu-card__top">
            <h3 class="menu-card__title">${item.name}</h3>
            <div class="menu-card__badges">${badgesHTML}</div>
          </div>
          <p class="menu-card__desc">${item.desc}</p>
        </div>
        <div class="menu-card__aside">
          <span class="menu-card__price">${money(item.price)}</span>
          <button type="button" class="add-btn${qty > 0 ? " is-in-cart" : ""}" data-add="${item.id}">
            ${qty > 0 ? `Added (${qty})` : "+ Add"}
          </button>
        </div>
      `;

      card.querySelector("[data-add]").addEventListener("click", () => {
        addToCart(item.id);
      });
      grid.appendChild(card);
    });
  }

  function initMenuControls() {
    renderMenuTabs();
    renderMenuItems();

    document.querySelectorAll("#dietFilters .filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.dietFilter = chip.dataset.diet;
        document.querySelectorAll("#dietFilters .filter-chip").forEach((c) => {
          c.classList.toggle("is-active", c === chip);
        });
        renderMenuItems();
      });
    });

    const searchInput = document.getElementById("menuSearchInput");
    searchInput?.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderMenuItems();
    });

    document.getElementById("resetMenuFilters")?.addEventListener("click", () => {
      state.dietFilter = "all";
      state.searchQuery = "";
      if (searchInput) searchInput.value = "";
      document.querySelectorAll("#dietFilters .filter-chip").forEach((c) => {
        c.classList.toggle("is-active", c.dataset.diet === "all");
      });
      renderMenuItems();
    });
  }

  /* ------------------------------------------------------------------------
     4. House Rituals Interactive Switcher
     ------------------------------------------------------------------------ */
  function initRituals() {
    const img = document.getElementById("ritualImage");
    const tag = document.getElementById("ritualCaptionTag");
    const text = document.getElementById("ritualCaptionText");
    const buttons = document.querySelectorAll(".ritual-item");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.ritual;
        const data = RITUALS[key];
        if (!data || btn.classList.contains("is-active")) return;

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        img.classList.add("is-fading");
        setTimeout(() => {
          img.src = data.image;
          tag.textContent = data.tag;
          text.textContent = data.text;
          img.classList.remove("is-fading");
        }, 200);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Gallery & Lightbox Modal
     ------------------------------------------------------------------------ */
  function initGallery() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    GALLERY_ITEMS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-card";
      btn.setAttribute("aria-label", `View image: ${item.caption}`);
      btn.innerHTML = `
        <img src="${item.src}" alt="${item.caption}" loading="lazy" />
        <div class="gallery-card__overlay">
          <span>${item.category}</span>
          <strong>${item.caption}</strong>
        </div>
      `;
      btn.addEventListener("click", () => openLightbox(idx));
      grid.appendChild(btn);
    });

    const backdrop = document.getElementById("lightboxBackdrop");
    document.getElementById("lightboxClose")?.addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrev")?.addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lightboxNext")?.addEventListener("click", () => stepLightbox(1));
    backdrop?.addEventListener("click", (e) => {
      if (e.target === backdrop) closeLightbox();
    });

    window.addEventListener("keydown", (e) => {
      if (!backdrop?.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  function openLightbox(index) {
    state.lightboxIndex = index;
    updateLightbox();
    const backdrop = document.getElementById("lightboxBackdrop");
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const backdrop = document.getElementById("lightboxBackdrop");
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function stepLightbox(dir) {
    state.lightboxIndex = (state.lightboxIndex + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    updateLightbox();
  }

  function updateLightbox() {
    const item = GALLERY_ITEMS[state.lightboxIndex];
    document.getElementById("lightboxImg").src = item.src;
    document.getElementById("lightboxImg").alt = item.caption;
    document.getElementById("lightboxCaption").textContent = `${item.category} — ${item.caption}`;
  }

  /* ------------------------------------------------------------------------
     6. Events & RSVP Modal
     ------------------------------------------------------------------------ */
  function initEvents() {
    const grid = document.getElementById("eventsGrid");
    if (!grid) return;

    EVENTS.forEach((ev) => {
      const card = document.createElement("article");
      card.className = "event-card";
      card.innerHTML = `
        <div class="event-card__media">
          <img src="${ev.image}" alt="${ev.title}" loading="lazy" />
          <span class="event-card__date">${ev.date}</span>
        </div>
        <div class="event-card__body">
          <h3>${ev.title}</h3>
          <p>${ev.desc}</p>
          <div class="event-card__foot">
            <span class="event-meta"><strong>${ev.price}</strong> · ${ev.spots}</span>
            <button type="button" class="btn btn--outline btn--sm" data-rsvp="${ev.id}">RSVP</button>
          </div>
        </div>
      `;
      card.querySelector("[data-rsvp]").addEventListener("click", () => openRsvp(ev));
      grid.appendChild(card);
    });

    const backdrop = document.getElementById("rsvpBackdrop");
    const close = () => {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    document.getElementById("rsvpClose")?.addEventListener("click", close);
    document.getElementById("rsvpDoneBtn")?.addEventListener("click", close);
    backdrop?.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });

    document.getElementById("rsvpForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("rsvpName").value.trim();
      const email = document.getElementById("rsvpEmail").value.trim();
      const seats = document.getElementById("rsvpSeats").value;
      if (!name || !email) {
        showToast("Please enter your name and email.");
        return;
      }
      e.target.hidden = true;
      const done = document.getElementById("rsvpDone");
      done.hidden = false;
      document.getElementById("rsvpDoneText").textContent =
        `${seats} seat(s) held for ${name} at "${state.activeEvent.title}" (${state.activeEvent.date}). Confirmation sent to ${email}.`;
      showToast(`RSVP confirmed for ${state.activeEvent.title}`);
    });
  }

  function openRsvp(ev) {
    state.activeEvent = ev;
    document.getElementById("rsvpEventDate").textContent = ev.date;
    document.getElementById("rsvpModalTitle").textContent = ev.title;
    document.getElementById("rsvpEventDesc").textContent = ev.desc;
    document.getElementById("rsvpForm").hidden = false;
    document.getElementById("rsvpForm").reset();
    document.getElementById("rsvpDone").hidden = true;

    const backdrop = document.getElementById("rsvpBackdrop");
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  /* ------------------------------------------------------------------------
     7. Slide-Out Pickup Cart Drawer
     ------------------------------------------------------------------------ */
  function getCartCount() {
    return Object.values(state.cart).reduce((sum, n) => sum + n, 0);
  }

  function addToCart(id) {
    state.cart[id] = (state.cart[id] || 0) + 1;
    saveJSON(STORAGE_CART, state.cart);
    const item = MENU_ITEMS.find((i) => i.id === id);
    updateCartUI(true);
    renderMenuItems();
    if (item) showToast(`Added ${item.name} to your bag`);
  }

  function changeCartQty(id, delta) {
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else {
      state.cart[id] = next;
    }
    saveJSON(STORAGE_CART, state.cart);
    updateCartUI(false);
    renderMenuItems();
  }

  function updateCartUI(bump) {
    const count = getCartCount();
    const badge = document.getElementById("cartBadge");
    if (badge) {
      badge.textContent = String(count);
      if (bump) {
        badge.classList.remove("is-bump");
        void badge.offsetWidth;
        badge.classList.add("is-bump");
      }
    }

    const body = document.getElementById("cartBody");
    const foot = document.getElementById("cartFooter");
    const success = document.getElementById("cartSuccess");
    if (!body || !foot || !success) return;

    if (!success.hidden) return;

    const entries = Object.entries(state.cart)
      .map(([id, qty]) => ({ item: MENU_ITEMS.find((i) => i.id === id), qty }))
      .filter((e) => e.item);

    if (entries.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <h4>Your bag is empty</h4>
          <p>Explore the seasonal menu to add espresso, warm pastries, or evening plates for pickup.</p>
        </div>
      `;
      foot.hidden = true;
      return;
    }

    foot.hidden = false;
    body.innerHTML = "";
    let subtotal = 0;

    entries.forEach(({ item, qty }) => {
      subtotal += item.price * qty;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item__info">
          <strong>${item.name}</strong>
          <span>${money(item.price)} each · ${money(item.price * qty)}</span>
        </div>
        <div class="qty-control">
          <button type="button" aria-label="Decrease quantity" data-dec="${item.id}">−</button>
          <span>${qty}</span>
          <button type="button" aria-label="Increase quantity" data-inc="${item.id}">+</button>
        </div>
      `;
      row.querySelector("[data-dec]").addEventListener("click", () => changeCartQty(item.id, -1));
      row.querySelector("[data-inc]").addEventListener("click", () => changeCartQty(item.id, 1));
      body.appendChild(row);
    });

    const discount = state.promoApplied ? subtotal * 0.1 : 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * 0.08;
    const total = taxable + tax;

    document.getElementById("cartSubtotal").textContent = money(subtotal);
    document.getElementById("discountRow").hidden = !state.promoApplied;
    document.getElementById("cartDiscount").textContent = `-${money(discount)}`;
    document.getElementById("cartTax").textContent = money(tax);
    document.getElementById("cartTotal").textContent = money(total);
  }

  function initCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const backdrop = document.getElementById("cartBackdrop");
    const success = document.getElementById("cartSuccess");
    const body = document.getElementById("cartBody");
    const foot = document.getElementById("cartFooter");

    const open = () => {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      updateCartUI(false);
    };

    const close = () => {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    document.getElementById("openCartBtn")?.addEventListener("click", open);
    document.getElementById("closeCartBtn")?.addEventListener("click", close);
    backdrop?.addEventListener("click", close);

    document.getElementById("applyPromoBtn")?.addEventListener("click", () => {
      const input = document.getElementById("promoInput");
      const msg = document.getElementById("promoMsg");
      const code = input.value.trim().toUpperCase();
      if (code === "MORNING10") {
        state.promoApplied = true;
        msg.classList.remove("is-error");
        msg.textContent = "10% discount applied — enjoy your order!";
        updateCartUI(false);
      } else {
        state.promoApplied = false;
        msg.classList.add("is-error");
        msg.textContent = "Try code MORNING10 for 10% off.";
        updateCartUI(false);
      }
    });

    document.getElementById("checkoutBtn")?.addEventListener("click", () => {
      const count = getCartCount();
      if (count === 0) return;
      const orderNum = `#AF-${Math.floor(1000 + Math.random() * 8999)}`;
      const windowChoice = document.getElementById("pickupWindow").value;
      const total = document.getElementById("cartTotal").textContent;

      state.cart = {};
      state.promoApplied = false;
      saveJSON(STORAGE_CART, state.cart);
      document.getElementById("promoInput").value = "";
      document.getElementById("promoMsg").textContent = "";

      body.hidden = true;
      foot.hidden = true;
      success.hidden = false;
      document.getElementById("orderNumber").textContent = orderNum;
      document.getElementById("orderSummaryText").textContent =
        `${count} item(s) · Total ${total}. Pickup at the travertine counter: ${windowChoice}.`;
      document.getElementById("cartBadge").textContent = "0";
      renderMenuItems();
    });

    document.getElementById("closeSuccessBtn")?.addEventListener("click", () => {
      success.hidden = true;
      body.hidden = false;
      close();
      updateCartUI(false);
      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
    });

    updateCartUI(false);
  }

  /* ------------------------------------------------------------------------
     8. Table Reservations Engine (Dynamic Slots + LocalStorage + .ics)
     ------------------------------------------------------------------------ */
  function renderTimeSlots() {
    const container = document.getElementById("timeSlots");
    if (!container) return;
    const slots = TIME_SLOTS_BY_PERIOD[state.selectedPeriod] || [];
    container.innerHTML = "";

    const valid = slots.find((s) => s.time === state.selectedTime && s.status !== "full");
    if (!valid) {
      const firstOpen = slots.find((s) => s.status !== "full");
      state.selectedTime = firstOpen ? firstOpen.time : "";
    }

    slots.forEach((slot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `time-slot${slot.time === state.selectedTime ? " is-selected" : ""}`;
      btn.disabled = slot.status === "full";
      btn.innerHTML = `<span>${slot.time}</span>${
        slot.status === "limited"
          ? "<small>1 left</small>"
          : slot.status === "full"
            ? "<small>Waitlist</small>"
            : ""
      }`;
      btn.addEventListener("click", () => {
        state.selectedTime = slot.time;
        container.querySelectorAll(".time-slot").forEach((s) => s.classList.remove("is-selected"));
        btn.classList.add("is-selected");
      });
      container.appendChild(btn);
    });
  }

  function renderSavedBookings() {
    const box = document.getElementById("savedBookings");
    const list = document.getElementById("savedBookingsList");
    if (!box || !list) return;

    box.hidden = state.bookings.length === 0;
    list.innerHTML = "";

    state.bookings.forEach((b) => {
      const row = document.createElement("div");
      row.className = "booking-item";
      row.innerHTML = `
        <div>
          <strong>${b.date} · ${b.time} (${b.guests} guests)</strong>
          <span>${b.seat} · Code ${b.code}</span>
        </div>
        <button type="button" class="booking-cancel" data-cancel="${b.code}">Cancel</button>
      `;
      row.querySelector("[data-cancel]").addEventListener("click", () => {
        state.bookings = state.bookings.filter((item) => item.code !== b.code);
        saveJSON(STORAGE_BOOKINGS, state.bookings);
        renderSavedBookings();
        showToast(`Cancelled reservation ${b.code}`);
      });
      list.appendChild(row);
    });
  }

  function downloadICS(booking) {
    const dateCompact = booking.date.replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Alder & Fig//Reservation Demo//EN",
      "BEGIN:VEVENT",
      `SUMMARY:Table at Alder & Fig (${booking.guests} guests)`,
      "LOCATION:418 Hawthorne Ave, Portland, OR 97214",
      `DESCRIPTION:Seating: ${booking.seat}. Confirmation code: ${booking.code}`,
      `DTSTART;VALUE=DATE:${dateCompact}`,
      `DTEND;VALUE=DATE:${dateCompact}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alder-and-fig-${booking.code}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function initReservations() {
    const dateInput = document.getElementById("resDate");
    if (dateInput) {
      const tomorrow = new Date(Date.now() + 86400000);
      const iso = tomorrow.toISOString().split("T")[0];
      dateInput.value = iso;
      dateInput.min = new Date().toISOString().split("T")[0];
    }

    document.querySelectorAll("#seatingOptions .seat-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.selectedSeat = chip.dataset.seat;
        document.querySelectorAll("#seatingOptions .seat-chip").forEach((c) => {
          c.classList.toggle("is-active", c === chip);
        });
      });
    });

    document.querySelectorAll("#periodSwitch .period-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedPeriod = btn.dataset.period;
        document.querySelectorAll("#periodSwitch .period-btn").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        renderTimeSlots();
      });
    });

    renderTimeSlots();
    renderSavedBookings();

    const form = document.getElementById("reserveForm");
    const confirm = document.getElementById("reserveConfirm");

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("resName").value.trim();
      const email = document.getElementById("resEmail").value.trim();
      const guests = document.getElementById("resGuests").value;
      const date = document.getElementById("resDate").value;
      const notes = document.getElementById("resNotes").value.trim();

      if (!name || !email || !date || !state.selectedTime) {
        showToast("Please complete your name, email, date, and time slot.");
        return;
      }

      const booking = {
        code: `AF-${Math.floor(1000 + Math.random() * 8999)}`,
        name,
        email,
        guests,
        date,
        time: state.selectedTime,
        seat: state.selectedSeat,
        notes,
      };

      state.lastBooking = booking;
      state.bookings.unshift(booking);
      saveJSON(STORAGE_BOOKINGS, state.bookings);
      renderSavedBookings();

      document.getElementById("confirmHeading").textContent = `We’ll see you soon, ${name.split(" ")[0]}.`;
      document.getElementById("confirmCode").textContent = booking.code;
      document.getElementById("confirmDetails").innerHTML = `
        <div><span>Date</span><strong>${date}</strong></div>
        <div><span>Time</span><strong>${booking.time}</strong></div>
        <div><span>Party</span><strong>${guests} Guests</strong></div>
        <div><span>Seating</span><strong>${booking.seat}</strong></div>
      `;

      form.hidden = true;
      confirm.hidden = false;
      showToast(`Table confirmed · ${booking.code}`);
    });

    document.getElementById("downloadIcsBtn")?.addEventListener("click", () => {
      if (state.lastBooking) downloadICS(state.lastBooking);
    });

    document.getElementById("newBookingBtn")?.addEventListener("click", () => {
      confirm.hidden = true;
      form.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     9. Review Carousel + Newsletter + Copy Address
     ------------------------------------------------------------------------ */
  function initReviewsAndFooter() {
    const quote = document.getElementById("reviewQuote");
    const author = document.getElementById("reviewAuthor");
    const stars = document.getElementById("reviewStars");
    const dotsWrap = document.getElementById("reviewDots");

    const renderReview = (idx) => {
      state.reviewIndex = (idx + REVIEWS.length) % REVIEWS.length;
      const r = REVIEWS[state.reviewIndex];
      quote.style.opacity = "0";
      setTimeout(() => {
        stars.textContent = r.stars;
        quote.textContent = r.quote;
        author.textContent = r.author;
        quote.style.opacity = "1";
      }, 160);
      dotsWrap.querySelectorAll(".review-dot").forEach((d, i) => {
        d.classList.toggle("is-active", i === state.reviewIndex);
      });
    };

    if (dotsWrap) {
      REVIEWS.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `review-dot${i === 0 ? " is-active" : ""}`;
        dot.setAttribute("aria-label", `Show review ${i + 1}`);
        dot.addEventListener("click", () => renderReview(i));
        dotsWrap.appendChild(dot);
      });
      renderReview(0);
    }

    document.getElementById("prevReview")?.addEventListener("click", () => renderReview(state.reviewIndex - 1));
    document.getElementById("nextReview")?.addEventListener("click", () => renderReview(state.reviewIndex + 1));

    setInterval(() => {
      if (!document.hidden) renderReview(state.reviewIndex + 1);
    }, 8500);

    document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("newsletterEmail");
      const msg = document.getElementById("newsletterMsg");
      if (!input.value.includes("@")) {
        msg.style.color = "#e7b195";
        msg.textContent = "Please enter a valid email address.";
        return;
      }
      msg.style.color = "#9ed49f";
      msg.textContent = "Thank you — our seasonal letter will arrive this Friday.";
      input.value = "";
      showToast("Subscribed to Alder & Fig letters");
    });

    document.getElementById("copyAddressBtn")?.addEventListener("click", async () => {
      const addr = "418 Hawthorne Ave, Portland, OR 97214";
      try {
        await navigator.clipboard.writeText(addr);
        showToast("Address copied to clipboard");
      } catch {
        showToast(addr);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initHeaderAndStatus();
    initScrollReveal();
    initMenuControls();
    initRituals();
    initGallery();
    initEvents();
    initCartDrawer();
    initReservations();
    initReviewsAndFooter();
  });
})();
