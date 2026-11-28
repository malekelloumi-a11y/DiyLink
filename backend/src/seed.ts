import bcrypt from 'bcryptjs';
import { connectDb } from './config/db';
import { env } from './config/env';
import { User } from './models/User';
import { Lab } from './models/Lab';
import { AnalysisType } from './models/AnalysisType';
import { DoctorProfile } from './models/DoctorProfile';
import { PatientProfile } from './models/PatientProfile';
import { Appointment } from './models/Appointment';
import { Result } from './models/Result';
import { Note } from './models/Note';
import { Message } from './models/Message';
import { Complaint } from './models/Complaint';
import { Counter } from './models/Counter';
import { generateComplaintNumber, generatePatientCode } from './services/patientCode';
import { computeInterpretation } from './services/interpretation';
import mongoose from 'mongoose';

/**
 * Peuple la base avec des données cohérentes avec la maquette : 12 laboratoires partenaires,
 * un catalogue d'analyses, un admin, des médecins (1 validé + 2 en attente), des patients de
 * démonstration avec rendez-vous / résultats / notes / réclamations.
 *
 * Usage : npm run seed (backend). Idempotent : vide les collections avant de les repeupler.
 */

const LABS = [
  { name: 'Laboratoire Les Jasmins', city: 'Hammam-Lif', address: 'Av. Habib Bourguiba', openingHours: '7h – 18h', analyzerModel: 'Cobas 8000', status: 'on', tags: ['Bilan à jeun', 'HbA1c'] },
  { name: 'Laboratoire El Manar', city: 'Tunis', address: 'Rue El Manar', openingHours: '7h – 17h', analyzerModel: 'Sysmex XN-1000', status: 'on', tags: ['HGPO', 'NFS'] },
  { name: 'Laboratoire Avicenne', city: 'Sfax', address: 'Rue Avicenne', openingHours: '7h – 18h', analyzerModel: 'Cobas 6000', status: 'on', tags: ['Bilan lipidique'] },
  { name: 'Laboratoire Carthage', city: 'Ariana', address: 'Rue de Carthage', openingHours: '7h – 16h', analyzerModel: 'Architect c4000', status: 'slow', tags: ['Glycémie'] },
  { name: 'Laboratoire Médina', city: 'Sousse', address: 'Rue de la Médina', openingHours: '7h – 18h', analyzerModel: 'Cobas 8000', status: 'on', tags: ['HbA1c', 'Bilan lipidique'] },
  { name: 'Laboratoire Bizerta Santé', city: 'Bizerte', address: 'Av. de la Santé', openingHours: '7h – 16h', analyzerModel: 'Vitros 350', status: 'off', tags: ['Glycémie'] },
  { name: 'Labo El Amal', city: 'Tunis', address: 'Centre-ville · Rue des Oliviers', openingHours: '7h – 18h', analyzerModel: 'Cobas 6000', status: 'on', tags: ['Bilan à jeun', 'HGPO'] },
  { name: 'Laboratoire Les Oliviers', city: 'Tunis', address: 'Quartier Nord · Av. de la Gare', openingHours: '7h – 16h', analyzerModel: 'Cobas 8000', status: 'on', tags: ['HbA1c', 'Bilan lipidique'] },
  { name: 'BioAnalyse Centre', city: 'Tunis', address: "Zone Est · Bd de l'Indépendance", openingHours: '6h30 – 19h', analyzerModel: 'Sysmex XN-1000', status: 'on', tags: ['HGPO'], homeSampling: true },
  { name: 'Laboratoire Ennour', city: 'Tunis', address: 'Cité Universitaire · Rue 12', openingHours: '7h – 17h', analyzerModel: 'Cobas 6000', status: 'on', tags: ['Glycémie', 'NFS'] },
  { name: 'Laboratoire 2', city: 'Tunis', address: 'Av. de la Gare', openingHours: '7h – 16h', analyzerModel: 'Cobas 6000', status: 'on', tags: ['HGPO'] },
  { name: 'Laboratoire 5', city: 'Tunis', address: 'Rue des Oliviers', openingHours: '7h – 18h', analyzerModel: 'Cobas 8000', status: 'on', tags: ['HGPO'] },
] as const;

