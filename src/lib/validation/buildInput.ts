import { z } from 'zod';
import { ServiceModelSchema } from './researchInput';

export const BuildRequestSchema = z.object({
  serviceModel: ServiceModelSchema,
  mode: z.enum(['b', 'c']).optional().default('c'),
  userProfile: z.object({
    technicalSkillLevel: z.enum(['none', 'basic', 'intermediate', 'advanced']).optional(),
    budgetRange: z.string().optional(),
    timeCommitment: z.string().optional(),
    preferredStack: z.string().optional(),
  }).optional(),
});

export type BuildRequestType = z.infer<typeof BuildRequestSchema>;
