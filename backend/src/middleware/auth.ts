import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { verifyToken } from '../utils/jwt';
import { User } from '../models/User';
import { DoctorProfile } from '../models/DoctorProfile';
import { forbidden, unauthorized } from '../utils/httpError';
import type { Role } from '../types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      throw unauthorized();
    }
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);
    if (!user || user.status === 'suspended' || user.status === 'rejected') {
      throw unauthorized('Compte inactif ou introuvable.');
    }
    req.user = { id: user.id, role: user.role };
    next();
  } catch (error) {
    next(unauthorized());
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(forbidden());
      return;
    }
    next();
  };
}

/**
 * Un médecin biologiste ne peut accéder à son espace qu'une fois son compte validé par un
 * administrateur (cf. écran Admin · Validation médecin de la maquette).
 */
export async function requireValidatedDoctor(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user || req.user.role !== 'medecin') {
      throw forbidden();
    }
    const profile = await DoctorProfile.findOne({ userId: req.user.id });
    if (!profile || profile.validationStatus !== 'validated') {
      throw forbidden('Votre compte médecin est en attente de validation par un administrateur.');
    }
    next();
  } catch (error) {
    next(error);
  }
}
