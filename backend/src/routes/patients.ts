import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { getPatientProfileOrThrow } from '../services/profiles';
import { updatePatientProfileSchema } from '../schemas/patient';

const router: Router = Router();

router.use(authenticate, authorize('patient'));

// GET /api/patients/me
router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const profile = await getPatientProfileOrThrow(req.user!.id);
    await profile.populate(['labId', 'referringDoctorId']);
    res.json(profile);
  }),
);

// PATCH /api/patients/me
router.patch(
  '/me',
  validateBody(updatePatientProfileSchema),
  asyncHandler(async (req, res) => {
    const profile = await getPatientProfileOrThrow(req.user!.id);
    Object.assign(profile, req.body);
    await profile.save();
    res.json(profile);
  }),
);

export default router;
