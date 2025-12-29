
import React, { useState, useEffect } from 'react';
import { Card, Button } from './components/UI';
import { analyzeResume } from './services/geminiService';
import { AnalysisResult } from './types';
import AnalysisView from './components/AnalysisView';
import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const App: React.FC = () => {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (result) {
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  }, [result]);

  const loadSampleData = () => {
    setResumeText(`JOHN DOE
Software Engineer | Full Stack Developer
johndoe@email.com | 555-0123

SUMMARY:
Highly motivated Software Engineer with 3 years of experience in building scalable web applications. Proficient in JavaScript, React, and Node.js.

SKILLS:
- Languages: JavaScript (ES6+), TypeScript, HTML, CSS
- Frameworks: React, Express, Tailwind CSS
- Tools: Git, Docker, AWS (S3)

EXPERIENCE:
Software Developer | Tech Solutions Inc. | 2021 - Present
- Developed and maintained 5+ high-traffic web apps using React.
- Improved application load time by 40% through code splitting and optimization.

EDUCATION:
B.S. Computer Science | State University | 2017 - 2021`);

    setJobDescription(`Senior Full Stack Developer
Role Overview:
We are looking for a Senior Developer to lead our front-end migration to Next.js and improve our backend architecture.

Requirements:
- 5+ years of software development experience.
- Deep expertise in React and Next.js.
- Strong experience with Cloud services (AWS or Azure).
- Proven ability to lead a small engineering team.
- Knowledge of Python or Go is a major plus.`);
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();

    if (extension === 'pdf') {
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n';
      }
      return fullText;
    } else if (extension === 'docx' || extension === 'doc') {
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    } else {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error("Failed to read text file"));
        reader.readAsText(file);
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsReadingFile(true);
    
    try {
      const text = await extractTextFromFile(file);
      if (!text.trim()) {
        throw new Error("The file seems to be empty or unreadable.");
      }
      setResumeText(text);
    } catch (err: any) {
      console.error("File Read Error:", err);
      setError("Could not read the file. Please try copy-pasting the text instead.");
    } finally {
      setIsReadingFile(false);
      event.target.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError("Please provide both a resume and a job description.");
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const analysis = await analyzeResume(resumeText, jobDescription);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setResumeText('');
    setJobDescription('');
  };

  return (
    <div className="min-h-screen pb-12 relative overflow-hidden bg-slate-50">
      {/* Dynamic Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="font-extrabold text-xl text-slate-900 tracking-tight">MatchEngine<span className="text-indigo-600">AI</span></h1>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" onClick={loadSampleData} className="hidden sm:flex h-9 text-xs">Load Sample</Button>
             {result && (
              <Button variant="primary" onClick={reset} className="h-9 text-xs">New Analysis</Button>
            )}
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-4 mt-12">
        {!result && !isAnalyzing && (
          <div className="text-center mb-12 animate-in fade-in zoom-in duration-1000">
            <h2 className="text-5xl font-black text-slate-900 sm:text-7xl tracking-tighter mb-6">
              Land your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">dream job</span> faster.
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Upload your resume and the job description. Our world-class AI will optimize your profile, check ATS health, and prepare you for the interview.
            </p>
          </div>
        )}

        {!result ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card className="p-8 border-none shadow-xl shadow-slate-200/50 bg-white/90 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Your Resume</h3>
                  <p className="text-xs text-slate-400 font-medium">Text or Document (PDF/DOCX)</p>
                </div>
                <label className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs cursor-pointer hover:bg-indigo-100 transition-colors">
                  {isReadingFile ? (
                    <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  )}
                  {isReadingFile ? 'Processing...' : 'Upload File'}
                  <input type="file" className="hidden" accept=".pdf,.docx,.doc,.txt" onChange={handleFileUpload} disabled={isReadingFile} />
                </label>
              </div>
              <textarea
                className="w-full h-[400px] p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-0 focus:border-indigo-400 focus:bg-white transition-all resize-none text-slate-900 font-medium text-sm leading-relaxed shadow-inner"
                placeholder="Paste your resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            </Card>

            <Card className="p-8 border-none shadow-xl shadow-slate-200/50 bg-white/90 backdrop-blur-sm">
              <div className="mb-6">
                <h3 className="text-lg font-black text-slate-900">Job Description</h3>
                <p className="text-xs text-slate-400 font-medium">What is the employer looking for?</p>
              </div>
              <textarea
                className="w-full h-[400px] p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-0 focus:border-indigo-400 focus:bg-white transition-all resize-none text-slate-900 font-medium text-sm leading-relaxed shadow-inner"
                placeholder="Paste the target job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </Card>

            {error && (
              <div className="lg:col-span-2 p-5 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3 animate-pulse">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                <span className="font-bold">{error}</span>
              </div>
            )}

            <div className="lg:col-span-2 flex flex-col items-center gap-4 mt-8">
              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing || isReadingFile || !resumeText.trim() || !jobDescription.trim()}
                className="w-full sm:w-80 h-16 text-xl font-black rounded-3xl shadow-2xl shadow-indigo-200"
              >
                {isAnalyzing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Intelligence Engine Active...
                  </>
                ) : 'Analyze Match Quality'}
              </Button>
              <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Powered by Gemini AI 3.0 Flash</p>
            </div>
          </div>
        ) : (
          <AnalysisView result={result} />
        )}
      </main>

      <footer className="mt-32 py-16 border-t border-slate-100 bg-white/50 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-slate-400 text-sm font-medium">
            &copy; {new Date().getFullYear()} MatchEngine AI. The ultimate professional career companion.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors text-sm font-bold">Privacy Policy</a>
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors text-sm font-bold">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
