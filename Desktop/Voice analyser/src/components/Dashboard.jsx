import React, { useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { Plus, Award, Activity, CheckCircle, Target, TrendingUp, Mic, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Dashboard = ({ history, onStartNew }) => {
    const { user } = useAuth();

    // Derived Aggregates
    const stats = useMemo(() => {
        if (!history.length) return null;
        const total = history.length;
        const avgFluency = Math.round(history.reduce((a, b) => a + b.fluencyScore, 0) / total);
        const avgClarity = Math.round(history.reduce((a, b) => a + b.clarityScore, 0) / total);
        const avgConfidence = Math.round(history.reduce((a, b) => a + b.confidenceScore, 0) / total);
        const bestScore = Math.max(...history.map(h => (h.fluencyScore + h.clarityScore + h.confidenceScore) / 3));

        return { total, avgFluency, avgClarity, avgConfidence, bestScore: bestScore.toFixed(1) };
    }, [history]);

    // Data shapes for Charts
    const trendData = [...history].reverse().map(h => ({
        name: h.date,
        fluency: h.fluencyScore,
        clarity: h.clarityScore,
        confidence: h.confidenceScore
    }));

    const fillerData = [...history].reverse().map(h => ({
        name: h.date,
        fillers: h.fillerCount
    }));

    // Group by week for Sessions per week Bar Chart
    const weeklySessionsData = useMemo(() => {
        const weeks = {};
        [...history].reverse().forEach(h => {
            const date = new Date(h.date);
            const w = new Date(date.setDate(date.getDate() - date.getDay())).toLocaleDateString();
            weeks[w] = (weeks[w] || 0) + 1;
        });
        return Object.entries(weeks).map(([name, count]) => ({ name: `Wk of ${name}`, count }));
    }, [history]);

    // Pie chart distribution (Count sessions averaging Low <5, Mid 5-8, High >8)
    const pieData = useMemo(() => {
        let low = 0, mid = 0, high = 0;
        history.forEach(h => {
            const avg = (h.fluencyScore + h.clarityScore + h.confidenceScore) / 3;
            if (avg >= 8) high++;
            else if (avg >= 5) mid++;
            else low++;
        });
        return [
            { name: 'Needs Work', value: low, color: '#FF2D55' },
            { name: 'Good', value: mid, color: '#5ac8fa' },
            { name: 'Excellent', value: high, color: '#34c759' }
        ];
    }, [history]);

    if (!history.length) {
        return (
            <div className="w-full h-full flex flex-col items-center py-20">
                <div className="bg-primary/10 w-24 h-24 rounded-[2rem] flex items-center justify-center mb-6">
                    <Mic className="text-primary w-12 h-12" />
                </div>
                <h1 className="text-3xl font-bold mb-3 text-slate-800 tracking-tight">Welcome, {user?.username}</h1>
                <p className="text-slate-500 mb-8 max-w-sm text-center font-medium">
                    Your analytics dashboard is waiting. Record your first speaking session to generate your communication baseline.
                </p>
                <button onClick={onStartNew} className="btn-primary px-8">
                    Start First Practice
                </button>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <header className="flex justify-between items-end mb-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-1">
                        Analytics
                    </h1>
                    <p className="text-lg text-slate-500 font-medium">Tracking {user?.username}'s progress</p>
                </div>
                <button onClick={onStartNew} className="btn-primary shadow-lg shadow-primary/20">
                    <Plus size={20} /> New Practice
                </button>
            </header>

            {/* Top Stat Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard icon={<Activity />} title="Total Sessions" value={stats.total} color="bg-indigo-50 text-indigo-500" />
                <StatCard icon={<CheckCircle />} title="Avg Fluency" tooltip="The smooth forward flow and speed of your speech." value={`${stats.avgFluency} / 10`} color="bg-blue-50 text-blue-500" />
                <StatCard icon={<Target />} title="Avg Clarity" tooltip="How crisp, clear, and easy to understand your words are." value={`${stats.avgClarity} / 10`} color="bg-purple-50 text-purple-500" />
                <StatCard icon={<Award />} title="Avg Confidence" tooltip="Level of certainty and projection in your voice." value={`${stats.avgConfidence} / 10`} color="bg-red-50 text-red-500" />
                <StatCard icon={<Award />} title="Best Overall" value={`${stats.bestScore} / 10`} color="bg-green-50 text-green-500" />
            </div>

            {/* Primary Chart Area: 3 Little Line Charts */}
            <div className="grid md:grid-cols-3 gap-6">
                <MiniLineChart title="Fluency Score Over Time" data={trendData} dataKey="fluency" color="#007AFF" />
                <MiniLineChart title="Clarity Score Over Time" data={trendData} dataKey="clarity" color="#5856D6" />
                <MiniLineChart title="Confidence Score Over Time" data={trendData} dataKey="confidence" color="#FF2D55" />
            </div>

            {/* Secondary Charts */}
            <div className="grid md:grid-cols-3 gap-6">
                {/* Filler Words History */}
                <div className="glass-card flex-1">
                    <h2 className="text-xl font-bold mb-6">Filler Words Usage</h2>
                    <div className="w-full h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={fillerData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="fillers" fill="#FF9500" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Practice Sessions Per Week */}
                <div className="glass-card flex-1">
                    <h2 className="text-xl font-bold mb-6">Sessions Per Week</h2>
                    <div className="w-full h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklySessionsData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="count" fill="#34c759" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Score Distribution */}
                <div className="glass-card">
                    <h2 className="text-xl font-bold mb-6">Execution Quality</h2>
                    <div className="w-full h-[220px] flex justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.1)' }} />
                                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Table */}
            <div className="glass-card">
                <h2 className="text-xl font-bold mb-4">Recent Sessions</h2>
                <div className="overflow-x-auto rounded-2xl border border-slate-100">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="p-4 font-semibold text-slate-500 rounded-tl-2xl">Date</th>
                                <th className="p-4 font-semibold text-slate-500">Fluency</th>
                                <th className="p-4 font-semibold text-slate-500">Clarity</th>
                                <th className="p-4 font-semibold text-slate-500">Confidence</th>
                                <th className="p-4 font-semibold text-slate-500 rounded-tr-2xl">Fillers</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                            {history.slice(0, 5).map((entry, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4 font-medium text-slate-700">{entry.date}</td>
                                    <td className="p-4"><ScoreBadge score={entry.fluencyScore} /></td>
                                    <td className="p-4"><ScoreBadge score={entry.clarityScore} /></td>
                                    <td className="p-4"><ScoreBadge score={entry.confidenceScore} /></td>
                                    <td className="p-4 text-slate-500 font-medium">{entry.fillerCount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const MiniLineChart = ({ title, data, dataKey, color }) => (
    <div className="glass-card">
        <h2 className="text-lg font-bold mb-4">{title}</h2>
        <div className="w-full h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[0, 10]} />
                    <Tooltip cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '5 5' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.1)' }} />
                    <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 3, fill: color, strokeWidth: 2 }} activeDot={{ r: 5 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    </div>
);

const StatCard = ({ icon, title, value, color, tooltip }) => (
    <div className="glass-card p-5 flex flex-col items-start hover:-translate-y-1 transition-transform relative group">
        <div className={`p-3 rounded-2xl mb-3 ${color}`}>
            {React.cloneElement(icon, { size: 24 })}
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[13px] mb-1">
            {title}
            {tooltip && (
                <div className="relative flex items-center">
                    <Info size={14} className="cursor-help hover:text-slate-800" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none">
                        {tooltip}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800 border-b-0"></div>
                    </div>
                </div>
            )}
        </div>
        <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
    </div>
);

const ScoreBadge = ({ score }) => {
    let color = 'bg-red-50 text-red-600';
    if (score >= 8) color = 'bg-green-50 text-green-600';
    else if (score >= 5) color = 'bg-blue-50 text-blue-600';
    return <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${color}`}>{score}/10</span>;
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 backdrop-blur-md border border-slate-100 shadow-float p-4 rounded-[20px]">
                <p className="font-bold text-slate-900 mb-3 ml-1">{label}</p>
                {payload.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-3 mb-1.5 last:mb-0">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-600 text-sm font-medium w-20">{entry.name}:</span>
                        <span className="font-bold text-slate-900">{entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default Dashboard;
