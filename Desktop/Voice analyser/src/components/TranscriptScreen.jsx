import React, { useState, useMemo } from 'react';
import { Edit2, Sparkles, CheckCircle } from 'lucide-react';

const FILLER_WORDS = ['um', 'uh', 'actually', 'basically', 'like', 'you know'];

const TranscriptScreen = ({ initialTranscript, onAnalyze }) => {
    const [transcript, setTranscript] = useState(initialTranscript);
    const [isEditing, setIsEditing] = useState(false);

    const analysis = useMemo(() => {
        let count = 0;
        let text = transcript;

        // Detect multi-word phrases first
        FILLER_WORDS.forEach(filler => {
            if (filler.includes(' ')) {
                const regex = new RegExp(`\\b${filler}\\b`, 'gi');
                const matches = text.match(regex);
                if (matches) count += matches.length;
            }
        });

        const words = text.split(/\s+/);
        const highlighted = [];

        // This is a simplified highlighter that marks single words
        // For phrases, it would be more complex, but for MVP we track them in count
        words.forEach((word, idx) => {
            const cleanWord = word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
            const isSingleFiller = FILLER_WORDS.filter(f => !f.includes(' ')).includes(cleanWord);

            if (isSingleFiller) {
                count++;
                highlighted.push(<span key={idx} className="filler-highlight">{word} </span>);
            } else {
                highlighted.push(word + " ");
            }
        });

        return { count, highlighted };
    }, [transcript]);

    return (
        <div className="main-content">
            <div className="glass-card">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Review Your Transcript</h2>
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="btn-secondary flex items-center gap-2"
                    >
                        {isEditing ? <CheckCircle size={18} /> : <Edit2 size={18} />}
                        {isEditing ? 'Save' : 'Edit'}
                    </button>
                </div>

                <div className="mb-4 flex gap-4">
                    <div className="bg-accent/10 border border-accent/20 px-4 py-2 rounded-xl text-accent font-semibold">
                        Filler Words Detected: {analysis.count}
                    </div>
                </div>

                {isEditing ? (
                    <textarea
                        className="w-full h-64 bg-slate-900/50 border border-border rounded-xl p-4 text-text focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg leading-relaxed"
                        value={transcript}
                        onChange={(e) => setTranscript(e.target.value)}
                    />
                ) : (
                    <div className="w-full h-64 bg-slate-900/30 border border-border rounded-xl p-4 overflow-y-auto text-lg leading-relaxed">
                        {analysis.highlighted}
                    </div>
                )}

                <div className="mt-8 flex justify-center">
                    <button
                        onClick={() => onAnalyze(transcript, analysis.count)}
                        className="btn-primary py-4 px-12 text-lg"
                    >
                        <Sparkles size={24} />
                        Analyze Fluency with AI
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TranscriptScreen;
