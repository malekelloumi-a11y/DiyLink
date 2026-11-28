import { Router } from 'express';
import { authenticate, authorize, requireValidatedDoctor } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { Appointment } from '../models/Appointment';
import { PatientProfile } from '../models/PatientProfile';
import { notFound } from '../utils/httpError';
import { getDoctorProfileOrThrow } from '../services/profiles';
import { getPatientsOverview } from '../services/patientsOverview';

const router: Router = Router();

router.use(authenticate, authorize('medecin'), requireValidatedDoctor);

// GET /api/doctor/patients?filter=all|ctrl|ok|new&search=
router.get(
  '/patients',
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const filter = typeof req.query.filter === 'string' ? req.query.filter : 'all';
    const search = typeof req.query.search === 'string' ? req.query.search.toLowerCase() : '';

    let overview = await getPatientsOverview(doctor.labId);
    if (filter !== 'all') overview = overview.filter((o) => o.status === filter);
    if (search) {
      overview = overview.filter((o) => {
        const p = o.patient;
        return `${p.firstName} ${p.lastName}`.toLowerCase().includes(search);
      });
    }
    res.json(overview);
  }),
);

// GET /api/doctor/patients/:id — détail d'un patient de son laboratoire
router.get(
  '/patients/:id',
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const patient = await PatientProfile.findOne({ _id: req.params.id, labId: doctor.labId });
    if (!patient) throw notFound('Patient introuvable.');
    res.json(patient);
  }),
);

// GET /api/doctor/dashboard — statistiques de l'écran Demandes de RDV
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const doctor = await getDoctorProfileOrThrow(req.user!.id);
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [pending, confirmedToday, postponed] = await Promise.all([
      Appointment.countDocuments({ labId: doctor.labId, status: 'pending' }),
      Appointment.countDocuments({
        labId: doctor.labId,
        status: 'confirmed',
        updatedAt: { $gte: startOfDay },
      }),
      Appointment.countDocuments({ labId: doctor.labId, status: 'postponed' }),
    ]);

    res.json({ pending, confirmedToday, postponed });
  }),
);

export default router;
