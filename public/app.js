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
    const [activeTab, setActiveTab] = useState("mess-cart");
    const [searchQuery, setSearchQuery] = useState("");
    const [showMcpDrawer, setShowMcpDrawer] = useState(true);
    const [toastMsg, setToastMsg] = useState(null);
    const [mcpMode, setMcpMode] = useState("simulation_fallback");

    // Tab 1: Mess-Twin & Campus Cart
    const [selectedMenuId, setSelectedMenuId] = useState(DATA.messMenus[0].id);
    const [uploadedMenuUrl, setUploadedMenuUrl] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [cart, setCart] = useState(loadSavedCart);
    const [selectedCouponCode, setSelectedCouponCode] = useState("CampusPass");
    const [weeklyCap, setWeeklyCap] = useState(650);
    const [orderPlaced, setOrderPlaced] = useState(null);
    const [ordering, setOrdering] = useState(false);

    // Tab 2: Wing Runner
    const [runnerOrders, setRunnerOrders] = useState(DATA.wingRunnerOrders);
    const [toteScanned, setToteScanned] = useState(false);

    // Tab 3: ClubPass
    const [selectedScenarioId, setSelectedScenarioId] = useState(DATA.clubScenarios[0].id);
    const [customPrompt, setCustomPrompt] = useState(DATA.clubScenarios[0].prompt);
    const [clubExecuted, setClubExecuted] = useState(false);
    const [clubRunning, setClubRunning] = useState(false);
    const [clubStep, setClubStep] = useState(0);
    const [paidMembers, setPaidMembers] = useState(
      Array.from({ length: 15 }, (_, i) => i < 10)
    );

    // Tab 4: Unit Economics
    const [batchSize, setBatchSize] = useState(12);
    const [avgTicket, setAvgTicket] = useState(110);
    const [runnerPct, setRunnerPct] = useState(60);

    // Live Swiggy MCP Trace
    const [mcpLogs, setMcpLogs] = useState([]);

    useEffect(() => {
      fetch("/api/swiggy-mcp/health")
        .then((response) => response.json())
        .then((data) => setMcpMode(data.mode === "live" ? "live" : "simulation_fallback"))
        .catch(() => setMcpMode("simulation_fallback"));
    }, []);

    useEffect(() => {
      const query = searchQuery.trim();
      if (query.length < 2) return undefined;
      const timer = setTimeout(() => {
        pushMcpLog("https://mcp.swiggy.com/food", "search_menu", query);
        pushMcpLog("https://mcp.swiggy.com/im", "search_products", query);
      }, 450);
      return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
      try {
        localStorage.setItem("campussync_cart_v2", JSON.stringify(cart));
      } catch (e) {}
    }, [cart]);

    function showToast(msg) {
      setToastMsg(msg);
      setTimeout(() => setToastMsg(null), 2600);
    }

    async function pushMcpLog(serverUrl, tool, detail) {
      const server = new URL(serverUrl).pathname.replace(/^\//, "");
      const id = "campus-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8);
      const payload = {
        jsonrpc: "2.0",
        id,
        method: "tools/call",
        params: { name: tool, arguments: detail && typeof detail === "object" ? detail : { query: String(detail) } }
      };
      const entry = { id, server: serverUrl, tool, payload, response: null, time: timestampNow(), latencyMs: null, status: "PENDING", mode: "connecting" };
      setMcpLogs((prev) => [entry, ...prev].slice(0, 18));
      const startedAt = performance.now();
      try {
        const response = await fetch("/api/swiggy-mcp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ server, method: payload.method, params: payload.params })
        });
        const data = await response.json();
        const latencyMs = Math.round(performance.now() - startedAt);
        const mode = data.mode === "live" ? "live" : "simulation_fallback";
        setMcpMode(mode);
        setMcpLogs((prev) => prev.map((item) => item.id === id
          ? { ...item, response: data, latencyMs, mode, status: response.ok ? "200 OK" : response.status + " ERROR" }
          : item));
        return data;
      } catch (error) {
        const latencyMs = Math.round(performance.now() - startedAt);
        setMcpMode("simulation_fallback");
        setMcpLogs((prev) => prev.map((item) => item.id === id
          ? { ...item, response: { error: "API unavailable", message: error.message }, latencyMs, mode: "simulation_fallback", status: "OFFLINE" }
          : item));
        return { mode: "simulation_fallback", error: "api_unavailable" };
      }
    }

    const activeCampus = DATA.campuses.find((c) => c.id === selectedCampusId) || DATA.campuses[0];

    function handleSelectCampus(cid) {
      setSelectedCampusId(cid);
      const cmp = DATA.campuses.find((c) => c.id === cid);
      pushMcpLog("https://mcp.swiggy.com/food", "get_addresses", { campus: cmp.name });
      showToast("Switched campus to " + cmp.shortName);
    }

    function handleSelectMenu(mid) {
      setSelectedMenuId(mid);
      setOrderPlaced(null);
      const m = DATA.messMenus.find((x) => x.id === mid);
      pushMcpLog("https://mcp.swiggy.com/food", "search_menu", { query: m.rawItems, menu_day: m.dayLabel, protein_grams: m.proteinGrams });
    }

    function handleUploadMenuPhoto(file) {
      const url = URL.createObjectURL(file);
      setUploadedMenuUrl(url);
      setSelectedMenuId("tue-low-protein");
      pushMcpLog("https://mcp.swiggy.com/food", "search_menu", "Scanned uploaded mess photo '" + file.name + "' -> Detected 11g protein gap.");
      showToast("Mess menu photo scanned! AI picks highlighted.");
    }

    function handleAddSku(sku) {
      setOrderPlaced(null);
      setCart((prev) => {
        const exists = prev.find((i) => i.id === sku.id);
        if (exists) return prev.map((i) => (i.id === sku.id ? { ...i, qty: i.qty + 1 } : i));
        return [...prev, { ...sku, qty: 1 }];
      });
      const endpoint = sku.domain === "im" ? "https://mcp.swiggy.com/im" : "https://mcp.swiggy.com/food";
      const tool = sku.domain === "im" ? "update_im_cart" : "update_food_cart";
      pushMcpLog(endpoint, tool, { item_id: sku.id, name: sku.name, price: sku.price, quantity: 1 });
      showToast("Added " + sku.name + " (₹" + sku.price + ")");
    }

    function handleRemoveSku(skuId) {
      setOrderPlaced(null);
      setCart((prev) => prev.map((i) => (i.id === skuId ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0));
    }

    function handleSelectCoupon(code) {
      setSelectedCouponCode(code);
      if (code) {
        pushMcpLog("https://mcp.swiggy.com/food", "search_coupons", { coupon_code: code });
        showToast("Coupon " + code + " applied!");
      }
    }

    async function handleCheckout(finalPay) {
      setOrdering(true);
      const result = await pushMcpLog("https://mcp.swiggy.com/food", "place_food_order", {
        items: cart.map(({ id, name, price, qty }) => ({ id, name, price, quantity: qty })),
        total: finalPay,
        currency: "INR",
        campus: activeCampus.name
      });
      const content = result && result.result && result.result.structuredContent;
      const failed = Boolean(result && (result.error || (result.result && result.result.isError)));
      const status = failed ? "Request needs attention" : result && result.mode === "live" ? "Sent to Swiggy MCP" : "Demo request only";
      setOrderPlaced({ status, total: finalPay, orderId: content && content.orderId, mode: result && result.mode });
      setOrdering(false);
      showToast(failed ? "MCP could not accept the request." : result && result.mode === "live" ? "Order request sent to Swiggy MCP." : "Demo response received; no Swiggy order was placed.");
    }

    function handleScanTote() {
      setToteScanned(true);
      pushMcpLog("https://mcp.swiggy.com/food", "get_food_delivery_status", { tote_id: "TOTE-BH3", action: "scan" });
      showToast("Gate Tote QR scanned! Ready for hostel drops.");
    }

    async function handleDeliverOrder(code) {
      const order = DATA.wingRunnerOrders.find((item) => item.code === code);
      const result = await pushMcpLog("https://mcp.swiggy.com/food", "get_food_delivery_status", {
        order_code: code,
        otp: order && order.otp,
        action: "verify_delivery"
      });
      if (result && result.result && result.result.isError) {
        showToast("Delivery verification failed. Please retry.");
        return;
      }
      setRunnerOrders((prev) => prev.map((o) => (o.code === code ? { ...o, delivered: true } : o)));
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
      setClubExecuted(false);
    }

    async function handleRunClubAgent(scenario) {
      setClubExecuted(false);
      setClubRunning(true);
      setClubStep(0);
      let requestMode = "simulation_fallback";
      let failed = false;
      for (let i = 0; i < scenario.mcpFlow.length; i += 1) {
        setClubStep(Math.min(3, Math.floor((i * 3) / scenario.mcpFlow.length) + 1));
        const step = scenario.mcpFlow[i];
        const result = await pushMcpLog(step.server, step.tool, step.params);
        if (result && result.mode === "live") requestMode = "live";
        if (result && (result.error || (result.result && result.result.isError))) failed = true;
      }
      setClubStep(3);
      setClubRunning(false);
      setClubExecuted(!failed);
      showToast(failed ? "Some MCP requests need attention." : requestMode === "live" ? "MCP requests sent. Confirm provider acceptance." : "Demo plan generated; no reservation was made.");
    }

    return h(
      "div",
      null,
      h(C.Navbar, {
        selectedCampusId,
        mcpMode,
        campus: activeCampus,
        onSelectCampus: handleSelectCampus,
        searchQuery,
        onSearchChange: setSearchQuery,
        showMcpDrawer,
        onToggleMcp: () => setShowMcpDrawer((v) => !v),
        mcpCount: mcpLogs.length
      }),
      h(
        "main",
        { className: "container" },
        h(C.HeroBanner, { campus: activeCampus }),
        h(C.NavTabs, { activeTab, onSelectTab: setActiveTab }),

        activeTab === "mess-cart"
          ? h(C.MessCartTab, {
              selectedMenuId,
              onSelectMenu: handleSelectMenu,
              uploadedMenuUrl,
              campus: activeCampus,
              onUploadMenuPhoto: handleUploadMenuPhoto,
              selectedCategory,
              onSelectCategory: setSelectedCategory,
              searchQuery,
              cart,
              onAddSku: handleAddSku,
              onRemoveSku: handleRemoveSku,
              selectedCouponCode,
              onSelectCoupon: handleSelectCoupon,
              weeklyCap,
              onChangeCap: setWeeklyCap,
              onCheckout: handleCheckout,
              ordering,
              orderPlaced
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
              clubRunning,
              clubStep,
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
