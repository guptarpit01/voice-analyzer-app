import React, { useState, useEffect } from 'react';
import { Mic, BarChart3, History, Sparkles, User, LogOut } from 'lucide-react';
import RecordingScreen from './components/RecordingScreen';
import TranscriptScreen from './components/TranscriptScreen';
import ReportScreen from './components/ReportScreen';
import Dashboard from './components/Dashboard';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { analyzeTranscript } from './services/gemini';
import { useAuth } from './contexts/AuthContext';
import { fetchHistoryFromDB, saveHistoryToDB } from './services/api';

const FILLER_WORDS = ['um', 'uh', 'actually', 'basically', 'like', 'you know'];

const calculateFillerCount = (text) => {
  let count = 0;
  if (!text) return count;

  FILLER_WORDS.forEach(filler => {
    if (filler.includes(' ')) {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) count += matches.length;
    }
  });
  const words = text.split(/\\s+/);
  words.forEach((word) => {
    const cleanWord = word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\\-_`~()]/g, "");
    if (FILLER_WORDS.filter(f => !f.includes(' ')).includes(cleanWord)) {
      count++;
    }
  });
  return count;
};

const App = () => {
  const { user, logout, loading: authLoading } = useAuth();

  // Unauth state
  const [showAuth, setShowAuth] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);

  // Auth state
  const [view, setView] = useState('dashboard'); // dashboard, recording, transcript, report
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [currentFillerCount, setCurrentFillerCount] = useState(0);
  const [currentReport, setCurrentReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Load history from DB when user logs in
  useEffect(() => {
    if (user) {
      setIsLoading(true);
      fetchHistoryFromDB()
        .then(data => setHistory(data))
        .catch(err => console.error("History fetch error:", err))
        .finally(() => setIsLoading(false));
    }
  }, [user]);

  const handleTranscriptComplete = (transcript) => {
    setCurrentTranscript(transcript);
    const fillerCount = calculateFillerCount(transcript);
    handleAnalyze(transcript, fillerCount);
  };

  const handleAnalyze = async (transcript, fillerCount) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const report = await analyzeTranscript(transcript);
      setCurrentReport(report);
      setCurrentFillerCount(fillerCount);

      const newEntry = {
        date: new Date().toLocaleDateString(),
        ...report,
        fillerCount,
        transcript
      };

      const savedEntry = { ...newEntry, id: Date.now() }; // Temp ID before DB confirms

      try {
        const dbData = await saveHistoryToDB(newEntry);
        savedEntry.id = dbData.id;
      } catch (dbErr) {
        console.error("Failed to persist to DB. Will still show in local session:", dbErr);
      }

      setHistory([savedEntry, ...history]);
      setView('report');
    } catch (error) {
      console.error(error);
      setApiError(error.message || "An unknown error with the Gemini API occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    if (showAuth) {
      return <AuthScreen isLoginView={isLoginView} toggleView={() => setIsLoginView(!isLoginView)} />;
    }
    return <LandingPage onGetStarted={() => setShowAuth(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7]">
      <nav className="bg-white/70 backdrop-blur-xl border-b border-slate-200/50 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setView('dashboard')}
          >
            <div className="bg-gradient-to-tr from-primary to-indigo-500 p-2.5 rounded-2xl shadow-sm">
              <Mic className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Fluency</span>
          </div>

          <div className="flex gap-6 items-center">
            <button
              className={`flex items-center gap-2 font-semibold transition-colors ${view === 'dashboard' ? 'text-primary' : 'text-slate-500 hover:text-slate-800'}`}
              onClick={() => setView('dashboard')}
            >
              <BarChart3 size={18} />
              Dashboard
            </button>
            <button
              className={`flex items-center gap-2 font-semibold transition-colors ${(view === 'recording' || view === 'transcript' || view === 'report') ? 'text-primary' : 'text-slate-500 hover:text-slate-800'}`}
              onClick={() => setView('recording')}
            >
              <Mic size={18} />
              Practice
            </button>
            <button
              className={`flex items-center gap-2 font-semibold transition-colors ${view === 'progress' ? 'text-primary' : 'text-slate-500 hover:text-slate-800'}`}
              onClick={() => setView('progress')}
            >
              <History size={18} />
              Progress
            </button>
            <button
              onClick={() => setView('profile')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${view === 'profile' ? 'bg-primary text-white border-primary' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}
              title="Profile"
            >
              <User size={18} />
            </button>
            <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors" title="Logout">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 max-w-6xl w-full mx-auto py-8">
        {isLoading ? (
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold mb-2">Analyzing your speech...</h2>
            <p className="text-text-muted">Gemini is evaluating your fluency and clarity.</p>
          </div>
        ) : apiError ? (
          <div className="text-center max-w-lg mx-auto bg-red-500/10 border border-red-500/50 text-red-500 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
            <p className="text-sm mb-6">{apiError}</p>
            <button
              onClick={() => {
                setApiError(null);
                setView('dashboard');
              }}
              className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors font-semibold border border-red-500/30"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          <>
            {(view === 'dashboard' || view === 'progress') && (
              <Dashboard
                history={history}
                onStartNew={() => setView('recording')}
                defaultTab={view === 'progress' ? 'charts' : 'summary'}
              />
            )}

            {view === 'recording' && (
              <RecordingScreen
                onTranscriptComplete={handleTranscriptComplete}
              />
            )}

            {view === 'transcript' && (
              <TranscriptScreen
                initialTranscript={currentTranscript}
                onAnalyze={handleAnalyze}
              />
            )}

            {view === 'report' && (
              <ReportScreen
                report={currentReport}
                fillerCount={currentFillerCount}
                onDone={() => setView('dashboard')}
              />
            )}

            {view === 'profile' && (
              <ProfileScreen
                history={history}
                onBack={() => setView('dashboard')}
              />
            )}
          </>
        )}
      </main>

      <footer className="py-8 text-center text-text-muted text-sm">
        <p>&copy; 2024 Fluency AI. Empowering better communication.</p>
      </footer>
    </div>
  );
};

export default App;
