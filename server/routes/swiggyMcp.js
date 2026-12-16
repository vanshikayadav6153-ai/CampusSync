const express = require("express");
const { randomUUID } = require("node:crypto");

const router = express.Router();
const MCP_ENDPOINTS = Object.freeze({
  food: "https://mcp.swiggy.com/food",
  im: "https://mcp.swiggy.com/im",
  dineout: "https://mcp.swiggy.com/dineout",
  scenes: "https://mcp.swiggy.com/scenes"
});
const UPSTREAM_TIMEOUT_MS = 12000;

function readUpstreamBody(response) {
  return response.text().then((body) => {
    if (!body) return {};
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/event-stream")) {
      const dataLines = body.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim());
      for (let i = dataLines.length - 1; i >= 0; i -= 1) {
        try { return JSON.parse(dataLines[i]); } catch (_) {}
      }
      throw new Error("Swiggy MCP returned an unreadable event stream");
    }
    return JSON.parse(body);
  });
}

function simulatedContent(server, method, params) {
  const tool = params && params.name;
  const args = (params && params.arguments) || {};
  const query = String(args.query || args.prompt || "");
  if (method === "initialize") {
    return { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "CampusSync simulation", version: "1.0.0" } };
  }
  if (method === "tools/list") {
    const toolsByServer = {
      food: ["search_menu", "get_addresses", "search_coupons", "place_food_order", "get_food_delivery_status"],
      im: ["search_products", "update_im_cart"],
      dineout: ["search_dineout_venues", "reserve_table_slot"],
      scenes: ["search_events", "book_event_tickets"]
    };
    return { tools: (toolsByServer[server] || []).map((name) => ({ name, description: "CampusSync demo tool" })) };
  }
  if (method === "ping") return { ok: true };

  if (server === "food" && tool === "search_menu") {
    return { query, items: [
      { id: "egg-bhurji", name: "Boiled Eggs (4 pc)", price: 49, protein: "24g Protein" },
      { id: "paneer-bowl", name: "Paneer Tikka Wrap", price: 89, protein: "22g Protein" }
    ] };
  }
  if (server === "im" && tool === "search_products") {
    return { query, items: [
      { id: "curd-cup", name: "Amul Protein Lassi", price: 35, protein: "8g Protein" },
      { id: "protein-bar", name: "Roasted Chana Pack", price: 45, protein: "10g Protein" }
    ] };
  }
  if (server === "food" && tool === "place_food_order") {
    return { orderId: "CS-" + randomUUID().slice(0, 8).toUpperCase(), status: "confirmed", message: "Demo order accepted by CampusSync simulation." };
  }
  if (server === "dineout" && tool === "search_dineout_venues") {
    return { venues: [{ name: "The Campus Bistro", rating: 4.6, distanceKm: 3.1, pricePerHead: 320 }] };
  }
  if (server === "scenes" && tool === "search_events") {
    return { events: [{ name: "Hostel Stand-Up Night", category: "Comedy", studentPrice: 149 }] };
  }
  return { accepted: true, server, tool: tool || method, query, simulated: true, message: "No live MCP token is configured; this response is local demo data." };
}

function makeJsonRpcResponse(id, result, extra = {}) {
  return { jsonrpc: "2.0", id, result, ...extra };
}

function simulationResponse(server, method, params, id, reason) {
  const data = simulatedContent(server, method, params || {});
  const result = method === "tools/call"
    ? { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data, isError: false }
    : data;
  return makeJsonRpcResponse(id, result, {
    mode: "simulation_fallback",
    fallbackReason: reason,
    latencyMs: 0
  });
}

async function callUpstream(server, rpcRequest, token) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const startedAt = Date.now();
  try {
    const response = await fetch(MCP_ENDPOINTS[server], {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"
      },
      body: JSON.stringify(rpcRequest),
      signal: controller.signal
    });
    if (response.status === 401) return { fallback: "upstream_unauthorized", latencyMs: Date.now() - startedAt };
    if (!response.ok) {
      return { httpStatus: response.status, body: await readUpstreamBody(response), latencyMs: Date.now() - startedAt };
    }
    return { body: await readUpstreamBody(response), latencyMs: Date.now() - startedAt };
  } finally {
    clearTimeout(timeout);
  }
}

router.get("/health", async (_req, res) => {
  const token = process.env.SWIGGY_MCP_TOKEN;
  if (!token) return res.json({ ok: true, mode: "simulation_fallback", tokenConfigured: false });
  const id = randomUUID();
  const request = {
    jsonrpc: "2.0",
    id,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "swiggy-campussync", version: "1.0.0" }
    }
  };
  try {
    const result = await callUpstream("food", request, token);
    if (result.fallback) return res.json({ ok: true, mode: "simulation_fallback", tokenConfigured: true, reason: result.fallback });
    if (result.httpStatus) return res.json({ ok: true, mode: "simulation_fallback", tokenConfigured: true, reason: "upstream_http_" + result.httpStatus });
    return res.json({ ok: true, mode: "live", tokenConfigured: true });
  } catch (_) {
    return res.json({ ok: true, mode: "simulation_fallback", tokenConfigured: true, reason: "upstream_unavailable" });
  }
});

router.post("/", async (req, res) => {
  const { server, method, params = {} } = req.body || {};
  if (!Object.hasOwn(MCP_ENDPOINTS, server)) {
    return res.status(400).json({ error: "Invalid MCP server. Use food, im, dineout, or scenes." });
  }
  if (typeof method !== "string" || !["initialize", "ping", "tools/list", "tools/call"].includes(method)) {
    return res.status(400).json({ error: "Invalid JSON-RPC method." });
  }
  if (!params || typeof params !== "object" || Array.isArray(params)) {
    return res.status(400).json({ error: "params must be a JSON object." });
  }

  const id = randomUUID();
  const rpcRequest = { jsonrpc: "2.0", id, method, params };
  const token = process.env.SWIGGY_MCP_TOKEN;
  if (!token) return res.json(simulationResponse(server, method, params, id, "token_not_configured"));

  try {
    const upstream = await callUpstream(server, rpcRequest, token);
    if (upstream.fallback) return res.json(simulationResponse(server, method, params, id, upstream.fallback));
    if (upstream.httpStatus) {
      return res.status(502).json({ mode: "live", error: "Swiggy MCP returned HTTP " + upstream.httpStatus, response: upstream.body, latencyMs: upstream.latencyMs });
    }
    return res.json({ ...upstream.body, mode: "live", latencyMs: upstream.latencyMs });
  } catch (error) {
    return res.json(simulationResponse(server, method, params, id, error.name === "AbortError" ? "upstream_timeout" : "upstream_unavailable"));
  }
});

module.exports = router;
