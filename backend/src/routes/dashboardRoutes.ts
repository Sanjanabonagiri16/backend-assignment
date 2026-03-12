import { Router, Request, Response } from 'express';
import Application, { ApplicationBucket, ApplicationStage } from '../models/Application.js';
import Candidate from '../models/Candidate.js';
import AuditLog from '../models/AuditLog.js';
import Role from '../models/Role.js';
import { transitionStage } from '../services/pipelineService.js';

const router = Router();

// GET /dashboard/role/{role_id}
router.get('/role/:roleId', async (req: Request, res: Response) => {
  const { roleId } = req.params;

  try {
    const applications = await Application.findAll({
      where: { roleId },
      include: [Candidate],
      order: [['score', 'DESC']],
    });

    const grouped = {
      [ApplicationBucket.ADVANCE]: applications.filter(a => a.currentBucket === ApplicationBucket.ADVANCE),
      [ApplicationBucket.HOLD]: applications.filter(a => a.currentBucket === ApplicationBucket.HOLD),
      [ApplicationBucket.REJECT]: applications.filter(a => a.currentBucket === ApplicationBucket.REJECT),
    };

    res.json(grouped);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /dashboard/candidate/{phone}
router.get('/candidate/:phone', async (req: Request, res: Response) => {
  const { phone } = req.params;

  try {
    const candidate = await Candidate.findOne({
      where: { phone },
      include: [{
        model: Application,
        include: [Role, AuditLog]
      }]
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /dashboard/override
router.post('/override', async (req: Request, res: Response) => {
  const { applicationId, targetBucket, reason } = req.body;

  if (!reason) {
    return res.status(400).json({ error: 'Reason is mandatory for override.' });
  }

  try {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    await transitionStage(
      application, 
      ApplicationStage.DECISION_BUCKET, 
      `Manual Override by Recruiter: ${reason}`,
      targetBucket as ApplicationBucket
    );

    res.json(application);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /dashboard/roles
router.get('/roles', async (req: Request, res: Response) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
