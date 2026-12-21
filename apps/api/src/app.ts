import express from "express";
import { globalErrorHandler } from "./middleware/globalErrorHandler.js";
import { reportRouter } from "./modules/report/report.route.js";
import { leadsRouter } from "./modules/leads/leads.route.js";
export const app: express.Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//health check endpoint
app.use("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/reports", reportRouter);
app.use("/api/leads", leadsRouter);
app.use(globalErrorHandler);

// Vercel runs the Express app from this default export. `index.ts` still listens on a port for local dev.
export default app;
