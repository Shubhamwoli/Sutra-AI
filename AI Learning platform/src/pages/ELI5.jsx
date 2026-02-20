import React, { useState } from 'react';
import { Baby, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateContent } from '@/lib/gemini';
import { validateInputLength, sanitizeInput } from '@/lib/apiHelpers';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';

export default function ELI5() {
    const [topic, setTopic] = useState('');
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const { educationLevel } = useStore();

    const handleExplain = async () => {
        if (!topic.trim() || isLoading) return;

        const validation = validateInputLength(topic, 2, 200);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setError(null);
        setExplanation('');

        try {
            const sanitizedTopic = sanitizeInput(topic);
            const prompt = `Explain the following topic in very simple terms that a 5-year-old could understand. Use simple words, analogies, and examples. Education level: ${educationLevel}.
      
      Topic: ${sanitizedTopic}`;

            const response = await generateContent(prompt);

            if (!response) {
                throw new Error('No explanation generated. Please try again.');
            }

            setExplanation(response);
            toast.success('Explanation generated successfully!');
        } catch (err) {
            console.error("ELI5 error:", err);
            const errorMsg = err.message || "Error generating explanation. Please try again.";
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="mb-6">
                <div>
                    <h1 className="text-3xl font-bold">ELI5 - Explain Like I'm 5</h1>
                    <p className="text-muted-foreground">Complex concepts explained in simple terms anyone can understand.</p>
                </div>
            </div>

            <div className="flex gap-3">
                <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter a topic you want explained simply..."
                    onKeyDown={(e) => e.key === 'Enter' && handleExplain()}
                    maxLength={200}
                    className="flex-1 bg-card border border-border rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                />
                <button
                    onClick={handleExplain}
                    disabled={!topic.trim() || isLoading}
                    className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-sky-500/25"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    Explain
                </button>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center gap-3 text-red-500">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {explanation && (
                <div className="bg-card border border-border rounded-xl p-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-sky-400 via-purple-400 to-pink-400" />
                    <div className="prose prose-lg max-w-none">
                        <ReactMarkdown>{explanation}</ReactMarkdown>
                    </div>
                </div>
            )}
        </div>
    );
}
