import express from "express";
import { createLeadController } from "./leads.controller.js";

export const leadsRouter: express.Router = express.Router();

leadsRouter.post("/", createLeadController);
