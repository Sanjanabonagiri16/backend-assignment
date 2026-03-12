import { Router, Request, Response } from 'express';
import Candidate from '../models/Candidate.js';
import Application, { ApplicationStage, ApplicationBucket } from '../models/Application.js';
import AuditLog from '../models/AuditLog.js';
import Role from '../models/Role.js';
import { processApplication } from '../services/pipelineService.js';
import { candidateSchema } from '../utils/validation.js';

const router = Router();

// POST /api/applications/apply
router.post('/apply', async (req: Request, res: Response) => {
  try {
    // Stage 1: Intake & Validation
    const validatedData = candidateSchema.parse(req.body);
    const { name, phone, skills, yearsOfExperience, location, pitch, roleId } = validatedData;

    // De-duplication: Check if candidate identity exists
    let candidate = await Candidate.findOne({ where: { phone } });

    if (!candidate) {
      candidate = await Candidate.create({
        name,
        phone,
        skills,
        yearsOfExperience,
        location,
      });
    } else {
      // Update candidate details (Identity is shared, but profile can be updated)
      await candidate.update({ name, skills, yearsOfExperience, location });
    }

    // Check if candidate already applied for THIS role
    const existingApp = await Application.findOne({ where: { candidatePhone: phone, roleId } });
    if (existingApp) {
      return res.status(400).json({ error: 'You have already applied for this role.' });
    }

    // Create Application record (Independent of candidate identity)
    const application = await Application.create({
      candidatePhone: phone,
      roleId,
      pitch,
    });

    // Log Stage 1: Intake
    await AuditLog.create({
      applicationId: application.id,
      fromStage: null,
      toStage: ApplicationStage.INTAKE,
      fromBucket: null,
      toBucket: ApplicationBucket.PENDING,
      reason: 'Candidate application submitted successfully.',
    });

    // Move to next stages (AI Screen)
    const result = await processApplication(application.id);

    res.status(201).json(result);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// GET /api/applications/:id/history
router.get('/:id/history', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const application = await Application.findByPk(parseInt(id as string), {
      include: [Candidate, Role, AuditLog],
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json(application);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
