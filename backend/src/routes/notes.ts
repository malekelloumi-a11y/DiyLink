import { Router } from 'express';
import { authenticate, authorize, requireValidatedDoctor } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { Note } from '../models/Note';
import { PatientProfile } from '../models/PatientProfile';
import { badRequest } from '../utils/httpError';
import { getDoctorProfileOrThrow, getPatientProfileOrThrow } from '../services/profiles';
import { createNoteSchema } from '../schemas/note';

const router: Router = Router();

router.use(authenticate);

// GET /api/notes/me — notes reçues par le patient connecté
router.get(
  '/me',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const notes = await Note.find({ patientId: patient.id })
      .populate({ path: 'doctorId', select: 'firstName lastName' })
      .sort({ createdAt: -1 });
    res.json(notes);
  }),
);

// GET /api/notes?patientId= — historique des notes envoyées par le médecin à un patient
router.get(
  '/',
  authorize('medecin'),
  requireValidatedDoctor,
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const filter: Record<string, unknown> = { doctorId: doctor.id };
    if (typeof req.query.patientId === 'string') filter.patientId = req.query.patientId;
    const notes = await Note.find(filter)
      .populate({ path: 'patientId', select: 'firstName lastName patientCode' })
      .sort({ createdAt: -1 });
    res.json(notes);
  }),
);

// POST /api/notes — le médecin envoie une note à un patient de son laboratoire
router.post(
  '/',
  authorize('medecin'),
  requireValidatedDoctor,
  validateBody(createNoteSchema),
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const patient = await PatientProfile.findOne({ _id: req.body.patientId, labId: doctor.labId });
    if (!patient) throw badRequest("Patient introuvable dans votre laboratoire.");
    const note = await Note.create({
      patientId: patient.id,
      doctorId: doctor.id,
      subject: req.body.subject,
      message: req.body.message,
    });
    res.status(201).json(note);
  }),
);

export default router;
