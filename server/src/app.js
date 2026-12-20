const cors = require("cors");
const express = require("express");
const bugController = require("./controllers/bugController");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const bugRoutes = require("./routes/bugRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    success: true,
    data: { status: "ok" },
  });
});

app.use("/api/bugs", bugRoutes);
app.get("/api/dashboard/stats", bugController.getDashboardStats);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
