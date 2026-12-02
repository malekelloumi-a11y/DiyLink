import { Router } from 'express';
import { authenticate, authorize, requireValidatedDoctor } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { Appointment } from '../models/Appointment';
import { AnalysisType } from '../models/AnalysisType';
import { badRequest, forbidden, notFound } from '../utils/httpError';
import { getDoctorProfileOrThrow, getPatientProfileOrThrow } from '../services/profiles';
import { createAppointmentSchema, respondAppointmentSchema } from '../schemas/appointment';

const router: Router = Router();

router.use(authenticate);

// POST /api/appointments — le patient crée une demande de RDV
router.post(
  '/',
  authorize('patient'),
  validateBody(createAppointmentSchema),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const analysisType = await AnalysisType.findById(req.body.analysisTypeId);
    if (!analysisType) throw badRequest('Analyse introuvable.');

    // Le patient ne choisit plus de laboratoire à l'inscription (maquette du 2026-12-02) :
    // on le rattache à son premier laboratoire lors de sa première demande de RDV.
    if (!patient.labId) {
      patient.labId = req.body.labId;
      await patient.save();
    }

    const appointment = await Appointment.create({
      patientId: patient.id,
      labId: req.body.labId,
      analysisTypeId: analysisType.id,
      requestedDate: req.body.requestedDate,
      requestedTime: req.body.requestedTime,
      prescriberName: req.body.prescriberName,
      prescriptionFileUrl: req.body.prescriptionFileUrl,
      preparationInstructions:
        analysisType.fastingHours > 0
          ? `Jeûne strict de ${analysisType.fastingHours} h (eau autorisée)`
          : 'Sans jeûne',
      status: 'pending',
    });
    res.status(201).json(appointment);
  }),
);

// GET /api/appointments/me — demandes du patient connecté
router.get(
  '/me',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const appointments = await Appointment.find({ patientId: patient.id })
      .populate('labId')
      .populate('analysisTypeId')
      .sort({ createdAt: -1 });
    res.json(appointments);
  }),
);

// PATCH /api/appointments/:id/cancel — le patient annule sa propre demande
router.patch(
  '/:id/cancel',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: patient.id });
    if (!appointment) throw notFound('Rendez-vous introuvable.');
    appointment.status = 'cancelled';
    await appointment.save();
    res.json(appointment);
  }),
);

// GET /api/appointments — le médecin consulte les demandes de son laboratoire
router.get(
  '/',
  authorize('medecin'),
  requireValidatedDoctor,
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const filter: Record<string, unknown> = { labId: doctor.labId };
    if (status) filter.status = status;
    const appointments = await Appointment.find(filter)
      .populate({ path: 'patientId', select: 'firstName lastName patientCode' })
      .populate('analysisTypeId')
      .sort({ requestedDate: 1 });
    res.json(appointments);
  }),
);

// PATCH /api/appointments/:id/respond — le médecin confirme/refuse/reporte
router.patch(
  '/:id/respond',
  authorize('medecin'),
  requireValidatedDoctor,
  validateBody(respondAppointmentSchema),
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const appointment = await Appointment.findOne({ _id: req.params.id, labId: doctor.labId });
    if (!appointment) throw notFound('Rendez-vous introuvable.');

    const { action, confirmedDate, confirmedTime, messageToPatient } = req.body;
    if (action === 'confirm') {
      if (!confirmedDate || !confirmedTime) {
        throw badRequest('Date et heure de confirmation requises.');
      }
      appointment.status = 'confirmed';
      appointment.confirmedDate = confirmedDate;
      appointment.confirmedTime = confirmedTime;
    } else if (action === 'refuse') {
      appointment.status = 'refused';
    } else {
      appointment.status = 'postponed';
    }
    appointment.doctorId = doctor.id;
    if (messageToPatient !== undefined) appointment.messageToPatient = messageToPatient;
    await appointment.save();
    res.json(appointment);
  }),
);

export default router;
