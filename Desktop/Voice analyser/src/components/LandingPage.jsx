import React from 'react';
import { Mic, ArrowRight, ShieldCheck, Activity, BarChart2 } from 'lucide-react';

export const LandingPage = ({ onGetStarted }) => {
    return (
        <div className="min-h-screen bg-white">
            <nav className="flex justify-between items-center px-8 flex-wrap py-6">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-xl text-primary">
                        <Mic size={24} />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-slate-800">Fluency</span>
                </div>
                <button onClick={onGetStarted} className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                    Sign In
                </button>
            </nav>

            <main className="max-w-6xl mx-auto px-6 py-20 flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-600 text-sm font-semibold mb-8">
                    <SparklesIcon /> Powered by Google Gemini AI
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight max-w-4xl">
                    Master your communication. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-500 to-secondary">
                        Speak with confidence.
                    </span>
                </h1>

                <p className="text-xl text-slate-500 mb-12 max-w-2xl leading-relaxed">
                    Practice your speech, instantly eliminate filler words, and track your clarity metrics over time with a personal AI communication coach.
                </p>

                <button
                    onClick={onGetStarted}
                    className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300"
                >
                    Get Started Free
                    <ArrowRight size={20} />
                </button>

                <div className="mt-32 grid md:grid-cols-3 gap-8 text-left w-full">
                    <FeatureCard
                        icon={<Activity />}
                        title="Intelligent Tracking"
                        desc="Monitor your fluency, clarity, and confidence metrics automatically across all your practice sessions."
                    />
                    <FeatureCard
                        icon={<BarChart2 />}
                        title="Premium Analytics"
                        desc="Visualize your growth over time with beautiful, Apple-inspired charts and milestone streaks."
                    />
                    <FeatureCard
                        icon={<ShieldCheck />}
                        title="Secure & Private"
                        desc="Your sessions are safely stored to your personal profile so you can accurately track long-term progress."
                    />
                </div>
            </main>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-shadow">
        <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
        <p className="text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
);

const SparklesIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 22C12 22 12 14 18 12C12 10 12 2 12 2C12 2 12 10 6 12C12 14 12 22 12 22Z" fill="currentColor" />
    </svg>
);
