import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Loader2, FastForward } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';

export default function SutraFlix() {
    const [topic, setTopic] = useState('');
    const [script, setScript] = useState(null);
    const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [progress, setProgress] = useState(0);
    const [imageLoaded, setImageLoaded] = useState(false);

    const speechRef = useRef(null);
    const timeoutRef = useRef(null);

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setLoading(true);
        setScript(null);
        setCurrentSceneIndex(0);
        setIsPlaying(false);

        try {
            const prompt = `Create a high-impact educational documentary script about "${topic}".
            
            CRITICAL VISUAL REQUIREMENT:
            Describe visualizations that are scientifically accurate and effective for a learner. 
            - For Physics: Mention diagrams of forces, vectors, or particles.
            - For Chemistry: Mention molecular structures, reaction animations, or laboratory setups.
            - For Biology: Mention microscopic views, cellular structures, or anatomical cross-sections.
            - Avoid generic "vivid" descriptions; focus on "educational illustrations" and "3D scientific models".

            Return ONLY a valid JSON array of 6-8 scenes.
            Format:
            [
                {
                    "visual": "A detailed educational illustration of [specific scientific concept] with labels and clear 3D depth, 8k professional scientific photography style",
                    "narration": "A clear, teaching-focused explanation (1-2 sentences).",
                    "duration": 6
                }
            ]`;

            const result = await generateContent(prompt);
            const jsonMatch = result.match(/\[[\s\S]*\]/);
            
            if (!jsonMatch) {
                throw new Error('Failed to parse script format');
            }

            const parsedScript = JSON.parse(jsonMatch[0]);
            const scriptWithFixedTiming = parsedScript.map(scene => ({
                ...scene,
                duration: scene.duration || 6
            }));
            setScript(scriptWithFixedTiming);
            setIsPlaying(true);
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate video. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!script || !isPlaying) return;

        const currentScene = script[currentSceneIndex];
        setImageLoaded(false);
        
        let speechDuration = currentScene.duration * 1000;
        let speechFinished = false;
        let timerFinished = false;

        const attemptNext = () => {
            if (speechFinished && timerFinished) {
                handleNextScene();
            }
        };

        // Speak narration
        if (!isMuted && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(currentScene.narration);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            
            utterance.onend = () => {
                speechFinished = true;
                setTimeout(attemptNext, 500);
            };

            utterance.onerror = () => {
                speechFinished = true;
                attemptNext();
            };

            speechRef.current = utterance;
            window.speechSynthesis.speak(utterance);
        } else {
            speechFinished = true;
        }

        let startTime = Date.now();
        const duration = speechDuration;
        
        const updateProgress = () => {
            if (!isPlaying) return;
            const elapsed = Date.now() - startTime;
            const newProgress = Math.min((elapsed / duration) * 100, 100);
            setProgress(newProgress);

            if (elapsed < duration) {
                timeoutRef.current = requestAnimationFrame(updateProgress);
            } else {
                timerFinished = true;
                attemptNext();
            }
        };

        timeoutRef.current = requestAnimationFrame(updateProgress);

        return () => {
            if (timeoutRef.current) cancelAnimationFrame(timeoutRef.current);
            window.speechSynthesis.cancel();
        };
    }, [currentSceneIndex, isPlaying, script, isMuted]);

    const handleNextScene = () => {
        if (script && currentSceneIndex < script.length - 1) {
            setCurrentSceneIndex(prev => prev + 1);
            setProgress(0);
        } else {
            setIsPlaying(false);
            setProgress(100);
        }
    };

    const togglePlay = () => {
        if (isPlaying) {
            window.speechSynthesis.pause();
            if (timeoutRef.current) cancelAnimationFrame(timeoutRef.current);
        } else {
            if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
        }
        setIsPlaying(!isPlaying);
    };

    return (
        <div className="min-h-screen bg-aura animate-aura text-white overflow-hidden flex flex-col">
            
            {!script && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
                    <div className="max-w-3xl w-full text-center space-y-8 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <h1 className="text-6xl font-black mb-2 tracking-tighter text-transparent bg-clip-text bg-linear-to-r from-violet-500 to-fuchsia-500">
                                SutraFlix
                            </h1>
                            <p className="text-xl text-gray-400 font-medium">
                                Instant AI Documentaries on any topic.
                            </p>
                        </motion.div>

                        <div className="relative group">
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                                placeholder="What you want to watch? (e.g. Black Holes, Photosynthesis)..."
                                className="w-full bg-background/50 backdrop-blur-xl border border-white/10 rounded-full px-8 py-5 text-xl outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all placeholder:text-muted-foreground text-foreground"
                            />
                            <button
                                onClick={handleGenerate}
                                disabled={loading}
                                className="absolute right-2 top-2 bottom-2 px-8 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold transition-all disabled:opacity-50 flex items-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
                                {loading ? 'Producing...' : 'Watch'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {script && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 bg-black z-50 flex flex-col"
                    >
                        <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black">
                            
                            <AnimatePresence mode='wait'>
                                <motion.div
                                    key={`bg-${currentSceneIndex}`}
                                    initial={{ opacity: 0, scale: 1.1 }}
                                    animate={{ 
                                        opacity: 1, 
                                        scale: 1.35, 
                                        x: [0, -20, 0],
                                        y: [0, 10, 0]
                                    }}
                                    exit={{ opacity: 0 }}
                                    transition={{ 
                                        opacity: { duration: 1 },
                                        scale: { duration: (script[currentSceneIndex].duration || 6) + 4, ease: "linear" },
                                        x: { duration: (script[currentSceneIndex].duration || 6) + 4, ease: "easeInOut" },
                                        y: { duration: (script[currentSceneIndex].duration || 6) + 4, ease: "easeInOut" }
                                    }}
                                    className="absolute inset-0 z-0"
                                >
                                    <motion.img 
                                        key={`img-${currentSceneIndex}`}
                                        src={`https://image.pollinations.ai/prompt/${encodeURIComponent(script[currentSceneIndex].visual.substring(0, 150) + " cinematic documentary shot, 8k, highly detailed, professional lighting")}?width=1280&height=720&nologo=true&seed=${currentSceneIndex + 100}`}
                                        alt={script[currentSceneIndex].visual}
                                        onLoad={() => setImageLoaded(true)}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: imageLoaded ? 1 : 0 }}
                                        className="w-full h-full object-cover"
                                        loading="eager"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-b from-black/20 via-transparent to-black/60" />
                                </motion.div>
                            </AnimatePresence>
                            
                            {!imageLoaded && (
                                <div className="absolute inset-0 flex items-center justify-center z-10">
                                    <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
                                </div>
                            )}
                            
                            <AnimatePresence mode='wait'>
                                <motion.div
                                    key={currentSceneIndex}
                                    initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                    exit={{ opacity: 0, y: -30, filter: 'blur(8px)' }}
                                    transition={{ duration: 0.8, delay: 0.2 }}
                                    className="relative z-10 max-w-5xl p-12 text-center space-y-12"
                                >
                                    <div className="inline-block px-4 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-sm font-medium text-violet-300 mb-4 shadow-xl">
                                        Scan: {currentSceneIndex + 1}
                                    </div>
                                    
                                    <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tight text-white drop-shadow-2xl">
                                        <span className="bg-black/30 backdrop-blur-sm px-6 py-4 rounded-3xl box-decoration-clone">
                                            {script[currentSceneIndex].narration}
                                        </span>
                                    </h2>
                                </motion.div>
                            </AnimatePresence>

                            <div className="absolute bottom-0 left-0 h-1 bg-violet-600 transition-all ease-linear z-50 shadow-[0_0_10px_rgba(124,58,237,0.8)]" style={{ width: `${progress}%` }} />
                        </div>

                        <div className="bg-neutral-900/90 backdrop-blur-md p-6 border-t border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => {
                                        setScript(null);
                                        window.speechSynthesis.cancel();
                                    }}
                                    className="p-3 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <RotateCcw className="w-6 h-6" />
                                </button>
                                <button
                                    onClick={togglePlay}
                                    className="p-4 bg-white text-black hover:bg-gray-200 rounded-full transition-colors"
                                >
                                    {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                                </button>
                                <button
                                    onClick={handleNextScene}
                                    className="p-3 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <FastForward className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="flex-1 mx-8">
                                <p className="text-sm font-medium text-gray-400 mb-2">
                                    Scene {currentSceneIndex + 1} of {script.length}
                                </p>
                                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                     <div 
                                        className="h-full bg-violet-600 transition-all duration-300"
                                        style={{ width: `${((currentSceneIndex) / script.length) * 100}%` }}
                                     />
                                </div>
                            </div>

                            <button
                                onClick={() => setIsMuted(!isMuted)}
                                className="p-3 hover:bg-white/10 rounded-full transition-colors"
                            >
                                {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
