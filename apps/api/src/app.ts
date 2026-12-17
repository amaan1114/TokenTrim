import express from "express";
import { globalErrorHandler } from "./middleware/globalErrorHandler.js";
import { reportRouter } from "./modules/report/report.route.js";
export const app: express.Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//health check endpoint
app.use("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", reportRouter);
app.use(globalErrorHandler);
