import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface LLMEvaluationResult {
  score: number;
  reasoning: string;
  recommendation: 'Eligible' | 'Ineligible';
  constraintsPassed: string[];
  constraintsFailed: string[];
}

export const evaluateCandidatePitch = async (
  candidate: { 
    name: string; 
    skills: string; 
    experience: number; 
    location: string; 
    pitch: string 
  },
  role: { 
    title: string; 
    requiredSkills: string; 
    minExperience: number; 
    locationConstraint: string; 
    evaluationCriteria: string 
  }
): Promise<LLMEvaluationResult> => {
  const model = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });

  const prompt = `
You are an expert AI Recruitment Specialist evaluating a candidate for the role of ${role.title}.

### ROLE REQUIREMENTS:
- **Required Skills**: ${role.requiredSkills}
- **Minimum Experience**: ${role.minExperience} years
- **Location Constraint**: ${role.locationConstraint}
- **Evaluation Criteria**: ${role.evaluationCriteria}

### CANDIDATE DATA:
- **Name**: ${candidate.name}
- **Skills**: ${candidate.skills}
- **Experience**: ${candidate.experience} years
- **Location**: ${candidate.location}
- **Pitch**: "${candidate.pitch}"

### YOUR TASK:
Evaluate the candidate's pitch and profile against the role criteria. 
1. **Fit Score (0-100)**: 
   - **80-100**: Exceptional fit, meets all core and most secondary requirements.
   - **50-79**: Good foundational fit (e.g., strong language/industry match) but missing some specific experiences, skills, or constraints. **Use this range for candidates you believe are worth a recruiter's manual review.**
   - **0-49**: Significant mismatch in core technical abilities or industry.
2. **Reasoning**: Provide a concise summary (2-3 sentences).
3. **Recommendation**: 
   - **'Eligible'**: Use this if the candidate shows a **strong foundation** relevant to the role. They do NOT need to be a perfect match to be 'Eligible'.
   - **'Ineligible'**: Use this ONLY for complete mismatches (e.g., zero relevant skills).
4. **Constraints**: Specifically list which constraints passed or failed.

### OUTPUT FORMAT:
Return ONLY a valid JSON object with the following keys:
{
  "score": number, 
  "reasoning": string,
  "recommendation": "Eligible" | "Ineligible",
  "constraintsPassed": string[],
  "constraintsFailed": string[]
}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from potential markdown blocks
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse LLM response as JSON");
    }
    
    return JSON.parse(jsonMatch[0]) as LLMEvaluationResult;
  } catch (error) {
    console.error('LLM Evaluation Error:', error);
    // Fallback in case of API failure (though requirement says real LLM)
    return {
      score: 0,
      reasoning: "Error during AI evaluation. Please check logs.",
      recommendation: "Ineligible",
      constraintsPassed: [],
      constraintsFailed: ["AI Evaluation Error"]
    };
  }
};
