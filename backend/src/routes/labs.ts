import { Router } from 'express';
import { Lab } from '../models/Lab';
import { asyncHandler } from '../utils/asyncHandler';
import { notFound } from '../utils/httpError';

const router: Router = Router();

// GET /api/labs — public, utilisé par Accueil et Rendez-vous
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const labs = await Lab.find().sort({ name: 1 });
    res.json(labs);
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const lab = await Lab.findById(req.params.id);
    if (!lab) throw notFound('Laboratoire introuvable.');
    res.json(lab);
  }),
);

export default router;
