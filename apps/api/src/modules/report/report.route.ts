import express from 'express';
import {extractReportController,createReportController,getReportsController,getModelsController} from './report.controller.js';

export const reportRouter: express.Router = express.Router();

reportRouter.post('/intake/extract',extractReportController);
reportRouter.post('/reports',createReportController);

reportRouter.get('/reports/:id',getReportsController);

reportRouter.get('/models',getModelsController);


