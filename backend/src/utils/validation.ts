import { z } from 'zod';

export const candidateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  skills: z.string().min(1, "Skills are required"),
  yearsOfExperience: z.number().min(0, "Experience cannot be negative"),
  location: z.string().min(1, "Location is required"),
  pitch: z.string().min(20, "Pitch should be at least 20 characters (approx. 2-3 sentences)"),
  roleId: z.string().min(1, "Role selection is required"),
});

export type CandidateInput = z.infer<typeof candidateSchema>;
