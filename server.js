require("dotenv").config();
const express = require("express");
const path = require("node:path");
const swiggyMcpRouter = require("./server/routes/swiggyMcp");

const app = express();
const port = Number(process.env.PORT) || 3000;
const publicDir = path.join(__dirname, "public");

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use("/api/swiggy-mcp", swiggyMcpRouter);
app.use(express.static(publicDir, { dotfiles: "deny", extensions: ["html"] }));
app.use((error, _req, res, _next) => {
  console.error("Request failed:", error.message);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  res.status(status).json({ error: status >= 500 ? "Internal server error" : error.message });
});

if (require.main === module) {
  app.listen(port, () => console.log("CampusSync listening on port " + port));
}

module.exports = app;
