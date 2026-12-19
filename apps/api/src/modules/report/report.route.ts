import express from "express";
import {
  extractReportController,
  createReportController,
  getPublicReportController,
  getModelsController,
} from "./report.controller.js";

export const reportRouter: express.Router = express.Router();

reportRouter.post("/intake/extract", extractReportController);
reportRouter.post("/", createReportController);

reportRouter.get("/models", getModelsController);
reportRouter.get("/:publicId", getPublicReportController);
