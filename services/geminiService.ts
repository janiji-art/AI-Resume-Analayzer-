
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeResume = async (resumeText: string, jobDescription: string): Promise<AnalysisResult> => {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Analyze the following resume against the provided job description with high professional rigor.
    
    RESUME CONTENT:
    ${resumeText}
    
    JOB DESCRIPTION:
    ${jobDescription}
    
    Your task:
    1. Extract key details (skills, experience, education).
    2. Score the match (0-100) based on role alignment.
    3. Perform an ATS (Applicant Tracking System) check:
       - Check for standard headers (Experience, Education, Skills).
       - Check if contact information is detectable.
       - Rate overall ATS parse-ability.
    4. Draft a powerful "Suggested Professional Summary" (2-3 sentences) specifically optimized for this job description.
    5. Identify 3 challenging interview questions that this specific employer might ask based on the gaps in this resume.
    6. Provide clear, categorized improvement suggestions.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            match_score: { type: Type.NUMBER },
            ats_score: { type: Type.NUMBER },
            matched_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvement_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggested_summary: { type: Type.STRING },
            interview_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary_feedback: { type: Type.STRING },
            ats_checks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  status: { type: Type.STRING, description: "pass, warning, or fail" },
                  detail: { type: Type.STRING }
                },
                required: ["label", "status", "detail"]
              }
            },
            extracted_info: {
              type: Type.OBJECT,
              properties: {
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                experience: { type: Type.ARRAY, items: { type: Type.STRING } },
                education: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["skills", "experience", "education"]
            }
          },
          required: [
            "match_score", "ats_score", "matched_skills", "missing_skills", 
            "improvement_suggestions", "suggested_summary", "interview_questions", 
            "summary_feedback", "ats_checks", "extracted_info"
          ]
        },
      },
    });

    return JSON.parse(response.text || '{}') as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze resume. Please ensure your inputs are valid and try again.");
  }
};
