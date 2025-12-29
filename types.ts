
export interface ExtractedInfo {
  skills: string[];
  experience: string[];
  education: string[];
}

export interface ATSCheck {
  label: string;
  status: 'pass' | 'warning' | 'fail';
  detail: string;
}

export interface AnalysisResult {
  match_score: number;
  ats_score: number;
  matched_skills: string[];
  missing_skills: string[];
  improvement_suggestions: string[];
  suggested_summary: string;
  interview_questions: string[];
  summary_feedback: string;
  ats_checks: ATSCheck[];
  extracted_info: ExtractedInfo;
}

export interface AppState {
  resumeText: string;
  jobDescription: string;
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
}
