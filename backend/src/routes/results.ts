import { Router } from 'express';
import { authenticate, authorize, requireValidatedDoctor } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { Result } from '../models/Result';
import { AnalysisType } from '../models/AnalysisType';
import { PatientProfile } from '../models/PatientProfile';
import { badRequest, notFound } from '../utils/httpError';
import { getDoctorProfileOrThrow, getPatientProfileOrThrow } from '../services/profiles';
import { computeInterpretation } from '../services/interpretation';
import { createResultSchema, updateResultSchema } from '../schemas/result';

const router: Router = Router();

router.use(authenticate);

// GET /api/results/me — résultats publiés du patient connecté, filtrables par type d'analyse
router.get(
  '/me',
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const patient = await getPatientProfileOrThrow(req.user!.id);
    const filter: Record<string, unknown> = { patientId: patient.id, status: 'published' };
    if (typeof req.query.type === 'string') {
      const type = await AnalysisType.findOne({ code: req.query.type });
      if (type) filter.analysisTypeId = type.id;
    }
    const results = await Result.find(filter)
      .populate('analysisTypeId')
      .sort({ sampledAt: 1 });
    res.json(results);
  }),
);

// POST /api/results — le médecin saisit un résultat (brouillon ou publication)
router.post(
  '/',
  authorize('medecin'),
  requireValidatedDoctor,
  validateBody(createResultSchema),
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const patient = await PatientProfile.findById(req.body.patientId);
    if (!patient) throw badRequest('Patient introuvable.');
    const analysisType = await AnalysisType.findById(req.body.analysisTypeId);
    if (!analysisType) throw badRequest('Analyse introuvable.');

    const interpretation = computeInterpretation(
      req.body.value,
      analysisType.referenceMin,
      analysisType.referenceMax,
    );

    const result = await Result.create({
      patientId: patient.id,
      doctorId: doctor.id,
      labId: doctor.labId,
      analysisTypeId: analysisType.id,
      appointmentId: req.body.appointmentId,
      value: req.body.value,
      unit: req.body.unit,
      referenceMin: analysisType.referenceMin,
      referenceMax: analysisType.referenceMax,
      interpretation,
      status: req.body.status,
      labComment: req.body.labComment,
      attachmentUrl: req.body.attachmentUrl,
      sampledAt: req.body.sampledAt,
      publishedAt: req.body.status === 'published' ? new Date() : undefined,
    });
    res.status(201).json(result);
  }),
);

// PATCH /api/results/:id — mise à jour / publication d'un brouillon
router.patch(
  '/:id',
  authorize('medecin'),
  requireValidatedDoctor,
  validateBody(updateResultSchema),
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const result = await Result.findOne({ _id: req.params.id, doctorId: doctor.id }).select(
      '+labComment',
    );
    if (!result) throw notFound('Résultat introuvable.');

    if (req.body.value !== undefined || req.body.analysisTypeId) {
      const analysisType = await AnalysisType.findById(
        req.body.analysisTypeId ?? result.analysisTypeId,
      );
      if (!analysisType) throw badRequest('Analyse introuvable.');
      result.referenceMin = analysisType.referenceMin;
      result.referenceMax = analysisType.referenceMax;
      if (req.body.value !== undefined) {
        result.value = req.body.value;
        result.interpretation = computeInterpretation(
          req.body.value,
          analysisType.referenceMin,
          analysisType.referenceMax,
        );
      }
    }
    if (req.body.unit !== undefined) result.unit = req.body.unit;
    if (req.body.labComment !== undefined) result.labComment = req.body.labComment;
    if (req.body.attachmentUrl !== undefined) result.attachmentUrl = req.body.attachmentUrl;
    if (req.body.sampledAt !== undefined) result.sampledAt = req.body.sampledAt;
    if (req.body.status && req.body.status !== result.status) {
      result.status = req.body.status;
      if (req.body.status === 'published') result.publishedAt = new Date();
    }
    await result.save();
    res.json(result);
  }),
);

// GET /api/results — saisies récentes du médecin connecté (optionnel ?patientId=)
router.get(
  '/',
  authorize('medecin'),
  requireValidatedDoctor,
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const filter: Record<string, unknown> = { doctorId: doctor.id };
    if (typeof req.query.patientId === 'string') filter.patientId = req.query.patientId;
    const results = await Result.find(filter)
      .select('+labComment')
      .populate({ path: 'patientId', select: 'firstName lastName patientCode' })
      .populate('analysisTypeId')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(results);
  }),
);

export default router;
