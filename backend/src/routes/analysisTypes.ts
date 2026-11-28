import { Router } from 'express';
import { AnalysisType } from '../models/AnalysisType';
import { asyncHandler } from '../utils/asyncHandler';

const router: Router = Router();

// GET /api/analysis-types — public, catalogue des analyses
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const types = await AnalysisType.find().sort({ name: 1 });
    res.json(types);
  }),
);

export default router;