const ANALYSIS_TYPES = [
  { code: 'gaj', name: 'Glycémie à jeun', unit: 'g/L', referenceMin: 0.7, referenceMax: 1.1, decimals: 2, fastingHours: 8, durationMinutes: 10, description: 'Dépistage et suivi du diabète' },
  { code: 'hba1c', name: 'HbA1c', unit: '%', referenceMin: 4.0, referenceMax: 6.0, decimals: 1, fastingHours: 0, durationMinutes: 10, description: 'Équilibre glycémique sur 3 mois' },
  { code: 'hgpo', name: 'HGPO (75 g)', unit: 'g/L', referenceMin: 0.7, referenceMax: 1.4, decimals: 2, fastingHours: 12, durationMinutes: 120, description: 'Dépistage du diabète gestationnel' },
  { code: 'lipid', name: 'Bilan lipidique', unit: 'g/L', referenceMin: 0.4, referenceMax: 2.0, decimals: 2, fastingHours: 12, durationMinutes: 10, description: 'Cholestérol et triglycérides' },
  { code: 'nfs', name: 'NFS', unit: '/mm3', referenceMin: 4000, referenceMax: 10000, decimals: 0, fastingHours: 0, durationMinutes: 10, description: 'Numération formule sanguine' },
] as const;

async function reset() {
  await Promise.all([
    User.deleteMany({}),
    Lab.deleteMany({}),
    AnalysisType.deleteMany({}),
    DoctorProfile.deleteMany({}),
    PatientProfile.deleteMany({}),
    Appointment.deleteMany({}),
    Result.deleteMany({}),
    Note.deleteMany({}),
    Message.deleteMany({}),
    Complaint.deleteMany({}),
    Counter.deleteMany({}),
  ]);
}

