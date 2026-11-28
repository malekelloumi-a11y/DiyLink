import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { Complaint } from '../models/Complaint';
import { notFound } from '../utils/httpError';
import { getPatientProfileOrThrow } from '../services/profiles';
import { generateComplaintNumber } from '../services/patientCode';
import { createComplaintSchema, respondComplaintSchema } from '../schemas/complaint';

const router: Router = Router();

router.use(authenticate);

// POST /api/complaints — le patient envoie une réclamation
router.post(
  '/',
  authorize('patient'),
  validateBody(createComplaintSchema),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const complaint = await Complaint.create({
      number: await generateComplaintNumber(),
      patientId: patient.id,
      motif: req.body.motif,
      relatedAnalysis: req.body.relatedAnalysis,
      message: req.body.message,
      attachmentUrl: req.body.attachmentUrl,
    });
    res.status(201).json(complaint);
  }),
);

// GET /api/complaints/me — réclamations du patient connecté
router.get(
  '/me',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const complaints = await Complaint.find({ patientId: patient.id }).sort({ createdAt: -1 });
    res.json(complaints);
  }),
);

// GET /api/complaints — l'administrateur consulte toutes les réclamations
router.get(
  '/',
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const complaints = await Complaint.find(filter)
      .populate({ path: 'patientId', select: 'firstName lastName patientCode' })
      .sort({ createdAt: -1 });
    res.json(complaints);
  }),
);

// GET /api/complaints/:id — détail (admin)
router.get(
  '/:id',
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const complaint = await Complaint.findById(req.params.id).populate({
      path: 'patientId',
      select: 'firstName lastName patientCode',
    });
    if (!complaint) throw notFound('Réclamation introuvable.');
    res.json(complaint);
  }),
);

// PATCH /api/complaints/:id/respond — l'administrateur répond au patient
router.patch(
  '/:id/respond',
  authorize('admin'),
  validateBody(respondComplaintSchema),
  asyncHandler(async (req, res) => {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) throw notFound('Réclamation introuvable.');
    complaint.adminResponse = req.body.adminResponse;
    complaint.assignedAdminId = req.user!.id as unknown as typeof complaint.assignedAdminId;
    if (complaint.status === 'open') complaint.status = 'prog';
    await complaint.save();
    res.json(complaint);
  }),
);

// PATCH /api/complaints/:id/resolve — l'administrateur marque une réclamation résolue
router.patch(
  '/:id/resolve',
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) throw notFound('Réclamation introuvable.');
    complaint.status = 'done';
    complaint.resolvedAt = new Date();
    await complaint.save();
    res.json(complaint);
  }),
);

export default router;
