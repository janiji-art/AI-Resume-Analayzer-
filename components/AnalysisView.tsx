
import React from 'react';
import { AnalysisResult, ATSCheck } from '../types';
import { Card, Badge } from './UI';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface AnalysisViewProps {
  result: AnalysisResult;
}

const StatusIcon = ({ status }: { status: ATSCheck['status'] }) => {
  switch (status) {
    case 'pass': return <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
    case 'warning': return <svg className="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
    case 'fail': return <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
  }
};

const AnalysisView: React.FC<AnalysisViewProps> = ({ result }) => {
  const chartData = [
    { name: 'Match', value: result.match_score },
    { name: 'Gap', value: 100 - result.match_score },
  ];

  const COLORS = ['#4f46e5', '#f1f5f9'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Top Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-white to-slate-50">
          <h3 className="text-slate-500 font-semibold text-sm uppercase tracking-wider mb-2">Job Match Score</h3>
          <div className="relative w-40 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={0}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-extrabold text-slate-900">{result.match_score}%</span>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600 font-medium">
            {result.summary_feedback}
          </p>
        </Card>

        {/* ATS Health Check */}
        <Card className="lg:col-span-2 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-900 font-bold text-lg flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              ATS Compatibility Check
            </h3>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400 uppercase">System Score</span>
              <div className="text-2xl font-black text-indigo-600">{result.ats_score}/100</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.ats_checks.map((check, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-lg border border-slate-100 bg-white shadow-sm">
                <div className="mt-0.5"><StatusIcon status={check.status} /></div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{check.label}</h4>
                  <p className="text-xs text-slate-500 leading-tight">{check.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Suggested Summary Re-write */}
      <Card className="p-8 border-l-4 border-l-indigo-500 bg-indigo-50/30">
        <h3 className="text-indigo-900 font-bold text-lg mb-3 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Suggested Professional Summary
        </h3>
        <p className="text-indigo-800 italic leading-relaxed text-lg">
          "{result.suggested_summary}"
        </p>
        <p className="mt-3 text-xs text-indigo-400 font-medium">AI-optimized to include high-priority keywords from the job description.</p>
      </Card>

      {/* Skills Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-slate-900 font-bold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Matched Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.matched_skills.map((skill, i) => (
              <Badge key={i} variant="success">{skill}</Badge>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-slate-900 font-bold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Missing Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.missing_skills.map((skill, i) => (
              <Badge key={i} variant="error">{skill}</Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Improvement Checklist */}
      <Card className="p-8">
        <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 002-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Actionable Roadmap
        </h3>
        <div className="space-y-4">
          {result.improvement_suggestions.map((suggestion, i) => (
            <div key={i} className="flex gap-4 items-start group">
              <div className="mt-1 w-5 h-5 rounded border-2 border-slate-200 flex-shrink-0 group-hover:border-indigo-400 transition-colors" />
              <p className="text-slate-700 text-sm leading-relaxed">{suggestion}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* AI Interview Prep */}
      <Card className="p-8 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
        </div>
        <h3 className="text-indigo-400 font-bold text-lg mb-6 flex items-center gap-2 relative z-10">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
          </svg>
          AI Interview Prep: Expected Questions
        </h3>
        <div className="space-y-6 relative z-10">
          {result.interview_questions.map((question, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-800 border border-slate-700">
              <div className="text-xs font-black text-indigo-400 uppercase mb-2">Question {i + 1}</div>
              <p className="text-lg font-medium leading-snug">{question}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnalysisView;