async function main() {
  await connectDb();
  await reset();

  const labs = await Lab.insertMany(LABS);
  const labByName = (name: string) => labs.find((l) => l.name === name)!;
  const analysisTypes = await AnalysisType.insertMany(ANALYSIS_TYPES);
  const typeByCode = (code: string) => analysisTypes.find((t) => t.code === code)!;

  // ---------- Administrateur ----------
  const adminPasswordHash = await bcrypt.hash(env.seedAdminPassword, 10);
  await User.create({
    email: env.seedAdminEmail,
    passwordHash: adminPasswordHash,
    role: 'admin',
    status: 'active',
  });

  // ---------- Médecins biologistes ----------
  const demoPasswordHash = await bcrypt.hash('motdepasse', 10);

  const raniaUser = await User.create({
    email: 'trabelsiRania32@gmail.com',
    passwordHash: demoPasswordHash,
    role: 'medecin',
    status: 'active',
  });
  const rania = await DoctorProfile.create({
    userId: raniaUser.id,
    firstName: 'Rania',
    lastName: 'Trabelsi',
    labId: labByName('Laboratoire Les Jasmins').id,
    licenceNumber: 'M3B04',
    validationStatus: 'validated',
    validatedAt: new Date(),
  });

  for (const [first, last, email, licence] of [
    ['Hatem', 'Bouzid', 'Hatem25.bouzid@gmail.com', 'M0J02'],
    ['Salma', 'Karoui', 'KarouiSalmaa@gmail.com', 'M1C05'],
  ] as const) {
    const user = await User.create({
      email,
      passwordHash: demoPasswordHash,
      role: 'medecin',
      status: 'pending',
    });
    await DoctorProfile.create({
      userId: user.id,
      firstName: first,
      lastName: last,
      labId: labByName('Laboratoire Bizerta Santé').id,
      licenceNumber: licence,
      validationStatus: 'pending',
    });
  }

  // ---------- Patients de démonstration ----------
  async function createPatient(opts: {
    email: string;
    firstName: string;
    lastName: string;
    labId: mongoose.Types.ObjectId;
    referringDoctorId?: mongoose.Types.ObjectId;
    diabetesType?: 'type1' | 'type2';
    createdDaysAgo?: number;
  }) {
    const user = await User.create({
      email: opts.email,
      passwordHash: demoPasswordHash,
      role: 'patient',
      status: 'active',
    });
    if (opts.createdDaysAgo) {
      user.createdAt = new Date(Date.now() - opts.createdDaysAgo * 24 * 60 * 60 * 1000);
      await user.save();
    }
    const patient = await PatientProfile.create({
      userId: user.id,
      patientCode: await generatePatientCode(),
      firstName: opts.firstName,
      lastName: opts.lastName,
      sex: 'F',
      labId: opts.labId,
      referringDoctorId: opts.referringDoctorId,
      diabetesType: opts.diabetesType ?? 'type2',
      followUpType: 'Glycémie à jeun · HbA1c',
      bloodGroup: 'A+',
      height: '1,65 m',
      weight: '68 kg',
    });
    if (opts.createdDaysAgo) {
      await PatientProfile.findByIdAndUpdate(patient.id, {
        createdAt: new Date(Date.now() - opts.createdDaysAgo * 24 * 60 * 60 * 1000),
      });
    }
    return patient;
  }

  const jasminsId = labByName('Laboratoire Les Jasmins').id;

  const amira = await createPatient({
    email: 'amira.bs@mail.tn',
    firstName: 'Amira',
    lastName: 'Ben Salah',
    labId: jasminsId,
    referringDoctorId: rania.id,
    diabetesType: 'type2',
    createdDaysAgo: 400,
  });
  const mohamed = await createPatient({
    email: 'm.trabelsi@mail.tn',
    firstName: 'Mohamed',
    lastName: 'Trabelsi',
    labId: jasminsId,
    referringDoctorId: rania.id,
    diabetesType: 'type1',
    createdDaysAgo: 200,
  });
  const sana = await createPatient({
    email: 'sana.gharbi@mail.tn',
    firstName: 'Sana',
    lastName: 'Gharbi',
    labId: jasminsId,
    referringDoctorId: rania.id,
    diabetesType: 'type2',
    createdDaysAgo: 10,
  });
  const youssef = await createPatient({
    email: 'y.mejri@mail.tn',
    firstName: 'Youssef',
    lastName: 'Mejri',
    labId: jasminsId,
    referringDoctorId: rania.id,
    diabetesType: 'type1',
    createdDaysAgo: 150,
  });

  // ---------- Rendez-vous ----------
  await Appointment.create([
    {
      patientId: amira.id,
      labId: jasminsId,
      analysisTypeId: typeByCode('hgpo').id,
      requestedDate: '2026-10-25',
      requestedTime: '10:30',
      status: 'pending',
      prescriberName: 'Dr K. Mansouri',
      preparationInstructions: 'Jeûne strict de 12 h (eau autorisée)',
    },
    {
      patientId: mohamed.id,
      labId: jasminsId,
      doctorId: rania.id,
      analysisTypeId: typeByCode('gaj').id,
      requestedDate: '2026-10-27',
      confirmedDate: '2026-10-27',
      confirmedTime: '08:30',
      status: 'confirmed',
      preparationInstructions: 'Jeûne 8 h minimum',
    },
    {
      patientId: sana.id,
      labId: jasminsId,
      analysisTypeId: typeByCode('hba1c').id,
      requestedDate: '2026-10-28',
      status: 'pending',
      preparationInstructions: 'Sans jeûne',
    },
    {
      patientId: youssef.id,
      labId: jasminsId,
      doctorId: rania.id,
      analysisTypeId: typeByCode('gaj').id,
      requestedDate: '2026-10-30',
      status: 'postponed',
      preparationInstructions: 'Jeûne 8 h minimum',
    },
  ]);

  // ---------- Résultats (historique glycémie à jeun / HbA1c pour Amira) ----------
  const gajType = typeByCode('gaj');
  const hba1cType = typeByCode('hba1c');
  const gajPoints: [string, number][] = [
    ['2026-08-18', 1.42],
    ['2026-09-08', 1.3],
    ['2026-09-29', 1.21],
    ['2026-10-20', 1.15],
    ['2026-11-10', 1.08],
  ];
  const hba1cPoints: [string, number][] = [
    ['2026-08-18', 7.6],
    ['2026-09-29', 7.1],
    ['2026-11-10', 6.6],
  ];
  for (const [sampledAt, value] of gajPoints) {
    await Result.create({
      patientId: amira.id,
      doctorId: rania.id,
      labId: jasminsId,
      analysisTypeId: gajType.id,
      value,
      unit: gajType.unit,
      referenceMin: gajType.referenceMin,
      referenceMax: gajType.referenceMax,
      interpretation: computeInterpretation(value, gajType.referenceMin, gajType.referenceMax),
      status: 'published',
      sampledAt,
      publishedAt: new Date(sampledAt),
      labComment: 'Prélèvement réalisé à jeun depuis 12 h.',
    });
  }
  for (const [sampledAt, value] of hba1cPoints) {
    await Result.create({
      patientId: amira.id,
      doctorId: rania.id,
      labId: jasminsId,
      analysisTypeId: hba1cType.id,
      value,
      unit: hba1cType.unit,
      referenceMin: hba1cType.referenceMin,
      referenceMax: hba1cType.referenceMax,
      interpretation: computeInterpretation(value, hba1cType.referenceMin, hba1cType.referenceMax),
      status: 'published',
      sampledAt,
      publishedAt: new Date(sampledAt),
    });
  }
  await Result.create({
    patientId: mohamed.id,
    doctorId: rania.id,
    labId: jasminsId,
    analysisTypeId: gajType.id,
    value: 1.64,
    unit: gajType.unit,
    referenceMin: gajType.referenceMin,
    referenceMax: gajType.referenceMax,
    interpretation: computeInterpretation(1.64, gajType.referenceMin, gajType.referenceMax),
    status: 'published',
    sampledAt: '2026-10-20',
    publishedAt: new Date('2026-10-20'),
  });
  await Result.create({
    patientId: youssef.id,
    doctorId: rania.id,
    labId: jasminsId,
    analysisTypeId: gajType.id,
    value: 1.86,
    unit: gajType.unit,
    referenceMin: gajType.referenceMin,
    referenceMax: gajType.referenceMax,
    interpretation: computeInterpretation(1.86, gajType.referenceMin, gajType.referenceMax),
    status: 'draft',
    sampledAt: '2026-10-14',
  });

  // ---------- Notes du médecin ----------
  await Note.create([
    {
      patientId: amira.id,
      doctorId: rania.id,
      subject: 'glycemie',
      message:
        'Vos valeurs baissent régulièrement depuis août et sont revenues dans la plage de référence. Continuez vos efforts sur l’alimentation et prévoyez un contrôle HbA1c le mois prochain.',
      createdAt: new Date('2026-11-10'),
    },
    {
      patientId: amira.id,
      doctorId: rania.id,
      subject: 'glycemie',
      message: 'Légère baisse, continuez la marche quotidienne.',
      createdAt: new Date('2026-10-20'),
    },
    {
      patientId: amira.id,
      doctorId: rania.id,
      subject: 'glycemie',
      message: 'Valeur encore au-dessus de la référence, à recontrôler dans 3 semaines.',
      createdAt: new Date('2026-09-29'),
    },
    {
      patientId: amira.id,
      doctorId: rania.id,
      subject: 'rappel',
      message: 'Premier bilan : glycémie élevée. Mise en place d’un suivi régulier et de conseils d’hygiène de vie.',
      createdAt: new Date('2026-08-18'),
    },
  ]);

  // ---------- Messagerie patiente ↔ médecin ----------
  await Message.create({
    patientId: amira.id,
    doctorId: rania.id,
    senderRole: 'patient',
    body: "Bonjour docteur, puis-je manger avant le prélèvement si je bois seulement de l'eau ?",
  });

  // ---------- Réclamations ----------
  await Complaint.create({
    number: await generateComplaintNumber(),
    patientId: amira.id,
    motif: 'Résultat incorrect',
    relatedAnalysis: 'Glycémie à jeun · 10 nov.',
    message:
      'La valeur de ma glycémie du 10 nov. ne correspond pas au résultat reçu du laboratoire. Pouvez-vous vérifier ?',
    priority: 'hi',
    status: 'open',
  });
  await Complaint.create({
    number: await generateComplaintNumber(),
    patientId: amira.id,
    motif: 'Retard',
    relatedAnalysis: 'Rendez-vous du 12 nov.',
    message: 'Mon rendez-vous a pris plus de 40 minutes de retard.',
    priority: 'mid',
    status: 'done',
    adminResponse: 'Nous avons signalé le retard au laboratoire, merci de votre patience.',
    resolvedAt: new Date('2026-10-23'),
  });
  await Complaint.create({
    number: await generateComplaintNumber(),
    patientId: mohamed.id,
    motif: 'Retard',
    message: 'Mon prélèvement date de 3 jours et je n’ai toujours pas de résultat.',
    priority: 'mid',
    status: 'prog',
  });

  console.log('[seed] Base peuplée avec succès.');
  console.log(`[seed] Admin : ${env.seedAdminEmail} / ${env.seedAdminPassword}`);
  console.log('[seed] Médecin validé : trabelsiRania32@gmail.com / motdepasse');
  console.log('[seed] Patiente démo : amira.bs@mail.tn / motdepasse');
}

main()
  .then(() => mongoose.connection.close())
  .catch((error) => {
    console.error('[seed] Échec :', error);
    process.exit(1);
  });
