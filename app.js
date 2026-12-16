// Swiggy CampusSync — Root Application State, Persistence & Interactive Flows

(function () {
  const { useState, useEffect } = React;
  const h = React.createElement;
  const DATA = window.CAMPUS_DATA;
  const C = window.CampusComponents;

  function timestampNow() {
    return new Date().toTimeString().slice(0, 8);
  }

  function loadSavedCart() {
    try {
      const raw = localStorage.getItem("campussync_cart_v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [
      { ...DATA.skus[0], qty: 1 },
      { ...DATA.skus[3], qty: 1 }
    ];
  }

  function App() {
    const [selectedCampusId, setSelectedCampusId] = useState(DATA.campuses[0].id);
    const [activeTab, setActiveTab] = useState("mess-wave");
    const [searchQuery, setSearchQuery] = useState("");
    const [mobilePreview, setMobilePreview] = useState(false);
    const [showMcpDrawer, setShowMcpDrawer] = useState(true);
    const [toastMsg, setToastMsg] = useState(null);
    const [waveCountdownSecs, setWaveCountdownSecs] = useState(24 * 60 + 18);

    // Tab 1: Mess-Twin & Wave Cart
    const [selectedMenuId, setSelectedMenuId] = useState(DATA.messMenus[0].id);
    const [uploadedMenuUrl, setUploadedMenuUrl] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedWaveId, setSelectedWaveId] = useState("w3");
    const [cart, setCart] = useState(loadSavedCart);
    const [selectedCouponCode, setSelectedCouponCode] = useState("CampusPass");
    const [weeklyCap, setWeeklyCap] = useState(650);
    const [orderPlacedWave, setOrderPlacedWave] = useState(null);
    const [orderStage, setOrderStage] = useState(0);

    // Tab 2: Wing Runner
    const [runnerOrders, setRunnerOrders] = useState(DATA.wingRunnerOrders);
    const [toteScanned, setToteScanned] = useState(false);

    // Tab 3: ClubPass
    const [selectedScenarioId, setSelectedScenarioId] = useState(DATA.clubScenarios[0].id);
    const [customPrompt, setCustomPrompt] = useState(DATA.clubScenarios[0].prompt);
    const [clubExecuted, setClubExecuted] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(DATA.clubScenarios[0].slots[1]);
    const [paidMembers, setPaidMembers] = useState(
      Array.from({ length: 15 }, (_, i) => i < 10)
    );

    // Tab 4: Unit Economics
    const [batchSize, setBatchSize] = useState(12);
    const [avgTicket, setAvgTicket] = useState(110);
    const [runnerPct, setRunnerPct] = useState(60);

    // Live Swiggy MCP Trace
    const [mcpLogs, setMcpLogs] = useState([
      {
        server: "https://mcp.swiggy.com/food",
        tool: "get_addresses + search_menu",
        time: timestampNow(),
        detail: "Verified campus geofence (NIT/IIT Hostel BH-3). Loaded sub-₹99 Mess-Upgrade SKUs."
      },
      {
        server: "https://mcp.swiggy.com/im",
        tool: "search_products",
        time: timestampNow(),
        detail: "Synced Instamart hostel essentials eligible for ₹0-MOV 9:15 PM Wave."
      }
    ]);

    useEffect(() => {
      const id = setInterval(() => {
        setWaveCountdownSecs((s) => (s > 1 ? s - 1 : 24 * 60 + 18));
      }, 1000);
      return () => clearInterval(id);
    }, []);

    useEffect(() => {
      try {
        localStorage.setItem("campussync_cart_v2", JSON.stringify(cart));
      } catch (e) {}
    }, [cart]);

    function showToast(msg) {
      setToastMsg(msg);
      setTimeout(() => setToastMsg(null), 2600);
    }

    function pushMcpLog(server, tool, detail) {
      setMcpLogs((prev) => [{ server, tool, time: timestampNow(), detail }, ...prev.slice(0, 18)]);
    }

    const activeCampus = DATA.campuses.find((c) => c.id === selectedCampusId) || DATA.campuses[0];

    function handleSelectCampus(cid) {
      setSelectedCampusId(cid);
      const cmp = DATA.campuses.find((c) => c.id === cid);
      pushMcpLog("https://mcp.swiggy.com/food", "get_addresses", "Switched campus geofence to: " + cmp.name);
      showToast("Switched campus to " + cmp.shortName);
    }

    function handleSelectMenu(mid) {
      setSelectedMenuId(mid);
      setOrderPlacedWave(null);
      const m = DATA.messMenus.find((x) => x.id === mid);
      pushMcpLog("https://mcp.swiggy.com/food", "search_menu", "Mess OCR parsed '" + m.dayLabel + "' (" + m.proteinGrams + "g protein). Updated top-up cards.");
    }

    function handleUploadMenuPhoto(file) {
      const url = URL.createObjectURL(file);
      setUploadedMenuUrl(url);
      setSelectedMenuId("tue-low-protein");
      pushMcpLog("https://mcp.swiggy.com/food", "search_menu", "Scanned uploaded mess photo '" + file.name + "' -> Detected 11g protein gap.");
      showToast("Mess menu photo scanned! AI picks highlighted.");
    }

    function handleAddSku(sku) {
      setOrderPlacedWave(null);
      setCart((prev) => {
        const exists = prev.find((i) => i.id === sku.id);
        if (exists) return prev.map((i) => (i.id === sku.id ? { ...i, qty: i.qty + 1 } : i));
        return [...prev, { ...sku, qty: 1 }];
      });
      const endpoint = sku.domain === "im" ? "https://mcp.swiggy.com/im" : "https://mcp.swiggy.com/food";
      const tool = sku.domain === "im" ? "update_im_cart" : "update_food_cart";
      pushMcpLog(endpoint, tool, "Added '" + sku.name + "' (₹" + sku.price + ") to ₹0-MOV Wave cart.");
      showToast("Added " + sku.name + " (₹" + sku.price + ")");
    }

    function handleRemoveSku(skuId) {
      setOrderPlacedWave(null);
      setCart((prev) => prev.map((i) => (i.id === skuId ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0));
    }

    function handleSelectCoupon(code) {
      setSelectedCouponCode(code);
      if (code) {
        pushMcpLog("https://mcp.swiggy.com/food", "fetch_food_coupons + apply_food_coupon", "Applied student Wave coupon: " + code);
        showToast("Coupon " + code + " applied!");
      }
    }

    function handleCheckoutWave(wave, finalPay) {
      setOrderPlacedWave({ waveTime: wave.time, poolCount: wave.joined + 1 });
      setOrderStage(0);
      pushMcpLog("https://mcp.swiggy.com/food", "place_food_order", "Individual payment ₹" + finalPay + " locked in " + wave.time + " Wave (" + (wave.joined + 1) + " pooled peers).");
      showToast("Locked in " + wave.time + " Wave! ₹0 Delivery Paid.");
    }

    function handleAdvanceOrderStage() {
      setOrderStage((s) => (s < 3 ? s + 1 : 0));
    }

    function handleScanTote() {
      setToteScanned(true);
      pushMcpLog("https://mcp.swiggy.com/food", "get_food_delivery_status", "Gate QR Tote #TOTE-BH3-915 scanned by Student Wing Runner in 2.4 mins.");
      showToast("Gate Tote QR scanned! Ready for hostel drops.");
    }

    function handleDeliverOrder(code) {
      setRunnerOrders((prev) => prev.map((o) => (o.code === code ? { ...o, delivered: true } : o)));
      pushMcpLog("https://mcp.swiggy.com/food", "get_food_delivery_status", "OTP verified for " + code + ". Credited ₹10 to Wing-Runner wallet.");
      showToast("OTP Verified (" + code + ") • +₹10 credited!");
    }

    function handleResetRunner() {
      setRunnerOrders(DATA.wingRunnerOrders);
      setToteScanned(false);
    }

    function handleSelectScenario(sid) {
      setSelectedScenarioId(sid);
      const sc = DATA.clubScenarios.find((s) => s.id === sid);
      setCustomPrompt(sc.prompt);
      setSelectedSlot(sc.slots[1] || sc.slots[0]);
      setClubExecuted(false);
    }

    function handleRunClubAgent(scenario) {
      setClubExecuted(true);
      scenario.mcpFlow.forEach((step) => {
        pushMcpLog(step.server, step.tool, step.payload);
      });
      showToast("ClubPass MCP Agent booked " + scenario.venueName + "!");
    }

    return h(
      "div",
      null,
      h(C.Navbar, {
        selectedCampusId,
        campus: activeCampus,
        onSelectCampus: handleSelectCampus,
        searchQuery,
        onSearchChange: setSearchQuery,
        mobilePreview,
        onToggleMobile: () => setMobilePreview((v) => !v),
        showMcpDrawer,
        onToggleMcp: () => setShowMcpDrawer((v) => !v),
        mcpCount: mcpLogs.length
      }),
      h(
        "main",
        { className: "container" + (mobilePreview ? " mobile-frame" : "") },
        h(C.HeroBanner, { campus: activeCampus, waveCountdownSecs }),
        h(C.NavTabs, { activeTab, onSelectTab: setActiveTab }),

        activeTab === "mess-wave"
          ? h(C.MessTwinWaveTab, {
              selectedMenuId,
              onSelectMenu: handleSelectMenu,
              uploadedMenuUrl,
              onUploadMenuPhoto: handleUploadMenuPhoto,
              selectedCategory,
              onSelectCategory: setSelectedCategory,
              searchQuery,
              selectedWaveId,
              onSelectWave: setSelectedWaveId,
              cart,
              onAddSku: handleAddSku,
              onRemoveSku: handleRemoveSku,
              selectedCouponCode,
              onSelectCoupon: handleSelectCoupon,
              weeklyCap,
              onChangeCap: setWeeklyCap,
              onCheckoutWave: handleCheckoutWave,
              orderPlacedWave,
              orderStage,
              onAdvanceOrderStage: handleAdvanceOrderStage
            })
          : null,

        activeTab === "wing-runner"
          ? h(C.WingRunnerTab, {
              campus: activeCampus,
              runnerOrders,
              onDeliverOrder: handleDeliverOrder,
              onResetRunner: handleResetRunner,
              toteScanned,
              onScanTote: handleScanTote
            })
          : null,

        activeTab === "clubpass"
          ? h(C.ClubPassTab, {
              selectedScenarioId,
              onSelectScenario: handleSelectScenario,
              onRunAgent: handleRunClubAgent,
              customPrompt,
              onChangePrompt: setCustomPrompt,
              clubExecuted,
              selectedSlot,
              onSelectSlot: setSelectedSlot,
              paidMembers,
              onToggleMemberPaid: (idx) => setPaidMembers((p) => p.map((v, i) => (i === idx ? !v : v))),
              onPayAllMembers: () => {
                setPaidMembers(Array.from({ length: 15 }, () => true));
                showToast("All squad members marked UPI Paid!");
              }
            })
          : null,

        activeTab === "economics"
          ? h(C.UnitEconomicsTab, {
              batchSize,
              onChangeBatch: setBatchSize,
              avgTicket,
              onChangeTicket: setAvgTicket,
              runnerPct,
              onChangeRunnerPct: setRunnerPct
            })
          : null,

        showMcpDrawer
          ? h(C.McpTraceDrawer, {
              logs: mcpLogs,
              onClear: () => setMcpLogs([])
            })
          : null
      ),
      toastMsg ? h("div", { className: "toast" }, toastMsg) : null
    );
  }

  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(h(App));
})();
