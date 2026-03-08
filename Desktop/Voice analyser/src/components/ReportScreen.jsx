import React from 'react';
import {
    Award,
    Target,
    ThumbsUp,
    AlertCircle,
    Lightbulb,
    CheckCircle2,
    Trophy
} from 'lucide-react';

const ScoreCard = ({ title, score, icon: Icon, colorClass, description }) => {
    // Determine progress color
    const progressColor = score >= 8 ? '#16a34a' : score >= 5 ? '#3b82f6' : '#ea580c';

    return (
        <div className="glass-card flex flex-col items-center p-6 text-center hover:-translate-y-1 transition-transform">
            <div className={`p-4 rounded-2xl mb-3 ${colorClass}`}>
                <Icon size={28} />
            </div>
            <span className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-1">{title}</span>
            <div className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">{score}/10</div>

            <div className="w-full h-2 bg-slate-100 rounded-full mb-4 overflow-hidden shadow-inner">
                <div
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${(score / 10) * 100}%`, backgroundColor: progressColor }}
                />
            </div>

            <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
        </div>
    );
};

const ReportScreen = ({ report, fillerCount, onDone }) => {
    return (
        <div className="main-content py-8">
            <div className="text-center mb-12">
                <h1 className="text-5xl font-extrabold mb-4 text-slate-900 tracking-tight">
                    Your Fluency Report
                </h1>
                <p className="text-slate-500 text-lg font-medium">Great job! Here's how you performed today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <ScoreCard title="Fluency" score={report.fluencyScore} icon={Award} colorClass="bg-blue-50 text-blue-600" description="Measures the smooth forward flow, speed, and rhythm of your speech." />
                <ScoreCard title="Clarity" score={report.clarityScore} icon={Target} colorClass="bg-indigo-50 text-indigo-600" description="Evaluates how crisp, clear, and easy to understand your pronunciation is." />
                <ScoreCard title="Confidence" score={report.confidenceScore} icon={ThumbsUp} colorClass="bg-purple-50 text-purple-600" description="Assesses the level of certainty, tone, and projection in your voice." />
                <div className="glass-card flex flex-col items-center p-6 text-center hover:-translate-y-1 transition-transform border-red-100 bg-red-50/30">
                    <div className="p-4 bg-red-100 text-red-600 rounded-2xl mb-3">
                        <AlertCircle size={28} />
                    </div>
                    <span className="text-red-600/70 text-sm font-bold uppercase tracking-wider mb-1">Filler Words</span>
                    <div className="text-4xl font-extrabold text-red-600 tracking-tight mb-3">{fillerCount}</div>

                    <div className="w-full h-2 bg-red-100 rounded-full mb-4 overflow-hidden shadow-inner">
                        <div
                            className="h-full rounded-full transition-all duration-1000 ease-out bg-red-500"
                            style={{ width: `${Math.min((fillerCount / 10) * 100, 100)}%` }}
                        />
                    </div>

                    <p className="text-xs text-red-600/80 font-medium leading-relaxed">Counts um, ah, like, and other hesitations.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-card border-green-100 bg-green-50/30">
                    <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-green-700">
                        <Trophy size={24} />
                        Key Strengths
                    </h3>
                    <ul className="space-y-4">
                        {report.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <CheckCircle2 className="text-green-600 shrink-0 mt-1" size={18} />
                                <span className="text-slate-700 font-medium leading-relaxed">{s}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="glass-card border-orange-100 bg-orange-50/30">
                    <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-orange-700">
                        <AlertCircle size={24} />
                        Areas to Improve
                    </h3>
                    <ul className="space-y-4">
                        {report.improvementAreas.map((a, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <div className="w-2 h-2 rounded-full bg-orange-500 shrink-0 mt-2.5"></div>
                                <span className="text-slate-700 font-medium leading-relaxed">{a}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="glass-card mt-8 bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
                <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-indigo-900">
                    <Lightbulb className="text-yellow-500" size={24} />
                    Actionable Speaking Tips
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {report.speakingTips.map((tip, i) => (
                        <div key={i} className="p-5 bg-white rounded-xl shadow-sm border border-indigo-50/50">
                            <span className="text-sm font-medium text-slate-600 italic leading-relaxed">"{tip}"</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-12 flex justify-center">
                <button onClick={onDone} className="btn-primary px-12">
                    Back to Dashboard
                </button>
            </div>
        </div>
    );
};

export default ReportScreen;
