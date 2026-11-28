import { Router } from 'express';
import { authenticate, authorize, requireValidatedDoctor } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { Message } from '../models/Message';
import { DoctorProfile } from '../models/DoctorProfile';
import { PatientProfile } from '../models/PatientProfile';
import { badRequest, forbidden, notFound } from '../utils/httpError';
import { getDoctorProfileOrThrow, getPatientProfileOrThrow } from '../services/profiles';
import { sendMessageSchema } from '../schemas/message';

const router: Router = Router();

router.use(authenticate);

async function resolveDoctorForPatient(patient: { labId?: unknown; referringDoctorId?: unknown }) {
  if (patient.referringDoctorId) {
    const doctor = await DoctorProfile.findById(patient.referringDoctorId);
    if (doctor) return doctor;
  }
  const doctor = await DoctorProfile.findOne({
    labId: patient.labId,
    validationStatus: 'validated',
  });
  if (!doctor) throw notFound('Aucun médecin biologiste disponible pour votre laboratoire.');
  return doctor;
}

// GET /api/messages/thread — fil de discussion du patient avec son médecin référent
router.get(
  '/thread',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const doctor = await resolveDoctorForPatient(patient);
    const messages = await Message.find({ patientId: patient.id, doctorId: doctor.id }).sort({
      createdAt: 1,
    });
    res.json({ doctor, messages });
  }),
);

// GET /api/messages/thread/:patientId — fil de discussion vu par le médecin
router.get(
  '/thread/:patientId',
  authorize('medecin'),
  requireValidatedDoctor,
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const patient = await PatientProfile.findOne({ _id: req.params.patientId, labId: doctor.labId });
    if (!patient) throw notFound('Patient introuvable.');
    const messages = await Message.find({ patientId: patient.id, doctorId: doctor.id }).sort({
      createdAt: 1,
    });
    res.json({ patient, messages });
  }),
);

// POST /api/messages — envoyer un message
router.post(
  '/',
  validateBody(sendMessageSchema),
  asyncHandler(async (req, res) => {
    if (req.user!.role === 'patient') {
      const patient = await getPatientProfileOrThrow(req.user!.id);
      const doctor = await resolveDoctorForPatient(patient);
      const message = await Message.create({
        patientId: patient.id,
        doctorId: doctor.id,
        senderRole: 'patient',
        body: req.body.body,
      });
      res.status(201).json(message);
      return;
    }
    if (req.user!.role === 'medecin') {
      if (!req.body.patientId) throw badRequest('patientId requis.');
      const doctor = await getDoctorProfileOrThrow(req.user!.id);
      const patient = await PatientProfile.findOne({
        _id: req.body.patientId,
        labId: doctor.labId,
      });
      if (!patient) throw notFound('Patient introuvable.');
      const message = await Message.create({
        patientId: patient.id,
        doctorId: doctor.id,
        senderRole: 'medecin',
        body: req.body.body,
      });
      res.status(201).json(message);
      return;
    }
    throw forbidden('Rôle non autorisé à envoyer un message.');
  }),
);

export default router;
