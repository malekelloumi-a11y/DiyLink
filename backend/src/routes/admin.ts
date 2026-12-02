import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { DoctorProfile } from '../models/DoctorProfile';
import { PatientProfile } from '../models/PatientProfile';
import { User } from '../models/User';
import { Lab } from '../models/Lab';
import { Complaint } from '../models/Complaint';
import { Product } from '../models/Product';
import { notFound } from '../utils/httpError';
import { createLabSchema, updateLabSchema } from '../schemas/lab';
import { createProductSchema, updateProductSchema } from '../schemas/product';

const router: Router = Router();

router.use(authenticate, authorize('admin'));

// ---------- Validation des médecins biologistes ----------

// GET /api/admin/doctors?status=pending&search=
router.get(
  '/doctors',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : 'pending';
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const filter: Record<string, unknown> = { validationStatus: status };
    const doctors = await DoctorProfile.find(filter)
      .populate({ path: 'userId', select: 'email' })
      .populate('labId')
      .sort({ createdAt: 1 });
    const filtered = search
      ? doctors.filter((d) =>
          `${d.firstName} ${d.lastName} ${(d.userId as any)?.email ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
      : doctors;
    res.json(filtered);
  }),
);

// PATCH /api/admin/doctors/:id/validate
router.patch(
  '/doctors/:id/validate',
  asyncHandler(async (req, res) => {
    const doctor = await DoctorProfile.findById(req.params.id);
    if (!doctor) throw notFound('Médecin introuvable.');
    doctor.validationStatus = 'validated';
    doctor.validatedBy = req.user!.id as unknown as typeof doctor.validatedBy;
    doctor.validatedAt = new Date();
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { status: 'active' });
    res.json(doctor);
  }),
);

// PATCH /api/admin/doctors/:id/reject
router.patch(
  '/doctors/:id/reject',
  asyncHandler(async (req, res) => {
    const doctor = await DoctorProfile.findById(req.params.id);
    if (!doctor) throw notFound('Médecin introuvable.');
    doctor.validationStatus = 'rejected';
    doctor.validatedBy = req.user!.id as unknown as typeof doctor.validatedBy;
    doctor.validatedAt = new Date();
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { status: 'rejected' });
    res.json(doctor);
  }),
);

// ---------- Comptes patients ----------

// GET /api/admin/patients?status=all|on&search=
router.get(
  '/patients',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const patients = await PatientProfile.find()
      .populate({ path: 'userId', select: 'email status' })
      .populate('labId')
      .populate({ path: 'referringDoctorId', select: 'firstName lastName' })
      .sort({ lastName: 1 });
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const filtered = patients.filter((p) => {
      const matchesStatus = status === 'all' || (p.userId as any)?.status === status;
      const matchesSearch =
        !search ||
        `${p.firstName} ${p.lastName} ${p.patientCode}`.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
    res.json(filtered);
  }),
);

// PATCH /api/admin/patients/:id/suspend
router.patch(
  '/patients/:id/suspend',
  asyncHandler(async (req, res) => {
    const patient = await PatientProfile.findById(req.params.id);
    if (!patient) throw notFound('Patient introuvable.');
    await User.findByIdAndUpdate(patient.userId, { status: 'suspended' });
    res.json({ message: 'Compte suspendu.' });
  }),
);

// PATCH /api/admin/patients/:id/reactivate
router.patch(
  '/patients/:id/reactivate',
  asyncHandler(async (req, res) => {
    const patient = await PatientProfile.findById(req.params.id);
    if (!patient) throw notFound('Patient introuvable.');
    await User.findByIdAndUpdate(patient.userId, { status: 'active' });
    res.json({ message: 'Compte réactivé.' });
  }),
);

// ---------- Laboratoires ----------

// GET /api/admin/labs?search=
router.get(
  '/labs',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const labs = await Lab.find(
      search ? { name: { $regex: search, $options: 'i' } } : {},
    ).sort({ name: 1 });
    const withCounts = await Promise.all(
      labs.map(async (lab) => ({
        ...lab.toObject(),
        patientsCount: await PatientProfile.countDocuments({ labId: lab.id }),
      })),
    );
    res.json(withCounts);
  }),
);

// POST /api/admin/labs
router.post(
  '/labs',
  validateBody(createLabSchema),
  asyncHandler(async (req, res) => {
    const lab = await Lab.create(req.body);
    res.status(201).json(lab);
  }),
);

// PATCH /api/admin/labs/:id
router.patch(
  '/labs/:id',
  validateBody(updateLabSchema),
  asyncHandler(async (req, res) => {
    const lab = await Lab.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!lab) throw notFound('Laboratoire introuvable.');
    res.json(lab);
  }),
);

// ---------- Produits ----------

// GET /api/admin/products?search=&status=
router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }
    const products = await Product.find(filter).populate('labIds').sort({ createdAt: -1 });
    res.json(products);
  }),
);

// POST /api/admin/products
router.post(
  '/products',
  validateBody(createProductSchema),
  asyncHandler(async (req, res) => {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  }),
);

// PATCH /api/admin/products/:id
router.patch(
  '/products/:id',
  validateBody(updateProductSchema),
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) throw notFound('Produit introuvable.');
    res.json(product);
  }),
);

// DELETE /api/admin/products/:id
router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw notFound('Produit introuvable.');
    res.status(204).end();
  }),
);

// ---------- Tableau de bord ----------

// GET /api/admin/dashboard
router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [
      totalPatients,
      activePatients,
      pendingDoctors,
      totalLabs,
      labsOnline,
      openComplaints,
      inProgressComplaints,
    ] = await Promise.all([
      PatientProfile.countDocuments(),
      User.countDocuments({ role: 'patient', status: 'active' }),
      DoctorProfile.countDocuments({ validationStatus: 'pending' }),
      Lab.countDocuments(),
      Lab.countDocuments({ status: 'on' }),
      Complaint.countDocuments({ status: 'open' }),
      Complaint.countDocuments({ status: 'prog' }),
    ]);
    res.json({
      totalPatients,
      activePatients,
      pendingDoctors,
      totalLabs,
      labsOnline,
      openComplaints,
      inProgressComplaints,
    });
  }),
);

export default router;
