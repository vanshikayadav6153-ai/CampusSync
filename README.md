# Swiggy CampusSync

CampusSync is a responsive React 18 UMD frontend served by an Express backend. The MCP OAuth token stays on the server. Without a token, MCP calls return structured local demo data and the UI shows **SIMULATION MODE**.

## Run locally

```sh
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000`. Set `SWIGGY_MCP_TOKEN` in `.env` to enable upstream MCP requests. Never put this token in frontend JavaScript or commit `.env`.

## API

- `GET /api/swiggy-mcp/health` reports live or fallback mode.
- `POST /api/swiggy-mcp` accepts `{ "server": "food|im|dineout|scenes", "method": "tools/call", "params": { "name": "search_menu", "arguments": { "query": "paneer" } } }`.

The proxy restricts upstream hosts to the four Swiggy MCP endpoints, limits request bodies, sets an upstream timeout, and falls back on missing token, unauthorized responses, or upstream network errors.

## Deploy on Vercel

The Express entry point is `server.js`; static files are served from `public/`. Add `SWIGGY_MCP_TOKEN` as a server-side Production Environment Variable in Vercel to enable live mode. Without it, the deployed app remains in simulation mode.
