import { Op } from 'sequelize';
import Application, { ApplicationStage, ApplicationBucket } from '../models/Application.js';
import AuditLog from '../models/AuditLog.js';
import Candidate from '../models/Candidate.js';
import Role from '../models/Role.js';
import { evaluateCandidatePitch } from './llmService.js';

export const processApplication = async (applicationId: number) => {
  const application = await Application.findByPk(applicationId, {
    include: [Candidate, Role],
  });

  if (!application || !application.Candidate || !application.Role) {
    throw new Error('Application or associated data not found');
  }

  // --- STAGE 2: AI SCREEN ---
  await transitionStage(application, ApplicationStage.AI_SCREEN, 'Automatically triggered AI screening.');

  const evaluation = await evaluateCandidatePitch(
    {
      name: application.Candidate.name,
      skills: application.Candidate.skills,
      experience: application.Candidate.yearsOfExperience,
      location: application.Candidate.location,
      pitch: application.pitch,
    },
    {
      title: application.Role.title,
      requiredSkills: application.Role.requiredSkills,
      minExperience: application.Role.minExperience,
      locationConstraint: application.Role.locationConstraint,
      evaluationCriteria: application.Role.evaluationCriteria,
    }
  );

  application.score = evaluation.score;
  application.reasoning = evaluation.reasoning;
  await application.save();

  // If the candidate fails eligibility requirements, reject immediately
  if (evaluation.recommendation === 'Ineligible') {
    await transitionStage(
      application, 
      ApplicationStage.DECISION_BUCKET, 
      `Rejected in Stage 2 (AI Screen): Fails core constraints. ${evaluation.reasoning}`,
      ApplicationBucket.REJECT
    );
    return application;
  }

  // --- STAGE 3: DECISION BUCKET (For Eligible Candidates) ---
  let targetBucket = ApplicationBucket.HOLD;
  let reason = evaluation.reasoning;
  let suggestions: string[] = [];

  if (evaluation.score >= 80) {
    targetBucket = ApplicationBucket.ADVANCE;
    reason = `Strong fit identified by AI (Score: ${evaluation.score})`;
  } else if (evaluation.score >= 50) {
    targetBucket = ApplicationBucket.HOLD;
    reason = `Potential fit, moved to recruiter review (Score: ${evaluation.score})`;
  } else {
    targetBucket = ApplicationBucket.REJECT;
    reason = `Eligible but score (${evaluation.score}) is below minimum threshold.`;

    // Suggest alternate roles
    const otherRoles = await Role.findAll({
      where: {
        id: { [Op.ne]: application.roleId }
      }
    });

    suggestions = otherRoles
      .filter(r => {
        const roleSkills = r.requiredSkills.toLowerCase().split(',').map(s => s.trim());
        const candidateSkills = application.Candidate!.skills.toLowerCase();
        return roleSkills.some(skill => candidateSkills.includes(skill));
      })
      .map(r => r.title);

    if (suggestions.length > 0) {
      reason += ` Consider these alternate roles: ${suggestions.join(', ')}`;
    }
  }

  await transitionStage(
    application, 
    ApplicationStage.DECISION_BUCKET, 
    `AI screening complete. Result: ${targetBucket}. ${reason}`,
    targetBucket
  );

  return application;
};

export const transitionStage = async (
  application: Application,
  toStage: ApplicationStage,
  reason: string,
  toBucket?: ApplicationBucket
) => {
  const fromStage = application.currentStage;
  const fromBucket = application.currentBucket;

  application.currentStage = toStage;
  if (toBucket) {
    application.currentBucket = toBucket;
  }
  await application.save();

  await AuditLog.create({
    applicationId: application.id,
    fromStage,
    toStage: application.currentStage,
    fromBucket,
    toBucket: application.currentBucket,
    reason,
  });
};
