import React, { useState } from 'react';
import { Calendar, Target, Clock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';
import { parseJSONArray } from '@/lib/jsonUtils';

export default function StudyPlan() {
    const [subject, setSubject] = useState('');
    const [goal, setGoal] = useState('');
    const [days, setDays] = useState('7');
    const [plan, setPlan] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGenerate = async () => {
        if (!subject.trim() || !goal.trim() || isLoading) return;

        const subjectValidation = validateInputLength(subject, 2, 100);
        if (!subjectValidation.isValid) {
            toast.error(subjectValidation.message);
            return;
        }

        const goalValidation = validateInputLength(goal, 5, 500);
        if (!goalValidation.isValid) {
            toast.error(goalValidation.message);
            return;
        }

        setIsLoading(true);
        setPlan(null);
        setError(null);

        try {
            const prompt = `Create a ${days}-day study plan for "${subject}" with the goal: "${goal}".
      Return ONLY a JSON array of objects, where each object represents a day and has:
      - "day": string (e.g., "Day 1")
      - "topic": string (main topic for the day)
      - "activities": array of strings (specific tasks/activities)
      
      Example:
      [{"day": "Day 1", "topic": "Basics", "activities": ["Read Chapter 1", "Practice problems"]}]
      `;

            const responseText = await generateContent(prompt);
            
            const result = parseJSONArray(responseText, {
                minItems: parseInt(days),
                requiredFields: ['day', 'topic', 'activities']
            });

            if (!result.success) {
                throw new Error(result.error);
            }

            setPlan(result.data);
            toast.success(`Generated ${result.data.length}-day study plan!`);
        } catch (error) {
            console.error("Planning error:", error);
            const errorMsg = error.message || "Failed to generate plan. Please try again.";
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">AI Study Planner</h1>
                <p className="text-muted-foreground">Get a personalized study schedule tailored to your goals.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-4 bg-card border border-border rounded-xl p-6 h-fit">
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Target className="w-4 h-4 text-pink-500" /> Subject / Topic
                        </label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="e.g., Calculus, Python"
                            className="w-full bg-background border border-input px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-pink-500" /> Goal
                        </label>
                        <textarea
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            placeholder="e.g., Prepare for final exam, Build a project"
                            className="w-full bg-background border border-input px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none h-24"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Clock className="w-4 h-4 text-pink-500" /> Duration (Days)
                        </label>
                        <select
                            value={days}
                            onChange={(e) => setDays(e.target.value)}
                            className="w-full bg-background border border-input px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                        >
                            {[3, 5, 7, 14, 30].map(d => (
                                <option key={d} value={d}>{d} Days</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={!subject.trim() || !goal.trim() || isLoading}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-pink-500/25"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Plan"}
                    </button>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-center gap-2 text-red-500">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}
                </div>

                <div className="md:col-span-2 space-y-4">
                    {plan ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                            {plan.map((day, idx) => (
                                <div key={idx} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-bold text-lg text-pink-500">{day.day}</h3>
                                        <span className="text-sm font-medium bg-secondary px-3 py-1 rounded-full">{day.topic}</span>
                                    </div>
                                    <ul className="space-y-2">
                                        {day.activities.map((act, aIdx) => (
                                            <li key={aIdx} className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <div className="w-1.5 h-1.5 rounded-full bg-pink-500/50 mt-1.5 shrink-0" />
                                                {act}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full min-h-[300px] bg-card/50 border border-border/50 rounded-xl flex flex-col items-center justify-center text-center text-muted-foreground space-y-4 border-dashed">
                            <Calendar className="w-12 h-12 opacity-20" />
                            <p>Enter details to generate your study plan.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
