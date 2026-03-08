import React, { useState, useEffect, useRef } from 'react';
import { Mic, Pause, Square, Loader2, Check, RotateCcw, Info } from 'lucide-react';

const RecordingScreen = ({ onTranscriptComplete }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const [transcript, setTranscript] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const recognitionRef = useRef(null);
    const timerRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setErrorMsg("Your browser does not support the Web Speech API. Please try Google Chrome.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }
            if (finalTranscript) {
                setTranscript((prev) => prev + finalTranscript);
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            if (event.error === 'not-allowed') {
                setErrorMsg("Microphone access denied. Please allow microphone permissions.");
                stopRecording();
            }
        };

        // Handle auto-stops (browsers sometimes stop continuous recognition when silent)
        recognition.onend = () => {
            // We can't access stale state easily here in onend without refs, 
            // but we can rely on the user explicitly stopping it.
            // If it stops unexpectedly while we think we are recording, 
            // we should probably stop the UI timer too to prevent a desync.
            console.log("Recognition ended naturally");
        };

        return () => {
            if (recognition) recognition.stop();
            clearInterval(timerRef.current);
        };
    }, []);

    // We only restart recognition if it ended unexpectedly and we still want to record
    // But continuous=true usually handles brief pauses correctly in Chrome.

    // Auto-stop at 60 seconds is handled by the timer

    const startRecording = () => {
        if (!recognitionRef.current) return;

        setErrorMsg('');
        setIsRecording(true);

        try {
            recognitionRef.current.start();
        } catch (e) {
            // Sometimes it throws if already started
            console.warn("Recognition already started or failed to start:", e);
            if (e.name !== 'InvalidStateError') {
                setErrorMsg("Failed to start recording. Please ensure you have granted microphone permissions and are using localhost/HTTPS.");
                setIsRecording(false);
                return;
            }
        }

        timerRef.current = setInterval(() => {
            setDuration((d) => {
                if (d >= 59) {
                    clearInterval(timerRef.current);
                    setTimeout(() => stopRecording(), 100);
                    return 60;
                }
                return d + 1;
            });
        }, 1000);
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        clearInterval(timerRef.current);
        setIsRecording(false);
    };

    const handleReset = () => {
        setDuration(0);
        setTranscript('');
        setErrorMsg('');
        setIsRecording(false);
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        clearInterval(timerRef.current);
    };

    const handleSubmit = () => {
        onTranscriptComplete(transcript || ' ');
    };

    return (
        <div className="flex flex-col items-center justify-center gap-8 py-20 w-full max-w-2xl mx-auto">
            <div className="text-center w-full">
                <h2 className="text-4xl font-extrabold mb-6 text-slate-900 tracking-tight">Speech Analysis</h2>
                <div className="bg-white p-6 sm:p-8 rounded-[24px] shadow-sm border border-slate-100 max-w-lg mx-auto text-left relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                    <span className="block font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Info size={18} className="text-primary" /> Instructions
                    </span>
                    <p className="text-slate-600 font-medium leading-relaxed mb-4">
                        Hit the large microphone button below and begin speaking naturally. When you are done, click the stop button to submit your speech. Our AI will automatically transcribe and analyze your response for fluency, clarity, and confidence.
                    </p>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg tracking-wider uppercase">Limit</span>
                        <span className="text-sm font-semibold text-slate-500">60 seconds maximum</span>
                    </div>
                </div>
            </div>

            {errorMsg && (
                <div className="bg-red-50 border border-red-100 text-red-600 rounded-2xl p-4 max-w-md text-center text-sm font-semibold shadow-sm">
                    {errorMsg}
                </div>
            )}

            <div className="flex gap-6 items-center justify-center mt-8">
                {(!isRecording && duration > 0) && (
                    <button
                        onClick={handleReset}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full w-14 h-14 flex justify-center items-center transition-all hover:scale-105"
                        title="Discard and restart"
                    >
                        <RotateCcw size={22} />
                    </button>
                )}

                <div className="relative flex justify-center items-center">
                    {isRecording && (
                        <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
                    )}
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-float z-10 ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-blue-600'}`}
                    >
                        {isRecording ? <Square size={36} fill="white" className="text-white" /> : <Mic size={48} className="text-white" />}
                    </button>
                </div>

                {(!isRecording && duration > 0) && (
                    <button
                        onClick={handleSubmit}
                        className="bg-green-500 hover:bg-green-600 text-white rounded-full w-14 h-14 flex items-center justify-center font-bold transition-transform hover:scale-105 shadow-md shadow-green-500/25"
                    >
                        <Check size={28} />
                    </button>
                )}
            </div>

            <div className="text-6xl font-sans font-extrabold tracking-tighter text-slate-800 my-4">
                00:{duration.toString().padStart(2, '0')}
            </div>

            <div className="w-full max-w-sm h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <div
                    className="h-full bg-gradient-to-r from-primary to-indigo-500 transition-all duration-1000 ease-linear rounded-full"
                    style={{ width: `${(duration / 60) * 100}%` }}
                ></div>
            </div>

            {isRecording && (
                <p className="text-primary flex items-center gap-2 animate-pulse mt-4 font-semibold">
                    <Loader2 className="animate-spin" size={18} />
                    Listening down to the syllable...
                </p>
            )}
        </div>
    );
};

export default RecordingScreen;
