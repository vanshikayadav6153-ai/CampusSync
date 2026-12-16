// Swiggy CampusSync — Authentic Swiggy-Themed Interactive React Components

(function () {
  const h = React.createElement;
  const DATA = window.CAMPUS_DATA;

  function formatTimer(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return String(m).padStart(2, "0") + "m " + String(s).padStart(2, "0") + "s";
  }

  window.CampusComponents = {
    Navbar: function ({
      selectedCampusId,
      campus,
      onSelectCampus,
      searchQuery,
      onSearchChange,
      mobilePreview,
      onToggleMobile,
      showMcpDrawer,
      onToggleMcp,
      mcpCount
    }) {
      return h(
        "header",
        { className: "topbar" },
        h(
          "div",
          { className: "topbar-inner" },
          h(
            "div",
            { className: "brand" },
            h("div", { className: "brand-logo" }, "S"),
            h(
              "div",
              null,
              h(
                "div",
                { className: "brand-title" },
                "Swiggy CampusSync ",
                h("span", { className: "brand-tag" }, "Campus Edition")
              ),
              h("div", { className: "brand-sub" }, "Food • Instamart • Dineout • Scenes via Swiggy MCP")
            )
          ),
          h(
            "div",
            { className: "topbar-search" },
            h("span", { className: "search-icon" }, "🔍"),
            h("input", {
              type: "text",
              value: searchQuery,
              onChange: (ev) => onSearchChange(ev.target.value),
              placeholder: "Search egg bhurji, paneer, cold coffee..."
            })
          ),
          h(
            "div",
            { className: "topbar-controls" },
            h(
              "select",
              {
                className: "campus-select",
                value: selectedCampusId,
                onChange: (ev) => onSelectCampus(ev.target.value),
                "aria-label": "Select Campus"
              },
              DATA.campuses.map((c) => h("option", { key: c.id, value: c.id }, c.shortName))
            ),
            h(
              "button",
              {
                className: "pill-btn",
                onClick: onToggleMobile,
                title: "Toggle Mobile App Preview"
              },
              mobilePreview ? "Desktop View" : "Mobile App View"
            ),
            h(
              "button",
              {
                className: "mcp-toggle-btn" + (showMcpDrawer ? " active" : ""),
                onClick: onToggleMcp
              },
              showMcpDrawer ? "Hide MCP Trace" : "MCP Trace (" + mcpCount + ")"
            )
          ),
          h(
            "div",
            { className: "constraint-bar" },
            h("span", { className: "constraint-campus" }, campus.shortName),
            h("span", null, h("strong", null, "Gate rule: "), campus.gateRule),
            h("span", null, h("strong", null, "Fulfillment: "), campus.runnerMode)
          )
        )
      );
    },

    HeroBanner: function ({ campus, waveCountdownSecs }) {
      return h(
        "section",
        { className: "hero-banner" },
        h(
          "div",
          { className: "hero-left" },
          h(
            "div",
            { className: "hero-kicker" },
            h("span", { className: "live-dot" }),
            "NEXT 9:15 PM WAVE CLOSES IN " + formatTimer(waveCountdownSecs)
          ),
          h("h1", null, "Upgrade Tonight's Hostel Mess from ₹35 — Zero Delivery Fee"),
          h(
            "p",
            null,
            "Active Campus: ",
            h("strong", null, campus.name),
            ". ",
            campus.gateRule,
            " — solved via ",
            campus.runnerMode,
            "."
          ),
          h(
            "div",
            { className: "hero-metrics" },
            h("div", { className: "hero-stat" }, "₹0 Min Order Value"),
            h("div", { className: "hero-stat" }, "19 Hostelmates Pooled"),
            h("div", { className: "hero-stat" }, "4 Swiggy MCP Servers Live")
          )
        ),
        h(
          "div",
          { className: "hero-right" },
          h("img", { src: "assets/hero-food.jpg", alt: "Campus Masala Chai, Paneer Roll, Cold Coffee, Fries & Gulab Jamun" })
        )
      );
    },

    NavTabs: function ({ activeTab, onSelectTab }) {
      const tabs = [
        { id: "mess-wave", step: "1 • Student Storefront", title: "Mess-Twin & Wave Cart", desc: "OCR mess menu • Sub-₹99 food cards" },
        { id: "wing-runner", step: "2 • Gate-to-Hostel", title: "Peer Wing-Runner Relay", desc: "Live route map • OTP ₹10/bag relay" },
        { id: "clubpass", step: "3 • Clubs & Dineout", title: "ClubPass Squad Agent", desc: "Dineout + Scenes + GST fest drops" },
        { id: "economics", step: "4 • Judge Simulator", title: "Unit Economics & Scale", desc: "Live SVG charts • 150-campus model" }
      ];
      return h(
        "nav",
        { className: "nav-tabs" },
        tabs.map((t) =>
          h(
            "button",
            {
              key: t.id,
              className: "nav-tab" + (activeTab === t.id ? " active" : ""),
              onClick: () => onSelectTab(t.id)
            },
            h("div", { className: "nav-tab-step" }, t.step),
            h("div", { className: "nav-tab-title" }, t.title),
            h("div", { className: "nav-tab-desc" }, t.desc)
          )
        )
      );
    },

    MessTwinWaveTab: function ({
      selectedMenuId,
      onSelectMenu,
      uploadedMenuUrl,
      onUploadMenuPhoto,
      selectedCategory,
      onSelectCategory,
      searchQuery,
      selectedWaveId,
      onSelectWave,
      cart,
      onAddSku,
      onRemoveSku,
      selectedCouponCode,
      onSelectCoupon,
      weeklyCap,
      onChangeCap,
      onCheckoutWave,
      orderPlacedWave,
      orderStage,
      onAdvanceOrderStage
    }) {
      const menu = DATA.messMenus.find((m) => m.id === selectedMenuId) || DATA.messMenus[0];
      const wave = DATA.waves.find((w) => w.id === selectedWaveId) || DATA.waves[2];
      const couponObj = DATA.coupons.find((c) => c.code === selectedCouponCode) || null;

      const filteredSkus = DATA.skus.filter((sku) => {
        const matchCat = sku.categories.includes(selectedCategory);
        const q = searchQuery.trim().toLowerCase();
        const matchSearch = !q || sku.name.toLowerCase().includes(q) || sku.vendor.toLowerCase().includes(q) || sku.tag.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const discount = couponObj && subtotal > 0 ? (couponObj.amount || Math.min(couponObj.max, Math.round(subtotal * couponObj.pct))) : 0;
      const normalFees = cart.length > 0 ? 40 : 0;
      const finalPay = Math.max(0, subtotal - discount);
      const capSpentBefore = 380;
      const capAfter = capSpentBefore + finalPay;
      const overCap = capAfter > weeklyCap;
      const proteinPct = Math.min(100, Math.round((menu.proteinGrams / menu.targetProtein) * 100));

      return h(
        "div",
        { className: "grid-2" },
        // LEFT: Mess Scanner + Wave Windows + Visual Food Cards
        h(
          "div",
          null,
          h(
            "div",
            { className: "card" },
            h(
              "div",
              { className: "card-header" },
              h("div", { className: "card-title" }, "Mess-Twin AI Menu Scanner & Nutrition Gap"),
              h("span", { className: "badge badge-purple" }, "Multimodal OCR + Food MCP")
            ),
            h(
              "label",
              { className: "menu-select-label" },
              "Mess menu preset",
              h("select", { className: "menu-select", value: selectedMenuId, onChange: (ev) => onSelectMenu(ev.target.value) },
                DATA.messMenus.map((m) => h("option", { key: m.id, value: m.id }, m.dayLabel))
              )
            ),
            h(
              "div",
              { className: "mess-ocr-panel" },
              uploadedMenuUrl ? h("img", { src: uploadedMenuUrl, className: "mess-thumb", alt: "Uploaded mess menu" }) : null,
              h(
                "div",
                { style: { flex: 1, minWidth: "220px" } },
                h(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" } },
                  h("strong", { style: { fontSize: "12.5px", color: "#FDBA74" } }, "Hostel Mess Scan: " + menu.rawItems),
                  h(
                    "label",
                    { className: "mess-upload-label" },
                    "📷 Upload Mess Photo",
                    h("input", {
                      type: "file",
                      accept: "image/*",
                      style: { display: "none" },
                      onChange: (ev) => {
                        if (ev.target.files && ev.target.files[0]) {
                          onUploadMenuPhoto(ev.target.files[0]);
                        }
                      }
                    })
                  )
                ),
                h(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", fontSize: "11.5px", marginTop: "8px", color: "#CBD5E1" } },
                  h("span", null, "Simulated OCR • Meal Protein: " + menu.proteinGrams + "g / " + menu.targetProtein + "g target"),
                  menu.gapStatus === "gap" ? h("span", { className: "badge badge-purple" }, "Protein Deficit (-" + (menu.targetProtein - menu.proteinGrams) + "g)") : null,
                  h("span", null, "Taste Index: " + menu.tasteScore)
                ),
                h(
                  "div",
                  { className: "protein-bar-bg" },
                  h("div", {
                    className: "protein-bar-fill",
                    style: { width: proteinPct + "%", background: menu.gapStatus === "gap" ? "#FB7185" : "#34D399" }
                  })
                )
              )
            ),
            h(
              "div",
              { className: menu.gapStatus === "gap" ? "alert-gap" : "alert-ok" },
              h("strong", null, menu.gapStatus === "gap" ? "AI Mess Gap Alert: " : "Balanced Mess Day: "),
              menu.gapMessage
            ),
            h(
              "div",
              { className: "card-header", style: { marginTop: "6px" } },
              h("div", { className: "card-title" }, "Select Your Campus Wave Window (₹0 Delivery)"),
              h("span", { className: "badge badge-green" }, "Individual Checkout • Pooled Rider")
            ),
            h(
              "div",
              { className: "wave-grid" },
              DATA.waves.map((w) => {
                const pct = Math.min(100, Math.round((w.joined / w.capacity) * 100));
                return h(
                  "div",
                  { key: w.id, className: "wave-card" + (w.id === selectedWaveId ? " selected" : ""), onClick: () => onSelectWave(w.id) },
                  h("div", { className: "wave-time" }, w.time + " • " + w.title),
                  h("div", { className: "wave-meta" }, w.cutoff + " • " + w.dropZone),
                  h("div", { className: "wave-meta" }, h("strong", null, w.joined + "/" + w.capacity + " hostelmates joined")),
                  h("div", { className: "progress-track" }, h("div", { className: "progress-fill", style: { width: pct + "%" } }))
                );
              })
            )
          ),

          // Visual Swiggy Food Card Grid
          h(
            "div",
            { className: "card" },
            h(
              "div",
              { className: "card-header" },
              h("div", { className: "card-title" }, "What's Your Mess Upgrade Tonight?"),
              h("span", { className: "badge badge-orange" }, "Food MCP + Instamart MCP")
            ),
            h(
              "div",
              { className: "craving-strip" },
              DATA.categories.map((cat) =>
                h(
                  "button",
                  {
                    key: cat.id,
                    className: "craving-pill" + (selectedCategory === cat.id ? " active" : ""),
                    onClick: () => onSelectCategory(cat.id)
                  },
                  cat.label
                )
              )
            ),
            filteredSkus.length === 0
              ? h("div", { style: { padding: "24px", textAlign: "center", color: "#686B78" } }, "No dishes matched your filter. Try clearing search.")
              : h(
                  "div",
                  { className: "food-grid" },
                  filteredSkus.map((sku) => {
                    const isRec = menu.recommendedIds.includes(sku.id);
                    const inCart = cart.find((c) => c.id === sku.id);
                    return h(
                      "div",
                      { key: sku.id, className: "food-card" + (isRec ? " recommended" : "") },
                      h(
                        "div",
                        { className: "food-img-wrap" },
                        h("img", { src: sku.image, alt: sku.name }),
                        isRec ? h("span", { className: "ai-ribbon" }, "★ AI Mess Pick") : null,
                        h("span", { className: "mov-ribbon" }, "₹0 MOV"),
                        h(
                          "div",
                          { className: "food-img-overlay" },
                          h("span", null, sku.tag),
                          h("span", null, sku.prep)
                        )
                      ),
                      h(
                        "div",
                        { className: "food-body" },
                        h(
                          "div",
                          null,
                          h(
                            "div",
                            { className: "diet-row" },
                            h(
                              "span",
                              { style: { display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11px", fontWeight: 700, color: "#686B78" } },
                              h("span", { className: "diet-icon " + (sku.isVeg ? "diet-veg" : "diet-nonveg") }, sku.isVeg ? "●" : "▲"),
                              sku.dietLabel
                            ),
                            h("span", { className: "rating-pill" }, "★ " + sku.rating + " (" + sku.reviews + ")")
                          ),
                          h("div", { className: "food-title" }, sku.name),
                          h("div", { className: "food-vendor" }, sku.vendor),
                          h(
                            "div",
                            { className: "food-meta-tags" },
                            h("span", { className: "micro-tag" }, sku.protein),
                            h("span", { className: "micro-tag" }, sku.kcal),
                            h("span", { className: "micro-tag" }, sku.domain === "im" ? "/im" : "/food")
                          )
                        ),
                        h(
                          "div",
                          { className: "food-footer" },
                          h(
                            "div",
                            { className: "price-block" },
                            h("span", { className: "price-now" }, "₹" + sku.price),
                            h("span", { className: "price-old" }, "₹" + sku.mrp)
                          ),
                          inCart
                            ? h(
                                "div",
                                { className: "swiggy-stepper" },
                                h("button", { onClick: () => onRemoveSku(sku.id), "aria-label": "Decrease quantity" }, "−"),
                                h("span", null, inCart.qty),
                                h("button", { onClick: () => onAddSku(sku), "aria-label": "Increase quantity" }, "+")
                              )
                            : h(
                                "button",
                                { className: "swiggy-add-btn", onClick: () => onAddSku(sku) },
                                "+ Add ₹" + sku.price
                              )
                        )
                      )
                    );
                  })
                )
          )
        ),

        // RIGHT: Sticky Swiggy Checkout & Live Order Tracker
        h(
          "div",
          null,
          h(
            "div",
            { className: "card", style: { position: "sticky", top: "82px" } },
            h(
              "div",
              { className: "card-header" },
              h("div", { className: "card-title" }, "Wave Cart & Budget Guardrail"),
              h("span", { className: "badge badge-green" }, wave.time + " Slot")
            ),
            h("p", { className: "section-sub" }, "Drop Point: ", h("strong", null, wave.dropZone), " • ", wave.joined + " peers pooled"),

            h(
              "div",
              { style: { background: "#F8FAFC", padding: "10px 12px", borderRadius: "12px", marginBottom: "12px", border: "1px solid #E2E8F0" } },
              h(
                "div",
                { className: "slider-label" },
                h("span", null, "Weekly Pocket-Money Cap"),
                h("span", { style: { color: overCap ? "#E11D48" : "#1BA672" } }, "₹" + capAfter + " / ₹" + weeklyCap)
              ),
              h("input", { type: "range", min: 300, max: 1500, step: 50, value: weeklyCap, onChange: (ev) => onChangeCap(Number(ev.target.value)) }),
              h("div", { className: "budget-progress-track" }, h("div", { className: "budget-progress-fill", style: { width: Math.min(100, Math.round((capAfter / weeklyCap) * 100)) + "%", background: overCap ? "#E11D48" : undefined } })),
              overCap
                ? h("div", { style: { fontSize: "11.5px", color: "#E11D48", fontWeight: 700, marginTop: "4px" } }, "Exceeds weekly cap by ₹" + (capAfter - weeklyCap) + "! Swap an item to stay on budget.")
                : h("div", { style: { fontSize: "11.5px", color: "#1BA672", fontWeight: 700, marginTop: "4px" } }, "Safe! ₹" + (weeklyCap - capAfter) + " pocket money remaining this week.")
            ),

            cart.length === 0
              ? h("div", { style: { padding: "22px 0", textAlign: "center", color: "#686B78", fontSize: "13px" } }, "Your Wave cart is empty. Tap + ADD on any dish or Instamart snack!")
              : h(
                  "div",
                  null,
                  cart.map((item) =>
                    h(
                      "div",
                      { key: item.id, className: "cart-line" },
                      h(
                        "div",
                        null,
                        h("strong", null, item.name),
                        h("div", { style: { fontSize: "11px", color: "#686B78" } }, "₹" + item.price + " × " + item.qty + " • " + item.protein)
                      ),
                      h(
                        "div",
                        { className: "swiggy-stepper" },
                        h("button", { onClick: () => onRemoveSku(item.id) }, "−"),
                        h("span", null, item.qty),
                        h("button", { onClick: () => onAddSku(item) }, "+")
                      )
                    )
                  ),

                  // Coupon Selector Pills
                  h(
                    "div",
                    { style: { marginTop: "10px", marginBottom: "8px" } },
                    h("div", { style: { fontSize: "11.5px", fontWeight: 800, color: "#3D4152", marginBottom: "5px" } }, "Swiggy Food MCP Coupons:"),
                    h(
                      "div",
                      { style: { display: "flex", gap: "6px", flexWrap: "wrap" } },
                      DATA.coupons.map((cp) =>
                        h(
                          "button",
                          {
                            key: cp.code,
                            className: "chip" + (selectedCouponCode === cp.code ? " selected" : ""),
                            style: { padding: "4px 8px", fontSize: "11px" },
                            onClick: () => onSelectCoupon(selectedCouponCode === cp.code ? null : cp.code)
                          },
                          cp.code
                        )
                      )
                    )
                  ),

                  h("div", { className: "summary-row" }, h("span", null, "Item Total"), h("span", null, "₹" + subtotal)),
                  h(
                    "div",
                    { className: "summary-row" },
                    h("span", null, "Campus Wave Delivery"),
                    h("span", { style: { color: "#1BA672", fontWeight: 800 } }, h("span", { className: "strike" }, "₹" + normalFees), "₹0 FREE")
                  ),
                  h(
                    "div",
                    { className: "summary-row" },
                    h("span", null, "MCP Coupon Discount"),
                    h("span", { style: { color: "#1BA672", fontWeight: 800 } }, discount > 0 ? "−₹" + discount : "None")
                  ),
                  h("div", { className: "summary-total" }, h("span", null, "To Pay Individually"), h("span", null, "₹" + finalPay)),
                  h(
                    "button",
                    {
                      className: "btn btn-primary",
                      style: { width: "100%", marginTop: "12px", padding: "12px", fontSize: "14px" },
                      onClick: () => onCheckoutWave(wave, finalPay)
                    },
                    "Pay ₹" + finalPay + " & Join " + wave.time + " Wave"
                  )
                ),

            orderPlacedWave
              ? h(
                  "div",
                  { className: "alert-ok", style: { marginTop: "14px", marginBottom: 0 } },
                  h(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" } },
                    h("strong", null, "Order #WV-905 Live (" + orderPlacedWave.waveTime + ")"),
                    h("button", { className: "btn btn-green btn-sm", onClick: onAdvanceOrderStage }, "Simulate Next Step →")
                  ),
                  h("div", { style: { fontSize: "11.5px", marginTop: "3px" } }, "Pooled with " + orderPlacedWave.poolCount + " campus peers • Saved ₹40 on delivery & MOV!"),
                  h(
                    "div",
                    { className: "tracker-steps" },
                    ["1. Pooled", "2. Cooking", "3. Gate Scan", "4. BH-3 Drop"].map((lbl, idx) =>
                      h("div", { key: idx, className: "tracker-node" + (orderStage >= idx ? " active" : "") }, lbl)
                    )
                  )
                )
              : null
          )
        )
      );
    },

    WingRunnerTab: function ({ campus, runnerOrders, onDeliverOrder, onResetRunner, toteScanned, onScanTote }) {
      const deliveredCount = runnerOrders.filter((o) => o.delivered).length;
      const earned = deliveredCount * 10;

      return h(
        "div",
        { className: "grid-equal" },
        // LEFT: Visual SVG Campus Gate-to-Hostel Route Map & KPIs
        h(
          "div",
          { className: "card" },
          h(
            "div",
            { className: "card-header" },
            h("div", { className: "card-title" }, "Campus Gate-to-Hostel Relay Map"),
            h("span", { className: "badge badge-green" }, "100% Security Compliant")
          ),
          h("p", { className: "section-sub" }, h("strong", null, campus.shortName + ": "), campus.gateRule),
          // Crisp Inline SVG Route Map
          h(
            "svg",
            { viewBox: "0 0 600 190", style: { width: "100%", height: "auto", background: "#F8FAFC", borderRadius: "14px", border: "1px solid #E2E8F0", marginBottom: "14px" } },
            // Campus boundary line
            h("line", { x1: "225", y1: "15", x2: "225", y2: "175", stroke: "#E11D48", strokeWidth: "2.5", strokeDasharray: "6,4" }),
            h("text", { x: "225", y: "14", textAnchor: "middle", fontSize: "10", fontWeight: "800", fill: "#E11D48" }, "CAMPUS SECURITY GATE"),
            // Rider path
            h("line", { x1: "55", y1: "95", x2: "215", y2: "95", stroke: "#FC8019", strokeWidth: "4" }),
            h("circle", { cx: "55", cy: "95", r: "16", fill: "#FC8019" }),
            h("text", { x: "55", y: "99", textAnchor: "middle", fontSize: "11", fontWeight: "800", fill: "#fff" }, "🍳"),
            h("text", { x: "55", y: "130", textAnchor: "middle", fontSize: "10.5", fontWeight: "700", fill: "#16181F" }, "Wave Kitchen"),
            h("text", { x: "135", y: "84", textAnchor: "middle", fontSize: "10", fontWeight: "700", fill: "#E26A08" }, "1 Bulk Rider (12 bags)"),
            // Gate Handover Node
            h("circle", { cx: "225", cy: "95", r: "18", fill: "#16181F" }),
            h("text", { x: "225", y: "99", textAnchor: "middle", fontSize: "12", fill: "#fff" }, "QR"),
            h("text", { x: "225", y: "132", textAnchor: "middle", fontSize: "10", fontWeight: "800", fill: "#16181F" }, "2.4m Handover"),
            // Wing Runner inner path
            h("line", { x1: "243", y1: "95", x2: "410", y2: "95", stroke: "#1BA672", strokeWidth: "4" }),
            h("line", { x1: "410", y1: "95", x2: "530", y2: "55", stroke: "#1BA672", strokeWidth: "3" }),
            h("line", { x1: "410", y1: "95", x2: "530", y2: "135", stroke: "#1BA672", strokeWidth: "3" }),
            h("text", { x: "325", y: "84", textAnchor: "middle", fontSize: "10", fontWeight: "700", fill: "#1BA672" }, "Student Wing Runner"),
            h("circle", { cx: "410", cy: "95", r: "15", fill: "#1BA672" }),
            h("text", { x: "410", y: "99", textAnchor: "middle", fontSize: "11", fill: "#fff" }, "🎒"),
            h("text", { x: "410", y: "128", textAnchor: "middle", fontSize: "10", fontWeight: "700", fill: "#16181F" }, "Thermal Tote"),
            h("rect", { x: "495", y: "36", width: "86", height: "34", rx: "8", fill: "#ECFDF5", stroke: "#1BA672" }),
            h("text", { x: "538", y: "57", textAnchor: "middle", fontSize: "10.5", fontWeight: "800", fill: "#065F46" }, "BH-3 Wing A"),
            h("rect", { x: "495", y: "118", width: "86", height: "34", rx: "8", fill: "#ECFDF5", stroke: "#1BA672" }),
            h("text", { x: "538", y: "139", textAnchor: "middle", fontSize: "10.5", fontWeight: "800", fill: "#065F46" }, "BH-3 Wing B")
          ),
          h(
            "div",
            { className: "kpi-grid" },
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val red" }, "11.2m → 2.4m"), h("div", { className: "kpi-lbl" }, "Rider Gate Wait Cut")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val green" }, "12 Bags"), h("div", { className: "kpi-lbl" }, "1 Sealed Thermal Tote")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val orange" }, "₹0"), h("div", { className: "kpi-lbl" }, "Hardware CapEx"))
          ),
          h(
            "div",
            { className: "timeline-step done" },
            h("div", { className: "step-num" }, "1"),
            h("div", null, h("strong", null, "Wave Kitchen Bulk Pickup (8:50 PM)"), h("div", { className: "food-vendor" }, "1 Swiggy rider picks up 12 tamper-sealed parcels in one stop."))
          ),
          h(
            "div",
            { className: "timeline-step " + (toteScanned ? "done" : "") },
            h("div", { className: "step-num" }, "2"),
            h("div", null, h("strong", null, "Gate QR Handover (9:06 PM)"), h("div", { className: "food-vendor" }, "External rider exits in <3 mins; Student Wing Runner takes sealed tote."))
          ),
          h(
            "div",
            { className: "timeline-step " + (deliveredCount > 0 ? "done" : "") },
            h("div", { className: "step-num" }, "3"),
            h("div", null, h("strong", null, "Hostel Corridor Drop"), h("div", { className: "food-vendor" }, "Room-number and OTP verified at each student handoff."))
          )
        ),

        // RIGHT: Student Wing-Runner Partner App
        h(
          "div",
          { className: "card" },
          h(
            "div",
            { className: "card-header" },
            h("div", { className: "card-title" }, "Peer Wing-Runner Console (Student Earner)"),
            h("div", { style: { display: "flex", gap: "6px" } },
              h("button", { className: "btn btn-sm " + (toteScanned ? "btn-green" : "btn-primary"), onClick: onScanTote }, toteScanned ? "✓ Tote QR Scanned" : "1. Scan Gate Tote QR"),
              h("button", { className: "btn btn-outline btn-sm", onClick: onResetRunner }, "Reset")
            )
          ),
          h(
            "div",
            { className: "kpi-grid" },
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val green" }, "₹" + earned), h("div", { className: "kpi-lbl" }, "Earned Today (₹10/bag)")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val" }, deliveredCount + " / " + runnerOrders.length), h("div", { className: "kpi-lbl" }, "Hostel Drops Done")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val orange" }, "8 min"), h("div", { className: "kpi-lbl" }, "Avg Corridor Walk"))
          ),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "10px" } },
            runnerOrders.map((ord) =>
              h(
                "div",
                {
                  key: ord.code,
                  className: "timeline-step " + (ord.delivered ? "done" : ""),
                  style: { justifyContent: "space-between", alignItems: "center", marginBottom: 0 }
                },
                h(
                  "div",
                  null,
                  h("strong", { style: { fontSize: "13.5px" } }, ord.code + " • " + ord.student),
                  h("div", { className: "food-vendor" }, ord.items + " • 4-Digit OTP: " + ord.otp)
                ),
                ord.delivered
                  ? h("span", { className: "badge badge-green" }, "✓ Paid +₹10")
                  : h("button", { className: "btn btn-dark btn-sm", onClick: () => onDeliverOrder(ord.code) }, "Verify OTP " + ord.otp)
              )
            )
          )
        )
      );
    },

    ClubPassTab: function ({
      selectedScenarioId,
      onSelectScenario,
      onRunAgent,
      customPrompt,
      onChangePrompt,
      clubExecuted,
      selectedSlot,
      onSelectSlot,
      paidMembers,
      onToggleMemberPaid,
      onPayAllMembers
    }) {
      const scenario = DATA.clubScenarios.find((s) => s.id === selectedScenarioId) || DATA.clubScenarios[0];
      const displayMembers = Math.min(12, scenario.headcount);
      const paidCount = paidMembers.slice(0, displayMembers).filter(Boolean).length;

      return h(
        "div",
        { className: "grid-2" },
        h(
          "div",
          { className: "card" },
          h(
            "div",
            { className: "card-header" },
            h("div", { className: "card-title" }, "ClubPass & Squad Agent (Dineout + Scenes + Food MCP)"),
            h("span", { className: "badge badge-blue" }, "4-in-1 Swiggy Moat")
          ),
          h(
            "div",
            { className: "mess-chips" },
            DATA.clubScenarios.map((sc) =>
              h("button", { key: sc.id, className: "chip" + (sc.id === selectedScenarioId ? " selected" : ""), onClick: () => onSelectScenario(sc.id) }, sc.label)
            )
          ),
          h(
            "div",
            { className: "prompt-bar" },
            h("input", { className: "prompt-input", value: customPrompt, onChange: (ev) => onChangePrompt(ev.target.value) }),
            h("button", { className: "btn btn-primary", onClick: () => onRunAgent(scenario) }, "Run Squad Agent")
          ),
          h(
            "div",
            { className: "venue-hero" },
            h("img", { src: scenario.image, alt: scenario.venueName }),
            h(
              "div",
              { className: "venue-hero-info" },
              h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" } },
                h("h3", { style: { fontSize: "16px", fontWeight: 800 } }, scenario.venueName),
                h("span", { className: "badge badge-green" }, "₹" + scenario.perHead + " / student locked")
              ),
              h("div", { className: "food-vendor" }, scenario.venueSub),
              h("p", { style: { fontSize: "12.5px", marginTop: "6px", color: "#3D4152" } }, scenario.dealText),
              h(
                "div",
                { style: { display: "flex", gap: "8px", marginTop: "10px", alignItems: "center", flexWrap: "wrap" } },
                h("span", { style: { fontSize: "12px", fontWeight: 700 } }, "Confirmed Slot:"),
                scenario.slots.map((sl) =>
                  h("button", { key: sl, className: "chip" + (selectedSlot === sl ? " selected" : ""), onClick: () => onSelectSlot(sl) }, sl)
                )
              )
            )
          ),
          h(
            "div",
            { style: { background: "#0F172A", color: "#E2E8F0", borderRadius: "12px", padding: "12px 14px", fontSize: "12px" } },
            h("strong", { style: { color: "#FDBA74" } }, "3-Step Squad MCP Pipeline:"),
            h("div", { className: "mcp-pipeline" + (clubExecuted ? " executed" : "") },
              ["1. Discover · Dineout + Scenes", "2. Fulfill · Food + Instamart", "3. Confirm · Split + GST Invoice"].map((label, index) =>
                h("div", { key: index, className: "pipeline-step" + (clubExecuted ? " complete" : "") }, label)
              )
            ),
            scenario.mcpFlow.map((step, i) =>
              h(
                "div",
                { key: i, style: { marginTop: "7px", paddingLeft: "8px", borderLeft: "2px solid #7C3AED" } },
                h("div", null, h("span", { style: { color: "#38BDF8", fontWeight: 700 } }, step.server), " → ", h("span", { style: { color: "#FDBA74" } }, step.tool)),
                h("div", { style: { color: "#94A3B8", fontFamily: "Consolas, monospace", fontSize: "11px" } }, step.payload)
              )
            )
          )
        ),

        // RIGHT: Per-Head UPI Split & GST Treasury Invoice
        h(
          "div",
          null,
          h(
            "div",
            { className: "card" },
            h(
              "div",
              { className: "card-header" },
              h("div", { className: "card-title" }, "Squad UPI Split & Treasury Invoice"),
              h("span", { className: "badge " + (clubExecuted ? "badge-green" : "badge-orange") }, clubExecuted ? "✓ Booked via MCP" : "Ready")
            ),
            h("div", { className: "alert-ok" }, h("strong", null, "Scenes / Sponsor Bonus: "), scenario.scenesAddon),
            h(
              "div",
              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" } },
              h("strong", { style: { fontSize: "13px" } }, "Per-Head UPI Tracker (" + paidCount + "/" + displayMembers + " shown paid)"),
              h("button", { className: "btn btn-outline btn-sm", onClick: onPayAllMembers }, "Mark All Paid")
            ),
            h(
              "div",
              { className: "avatar-split" },
              Array.from({ length: displayMembers }).map((_, idx) => {
                const isPaid = paidMembers[idx];
                return h(
                  "button",
                  {
                    key: idx,
                    className: "member-chip " + (isPaid ? "paid" : "pending"),
                    onClick: () => onToggleMemberPaid(idx)
                  },
                  "Member #" + (idx + 1) + (isPaid ? " ✓ ₹" + scenario.perHead : " • Pending")
                );
              })
            ),
            h(
              "div",
              { className: "invoice-box" },
              h("div", { style: { fontWeight: 800, marginBottom: "6px", fontSize: "13.5px" } }, "Swiggy ClubPass Tax & Split Summary"),
              h("div", { className: "summary-row" }, h("span", null, "Party Size & Slot"), h("span", null, scenario.headcount + " Students • " + selectedSlot)),
              h("div", { className: "summary-row" }, h("span", null, "Per-Student Cap"), h("span", { style: { color: "#1BA672", fontWeight: 800 } }, "₹" + scenario.perHead + " / head")),
              h("div", { className: "summary-row" }, h("span", null, "Treasury GSTIN"), h("span", null, scenario.gstNo)),
              h("div", { className: "summary-row" }, h("span", null, "Taxable Subtotal"), h("span", null, "₹" + Math.round(scenario.totalBill / 1.05).toLocaleString("en-IN"))),
              h("div", { className: "summary-row" }, h("span", null, "GST (5%)"), h("span", null, "₹" + (scenario.totalBill - Math.round(scenario.totalBill / 1.05)).toLocaleString("en-IN"))),
              h("div", { className: "summary-total" }, h("span", null, "Total Consolidated Bill"), h("span", null, "₹" + scenario.totalBill.toLocaleString("en-IN"))),
              h("div", { style: { marginTop: "8px", fontSize: "11.5px", color: "#3D4152" } }, scenario.sponsorText)
            )
          )
        )
      );
    },

    UnitEconomicsTab: function ({ batchSize, onChangeBatch, avgTicket, onChangeTicket, runnerPct, onChangeRunnerPct }) {
      const stdRev = 30.2;
      const stdRider = 40.0;
      const stdPg = 5.8;
      const stdNet = -15.6;

      const waveRev = Number((avgTicket * 0.22 + 5 + 4).toFixed(1));
      const waveRiderPerOrder = (55 + 3.75 * batchSize) / batchSize;
      const waveRunnerPerOrder = 10 * (runnerPct / 100);
      const wavePg = avgTicket * 0.025 + 2.0;
      const waveNet = Number((waveRev - waveRiderPerOrder - waveRunnerPerOrder - wavePg).toFixed(1));
      const tripNet = Math.round(waveNet * batchSize);

      const monthlyNetworkOrders = 1200000;
      const monthlyNetworkGmvCr = Number(((monthlyNetworkOrders * avgTicket) / 10000000).toFixed(1));
      const monthlyNetworkCmCr = Number(((monthlyNetworkOrders * waveNet) / 10000000).toFixed(2));

      // Live SVG bar heights for dynamic visual chart
      const bars = [
        { lbl: "Gross Rev", std: stdRev, wav: waveRev },
        { lbl: "Rider Cost", std: -stdRider, wav: -waveRiderPerOrder },
        { lbl: "Wing Runner", std: 0, wav: -waveRunnerPerOrder },
        { lbl: "Net Margin", std: stdNet, wav: waveNet }
      ];

      function yPos(val) {
        // Map [-45, 45] -> [170, 20], zero at y=95
        return 95 - (val / 45) * 75;
      }

      return h(
        "div",
        { className: "grid-equal" },
        h(
          "div",
          { className: "card" },
          h(
            "div",
            { className: "card-header" },
            h("div", { className: "card-title" }, "Interactive Unit Economics Simulator"),
            h("span", { className: "badge badge-orange" }, "Live Sensitivity Model")
          ),
          h(
            "div",
            { className: "slider-wrap" },
            h("div", { className: "slider-label" }, h("span", null, "Pooled Orders per Campus Wave Rider"), h("span", null, batchSize + " orders / trip")),
            h("input", { type: "range", min: 2, max: 24, step: 1, value: batchSize, onChange: (e) => onChangeBatch(Number(e.target.value)) })
          ),
          h(
            "div",
            { className: "slider-wrap" },
            h("div", { className: "slider-label" }, h("span", null, "Average Student Order Ticket (AOV)"), h("span", null, "₹" + avgTicket)),
            h("input", { type: "range", min: 80, max: 180, step: 5, value: avgTicket, onChange: (e) => onChangeTicket(Number(e.target.value)) })
          ),
          h(
            "div",
            { className: "slider-wrap" },
            h("div", { className: "slider-label" }, h("span", null, "% Orders Using Peer Wing Runner (₹10/bag)"), h("span", null, runnerPct + "%")),
            h("input", { type: "range", min: 0, max: 100, step: 10, value: runnerPct, onChange: (e) => onChangeRunnerPct(Number(e.target.value)) })
          ),
          h(
            "div",
            { className: "kpi-grid" },
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val " + (waveNet >= 0 ? "green" : "red") }, "₹" + (waveNet >= 0 ? "+" : "") + waveNet.toFixed(1)), h("div", { className: "kpi-lbl" }, "Net Margin / Order")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val " + (tripNet >= 0 ? "green" : "red") }, "₹" + (tripNet >= 0 ? "+" : "") + tripNet), h("div", { className: "kpi-lbl" }, "Profit / Wave Trip")),
            h("div", { className: "kpi-box" }, h("div", { className: "kpi-val orange" }, "₹" + monthlyNetworkGmvCr + " Cr"), h("div", { className: "kpi-lbl" }, "150-Campus Mo. GMV"))
          ),
          h(
            "div",
            { className: waveNet >= 0 ? "alert-ok" : "alert-gap", style: { marginBottom: 0 } },
            waveNet >= 0
              ? h("strong", null, "Contribution Positive! ")
              : h("strong", null, "Below Break-Even (~5 orders): "),
            waveNet >= 0
              ? "At " + batchSize + " orders/Wave, Swiggy generates ₹+" + monthlyNetworkCmCr + " Cr/mo net contribution across 150 campuses with ₹0 student delivery fee."
              : "Wave Cutoff Guardrail auto-merges Waves with <5 orders so Swiggy never dispatches a loss-making batch."
          )
        ),

        h(
          "div",
          { className: "card" },
          h(
            "div",
            { className: "card-header" },
            h("div", { className: "card-title" }, "Live P&L Chart: Standalone vs. CampusSync Wave"),
            h("span", { className: "badge badge-green" }, "Updates as You Drag")
          ),
          // Dynamic SVG Comparison Chart
          h(
            "svg",
            { viewBox: "0 0 520 195", style: { width: "100%", height: "auto", background: "#F8FAFC", borderRadius: "12px", border: "1px solid #E2E8F0", marginBottom: "12px" } },
            h("line", { x1: "40", y1: "95", x2: "500", y2: "95", stroke: "#16181F", strokeWidth: "1.5" }),
            h("text", { x: "32", y: "98", textAnchor: "end", fontSize: "10", fill: "#686B78" }, "₹0"),
            bars.map((b, i) => {
              const cx = 100 + i * 110;
              const hStd = Math.abs(yPos(b.std) - 95);
              const yStd = b.std >= 0 ? yPos(b.std) : 95;
              const hWav = Math.abs(yPos(b.wav) - 95);
              const yWav = b.wav >= 0 ? yPos(b.wav) : 95;
              return h(
                "g",
                { key: b.lbl },
                h("rect", { x: cx - 28, y: yStd, width: "24", height: Math.max(2, hStd), rx: "4", fill: b.std < 0 ? "#E11D48" : "#94A3B8" }),
                h("rect", { x: cx + 2, y: yWav, width: "24", height: Math.max(2, hWav), rx: "4", fill: b.wav < 0 ? "#FC8019" : "#1BA672" }),
                h("text", { x: cx - 16, y: b.std >= 0 ? yStd - 4 : yStd + hStd + 11, textAnchor: "middle", fontSize: "9.5", fontWeight: "700", fill: "#3D4152" }, "₹" + b.std),
                h("text", { x: cx + 14, y: b.wav >= 0 ? yWav - 4 : yWav + hWav + 11, textAnchor: "middle", fontSize: "9.5", fontWeight: "800", fill: "#16181F" }, "₹" + b.wav),
                h("text", { x: cx, y: "186", textAnchor: "middle", fontSize: "10.5", fontWeight: "700", fill: "#16181F" }, b.lbl)
              );
            })
          ),
          h(
            "table",
            { className: "econ-table" },
            h("thead", null, h("tr", null, h("th", null, "Per-Order Line Item"), h("th", null, "Standard (₹110)"), h("th", null, "Wave (₹" + avgTicket + ")"))),
            h(
              "tbody",
              null,
              h("tr", null, h("td", null, "Gross Revenue (Comm + Fees)"), h("td", null, "+₹" + stdRev), h("td", null, "+₹" + waveRev)),
              h("tr", null, h("td", null, "Rider Delivery Cost / Order"), h("td", { style: { color: "#E11D48" } }, "−₹" + stdRider), h("td", null, "−₹" + waveRiderPerOrder)),
              h("tr", null, h("td", null, "Peer Wing-Runner Relay"), h("td", null, "₹0.0"), h("td", null, "−₹" + waveRunnerPerOrder)),
              h("tr", null, h("td", null, "PG & Spoilage Buffer"), h("td", null, "−₹" + stdPg), h("td", null, "−₹" + wavePg)),
              h(
                "tr",
                { className: "highlight" },
                h("td", null, "Net Contribution Margin"),
                h("td", { style: { color: "#E11D48" } }, "₹" + stdNet.toFixed(1)),
                h("td", { style: { color: waveNet >= 0 ? "#1BA672" : "#E11D48" } }, "₹" + (waveNet >= 0 ? "+" : "") + waveNet)
              )
            )
          )
        )
      );
    },

    McpTraceDrawer: function ({ logs, onClear }) {
      return h(
        "section",
        { className: "mcp-drawer" },
        h(
          "div",
          { className: "mcp-drawer-hdr" },
          h("div", null, h("strong", null, "Live Swiggy Builders Club MCP Inspector "), h("span", { style: { fontSize: "12px", color: "#94A3B8" } }, "(JSON-RPC 2.0 • OAuth 2.1 PKCE • 4 Endpoints)")),
          h("button", { className: "btn btn-outline btn-sm", style: { background: "#1E293B", color: "#E2E8F0", borderColor: "#475569" }, onClick: onClear }, "Clear Trace")
        ),
        h(
          "div",
          { className: "mcp-logs" },
          logs.map((log, idx) =>
            h(
              "div",
              { key: idx, className: "mcp-entry" },
              h(
                "div",
                { className: "mcp-entry-meta" },
                h("span", null, h("span", { className: "mcp-endpoint" }, log.server), " • ", h("span", { className: "mcp-tool" }, log.tool)),
                h("span", null, log.time + " • 200 OK")
              ),
              h("div", null, log.detail)
            )
          )
        )
      );
    }
  };
})();
