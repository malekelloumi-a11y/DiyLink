import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { PatientProfile } from '../models/PatientProfile';
import { DoctorProfile } from '../models/DoctorProfile';
import { Lab } from '../models/Lab';
import { env, isProd } from '../config/env';
import { signToken, verifyToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';
import { badRequest, conflict, notFound, unauthorized } from '../utils/httpError';
import { validateBody } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { generatePatientCode } from '../services/patientCode';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../schemas/auth';

const router: Router = Router();

const baseCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax' as const,
};
const cookieOptions = { ...baseCookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 };

function setAuthCookie(res: import('express').Response, userId: string, role: 'patient' | 'medecin' | 'admin') {
  const token = signToken({ sub: userId, role });
  res.cookie(env.cookieName, token, cookieOptions);
}

async function serializeMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw notFound('Utilisateur introuvable.');
  const base = {
    id: user.id,
    email: user.email,
    role: user.role,
    locale: user.locale,
    status: user.status,
  };
  if (user.role === 'patient') {
    const profile = await PatientProfile.findOne({ userId: user.id }).populate('labId');
    return { ...base, profile };
  }
  if (user.role === 'medecin') {
    const profile = await DoctorProfile.findOne({ userId: user.id }).populate('labId');
    return { ...base, profile };
  }
  return base;
}

// POST /api/auth/register
router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as import('zod').infer<typeof registerSchema>;
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw conflict('Un compte existe déjà avec cette adresse e-mail.');
    }
    const passwordHash = await bcrypt.hash(data.password, 10);

    if (data.role === 'patient') {
      // Le patient ne choisit pas de laboratoire à l'inscription : il est rattaché à son
      // premier laboratoire lors de sa première demande de rendez-vous.
      const user = await User.create({
        email: data.email,
        passwordHash,
        role: 'patient',
        locale: data.locale ?? 'fr',
        status: 'active',
      });
      const patientCode = await generatePatientCode();
      await PatientProfile.create({
        userId: user.id,
        patientCode,
        firstName: data.firstName,
        lastName: data.lastName,
      });
      setAuthCookie(res, user.id, 'patient');
      res.status(201).json(await serializeMe(user.id));
      return;
    }

    // Médecin biologiste : compte créé en attente de validation admin. Le médecin déclare
    // directement son laboratoire (plus de justificatif/numéro de licence à l'inscription).
    if (!data.labId) {
      throw badRequest('Le laboratoire est requis.');
    }
    const lab = await Lab.findById(data.labId);
    if (!lab) {
      throw badRequest('Laboratoire introuvable.');
    }
    const user = await User.create({
      email: data.email,
      passwordHash,
      role: 'medecin',
      locale: data.locale ?? 'fr',
      status: 'pending',
    });
    await DoctorProfile.create({
      userId: user.id,
      firstName: data.firstName,
      lastName: data.lastName,
      labId: lab.id,
      analyserName: data.analyserName,
      validationStatus: 'pending',
    });
    setAuthCookie(res, user.id, 'medecin');
    res.status(201).json(await serializeMe(user.id));
  }),
);

// POST /api/auth/login
router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as import('zod').infer<typeof loginSchema>;
    const user = await User.findOne({ email });
    if (!user) throw unauthorized('E-mail ou mot de passe incorrect.');
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw unauthorized('E-mail ou mot de passe incorrect.');
    if (user.status === 'suspended') throw unauthorized('Ce compte a été suspendu.');
    if (user.status === 'rejected') throw unauthorized("Votre demande d'inscription a été rejetée.");
    user.lastLoginAt = new Date();
    await user.save();
    setAuthCookie(res, user.id, user.role);
    res.json(await serializeMe(user.id));
  }),
);

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie(env.cookieName, baseCookieOptions);
  res.status(204).send();
});

// GET /api/auth/me
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json(await serializeMe(req.user!.id));
  }),
);

// POST /api/auth/forgot-password
// Pas de service d'envoi d'e-mail configuré : on génère un jeton de courte durée et on le
// journalise côté serveur (remplacer par un envoi SMTP réel en production).
router.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body as import('zod').infer<typeof forgotPasswordSchema>;
    const user = await User.findOne({ email });
    if (user) {
      const token = jwt.sign({ sub: user.id, purpose: 'reset' }, env.jwtSecret, {
        expiresIn: '1h',
      });
      console.log(`[auth] Lien de réinitialisation pour ${email} : /reset-password?token=${token}`);
    }
    res.json({ message: 'Si cet e-mail existe, un lien de réinitialisation a été envoyé.' });
  }),
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body as import('zod').infer<typeof resetPasswordSchema>;
    let payload: { sub: string; purpose: string };
    try {
      payload = verifyToken(token) as unknown as { sub: string; purpose: string };
    } catch {
      throw badRequest('Lien de réinitialisation invalide ou expiré.');
    }
    if (payload.purpose !== 'reset') throw badRequest('Lien de réinitialisation invalide.');
    const user = await User.findById(payload.sub);
    if (!user) throw notFound('Utilisateur introuvable.');
    user.passwordHash = await bcrypt.hash(password, 10);
    await user.save();
    res.json({ message: 'Mot de passe mis à jour.' });
  }),
);

export default router;
