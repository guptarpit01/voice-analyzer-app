import React, { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Award, Key, Calendar, ArrowRight } from 'lucide-react';

export const ProfileScreen = ({ history, onBack }) => {
    const { user, logout } = useAuth();

    const stats = useMemo(() => {
        if (!history.length) return { best: 0, avg: 0 };
        const totalScore = history.reduce((sum, h) => sum + ((h.fluencyScore + h.clarityScore + h.confidenceScore) / 3), 0);
        const bestScore = Math.max(...history.map(h => ((h.fluencyScore + h.clarityScore + h.confidenceScore) / 3)));

        return {
            avg: (totalScore / history.length).toFixed(1),
            best: bestScore.toFixed(1)
        };
    }, [history]);

    return (
        <div className="w-full max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out py-12">
            <button onClick={onBack} className="flex items-center gap-2 text-slate-500 font-semibold hover:text-slate-800 transition-colors mb-4">
                <ArrowRight size={20} className="rotate-180" /> Back to Dashboard
            </button>

            <div className="text-center mb-10">
                <div className="w-24 h-24 bg-gradient-to-tr from-primary to-indigo-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20">
                    <User size={48} className="text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">{user?.username}</h1>
                <p className="text-slate-500 text-lg font-medium mt-1">Fluency Pro Member</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-card">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Key className="text-primary" size={20} /> Account Details
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <span className="text-slate-500 font-medium flex items-center gap-2"><Mail size={16} /> Email</span>
                            <span className="text-slate-900 font-semibold">{user?.email}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <span className="text-slate-500 font-medium flex items-center gap-2"><Calendar size={16} /> Joined</span>
                            <span className="text-slate-900 font-semibold">{new Date(user?.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                <div className="glass-card relative overflow-hidden text-white bg-slate-900 border-none">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/30 rounded-full blur-3xl -mr-20 -mt-20"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/30 rounded-full blur-3xl -ml-10 -mb-10"></div>

                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 relative z-10 text-white">
                        <Award className="text-accent" size={20} /> Lifetime Statistics
                    </h3>

                    <div className="grid grid-cols-2 gap-4 relative z-10">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                            <div className="text-white/60 text-sm font-semibold mb-1">Total Practices</div>
                            <div className="text-3xl font-extrabold text-white tracking-tight">{history.length}</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                            <div className="text-white/60 text-sm font-semibold mb-1">Avg Score</div>
                            <div className="text-3xl font-extrabold text-white tracking-tight">{stats.avg}</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 col-span-2 flex justify-between items-end">
                            <div>
                                <div className="text-white/60 text-sm font-semibold mb-1">Personal Best</div>
                                <div className="text-4xl font-extrabold text-white tracking-tight text-accent drop-shadow-md">{stats.best} <span className="text-xl text-white/50">/10</span></div>
                            </div>
                            <Award size={48} className="text-white/20" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-8 flex justify-center border-t border-slate-200">
                <button
                    onClick={logout}
                    className="text-red-500 font-bold hover:bg-red-50 px-6 py-3 rounded-2xl transition-colors"
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
};
