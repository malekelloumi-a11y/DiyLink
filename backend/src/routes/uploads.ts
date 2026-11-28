import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { upload, fileUrl } from '../services/upload';
import { badRequest } from '../utils/httpError';

const router: Router = Router();

// POST /api/uploads — justificatif médecin, ordonnance, pièce jointe réclamation/résultat
router.post('/', authenticate, upload.single('file'), (req, res, next) => {
  if (!req.file) {
    next(badRequest('Aucun fichier reçu.'));
    return;
  }
  res.status(201).json({ url: fileUrl(req.file.filename), originalName: req.file.originalname });
});

export default router;
