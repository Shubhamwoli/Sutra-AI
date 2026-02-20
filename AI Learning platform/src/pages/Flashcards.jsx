import React, { useState } from 'react';
import { StickyNote, RotateCw, Loader2, Plus, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateContent } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';
import { parseJSONArray } from '@/lib/jsonUtils';

export default function Flashcards() {
    const [topic, setTopic] = useState('');
    const [flashcards, setFlashcards] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [flippedCards, setFlippedCards] = useState({});
    const [error, setError] = useState(null);

    const handleGenerate = async () => {
        if (!topic.trim() || isLoading) return;

        const validation = validateInputLength(topic, 2, 100);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setFlashcards([]);
        setFlippedCards({});
        setError(null);

        try {
            const prompt = `Generate 5 concise study flashcards about "${topic}" in English.
      Return ONLY a JSON array of 5 objects. Each object must have:
      - "front": A clear, short question or term
      - "back": A concise, accurate answer or definition
      
      Example: [{"front": "What is 2+2?", "back": "4"}]
      
      Do not include markdown. Just raw JSON.`;

            const responseText = await generateContent(prompt);
            
            const result = parseJSONArray(responseText, {
                minItems: 3,
                requiredFields: ['front', 'back']
            });

            if (!result.success) {
                throw new Error(result.error);
            }

            setFlashcards(result.data);
            toast.success(`Generated ${result.data.length} flashcards on ${topic}!`);
        } catch (error) {
            console.error("Flashcard generation error:", error);
            const errorMsg = error.message || "Failed to generate flashcards. Please try again.";
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleFlip = (index) => {
        setFlippedCards(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">AI Flashcard Creator</h1>
                <p className="text-muted-foreground">Master any subject with AI-generated study cards.</p>
            </div>

            <div className="max-w-2xl mx-auto flex gap-3">
                <input
                    type="text"
                    value={topic}
                    onChange={(e) => {
                        setTopic(e.target.value);
                        setError(null);
                    }}
                    placeholder="Enter a topic (e.g., Spanish Verbs, Periodic Table)"
                    className="flex-1 bg-card border border-border px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500/50 shadow-sm"
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                    maxLength={100}
                />
                <button
                    onClick={handleGenerate}
                    disabled={!topic.trim() || isLoading}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg hover:shadow-yellow-500/25"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                    Generate
                </button>
            </div>

            {error && (
                <div className="max-w-2xl mx-auto bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center gap-3 text-red-500">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {flashcards.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
                    {flashcards.map((card, index) => (
                        <div
                            key={index}
                            className="h-64 cursor-pointer group perspective-1000"
                            onClick={() => toggleFlip(index)}
                        >
                            <motion.div
                                initial={false}
                                animate={{ rotateY: flippedCards[index] ? 180 : 0 }}
                                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                                className="w-full h-full relative preserve-3d shadow-md hover:shadow-xl transition-shadow rounded-xl"
                            >
                                <div className="absolute inset-0 backface-hidden bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center text-center">
                                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-4 font-semibold">Front</p>
                                    <p className="text-xl font-medium">{card.front}</p>
                                    <RotateCw className="w-4 h-4 text-muted-foreground absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>

                                <div className="absolute inset-0 backface-hidden bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 flex flex-col items-center justify-center text-center rotate-y-180">
                                    <p className="text-sm text-yellow-600 uppercase tracking-wider mb-4 font-semibold">Back</p>
                                    <p className="text-lg">{card.back}</p>
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
