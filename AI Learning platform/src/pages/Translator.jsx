import React, { useState } from 'react';
import { Languages, ArrowRight, Loader2, Sparkles, Volume2, Copy, Check, AlertCircle } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { validateInputLength, sanitizeInput } from '@/lib/apiHelpers';

const languages = [
    "Spanish", "French", "German", "Italian", "Portuguese",
    "Chinese (Mandarin)", "Japanese", "Korean", "Russian", "Arabic", "Hindi", "Nepali"
];

export default function Translator() {
    const [text, setText] = useState('');
    const [targetLang, setTargetLang] = useState('Spanish');
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(null);

    const handleTranslate = async () => {
        if (!text.trim() || isLoading) return;

        const validation = validateInputLength(text, 1, 1000);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setResult(null);
        setError(null);

        try {
            const sanitizedText = sanitizeInput(text);
            const prompt = `Translate the following text to ${targetLang}.
      Also provide:
      1. The translation
      2. Pronunciation guide (phonetic)
      3. Two example sentences using the translated phrase/word in context.
      
      Return ONLY a JSON object with keys: "translation", "pronunciation", "examples" (array of strings).
      
      Text: "${sanitizedText}"`;

            let responseText = await generateContent(prompt);
            responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

            const jsonStart = responseText.indexOf('{');
            const jsonEnd = responseText.lastIndexOf('}');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                responseText = responseText.substring(jsonStart, jsonEnd + 1);
            }

            const data = JSON.parse(responseText);

            if (!data.translation) {
                throw new Error('Invalid translation response. Please try again.');
            }

            setResult(data);
            toast.success(`Translated to ${targetLang}!`);
        } catch (error) {
            console.error("Translation error:", error);
            const errorMsg = error.message || "Translation failed. Please try again.";
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const speak = (txt) => {
        const utterance = new SpeechSynthesisUtterance(txt);
        window.speechSynthesis.speak(utterance);
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success("Copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-12">
            <div className="text-center space-y-4 mb-12">
                <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-linear-to-r from-indigo-400 to-purple-400">
                    AI Language Tutor
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Master new languages with context-aware translations and pronunciation guides.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="bg-card border border-border rounded-3xl p-6 space-y-4 flex flex-col h-full shadow-sm"
                >
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">English Input</label>
                        <span className="text-xs text-muted-foreground">{text.length} / 1000 chars</span>
                    </div>
                    <textarea
                        value={text}
                        onChange={(e) => {
                            setText(e.target.value);
                            setError(null);
                        }}
                        placeholder="Type something to translate..."
                        className="w-full flex-1 min-h-[200px] bg-transparent border-none resize-none focus:outline-none text-lg placeholder:text-muted-foreground/50"
                        maxLength={1000}
                    />
                </motion.div>

                <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="bg-card border border-border rounded-3xl p-6 space-y-4 flex flex-col h-full relative overflow-hidden shadow-sm"
                >
                    <div className="flex items-center justify-between z-10">
                        <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Target Language</label>
                        <select
                            value={targetLang}
                            onChange={(e) => setTargetLang(e.target.value)}
                            className="bg-muted border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                        >
                            {languages.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex-1 flex flex-col justify-center items-center text-center relative min-h-[200px]">
                        {isLoading ? (
                            <div className="flex flex-col items-center gap-4 text-indigo-400">
                                <Loader2 className="w-10 h-10 animate-spin" />
                                <span className="animate-pulse font-medium">Translating nuances...</span>
                            </div>
                        ) : result ? (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6 w-full text-left"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-4">
                                        <p className="text-3xl font-bold text-foreground leading-tight">{result.translation}</p>
                                        <div className="flex gap-2 shrink-0">
                                            <button onClick={() => speak(result.translation)} className="p-2 hover:bg-white/10 rounded-full transition-colors" title="Listen">
                                                <Volume2 className="w-5 h-5 text-indigo-400" />
                                            </button>
                                            <button onClick={() => copyToClipboard(result.translation)} className="p-2 hover:bg-white/10 rounded-full transition-colors" title="Copy">
                                                {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-muted-foreground" />}
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-lg font-mono text-indigo-400/80">/{result.pronunciation}/</p>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="text-muted-foreground/40 flex flex-col items-center gap-4">
                                <div className="p-4 rounded-full bg-white/5">
                                    <ArrowRight className="w-8 h-8" />
                                </div>
                                <p>Translation will appear here</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            <div className="flex justify-center py-4">
                <button
                    onClick={handleTranslate}
                    disabled={!text.trim() || isLoading}
                    className="group relative px-8 py-4 bg-linear-to-r from-indigo-600 to-purple-600 rounded-2xl font-semibold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    <span className="relative flex items-center gap-3">
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        Translate & Learn
                    </span>
                </button>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 text-red-500">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            <AnimatePresence>
                {result && result.examples && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="bg-card border border-border rounded-3xl p-8 space-y-6 shadow-sm"
                    >
                        <h3 className="text-xl font-semibold flex items-center gap-3">
                            <span className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500">
                                <Sparkles className="w-5 h-5" />
                            </span>
                            Context & Usage
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {result.examples.map((ex, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-4 bg-background/40 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors"
                                >
                                    <p className="text-foreground/90 leading-relaxed">"{ex}"</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
