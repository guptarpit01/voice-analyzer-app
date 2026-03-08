import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, Sparkles, ArrowRight } from 'lucide-react';

export const AuthScreen = ({ isLoginView, toggleView }) => {
    const { login, register } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLoginView) {
                await login(formData.email, formData.password);
            } else {
                await register(formData.username, formData.email, formData.password);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f5f5f7]">
            <div className="max-w-md w-full glass-card p-10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent"></div>

                <div className="text-center mb-10">
                    <div className="bg-primary/5 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-soft">
                        <Sparkles className="text-primary" size={32} />
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 tracking-tight">
                        {isLoginView ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        {isLoginView
                            ? 'Sign in to review your communication analytics'
                            : 'Start tracking your fluency and clarity today'}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold border border-red-100 flex items-center justify-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {!isLoginView && (
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Username</label>
                            <div className="relative">
                                <User className="absolute left-4 top-3.5 text-slate-400" size={20} />
                                <input
                                    type="text"
                                    required
                                    className="clean-input pl-12"
                                    placeholder="Enter username"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-3.5 text-slate-400" size={20} />
                            <input
                                type="email"
                                required
                                className="clean-input pl-12"
                                placeholder="name@apple.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-3.5 text-slate-400" size={20} />
                            <input
                                type="password"
                                required
                                className="clean-input pl-12"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full flex justify-center items-center py-4 mt-8"
                    >
                        {loading
                            ? <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                            : <>
                                {isLoginView ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={20} className="ml-2" />
                            </>
                        }
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <button
                        onClick={toggleView}
                        className="text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
                    >
                        {isLoginView
                            ? "Don't have an account? Sign up"
                            : "Already have an account? Sign in"}
                    </button>
                </div>
            </div>
        </div>
    );
};
