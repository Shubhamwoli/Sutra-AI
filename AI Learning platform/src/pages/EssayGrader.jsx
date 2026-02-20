import React, { useState } from 'react';
import { PenTool, Award, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateContent } from '@/lib/gemini';

export default function EssayGrader() {
    const [essay, setEssay] = useState('');
    const [topic, setTopic] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGrade = async () => {
        if (!essay.trim() || isLoading) return;

        setIsLoading(true);
        setFeedback(null);

        try {
            const prompt = `Act as a strict but fair academic grader. Grade the following essay.
      Topic: ${topic || "General"}
      
      Essay:
      "${essay}"
      
      Provide the output in the following JSON format ONLY:
      {
        "score": number (0-100),
        "letterGrade": string (A, B, C, D, F),
        "feedback": string (markdown formatted detailed feedback),
        "improvements": array of strings (specific actionable improvements)
      }`;

            let responseText = await generateContent(prompt);
            responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

            const data = JSON.parse(responseText);
            setFeedback(data);
        } catch (error) {
            console.error("Grading error:", error);
            alert("Grading failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">AI Essay Grader</h1>
                <p className="text-muted-foreground">Get instant feedback, scoring, and improvement tips for your writing.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Essay Topic (Optional)</label>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g., The impact of technology on society"
                            className="w-full bg-card border border-border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                        />
                    </div>

                    <div className="space-y-2 flex-1 flex flex-col">
                        <label className="text-sm font-medium">Your Essay</label>
                        <textarea
                            value={essay}
                            onChange={(e) => setEssay(e.target.value)}
                            placeholder="Paste your essay here..."
                            className="w-full min-h-[400px] bg-card border border-border rounded-xl p-4 resize-y focus:outline-none focus:ring-2 focus:ring-violet-500/50 font-serif text-lg leading-relaxed"
                        />
                    </div>

                    <button
                        onClick={handleGrade}
                        disabled={!essay.trim() || isLoading}
                        className="w-full bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-violet-500/25"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Award className="w-5 h-5" />}
                        Grade My Essay
                    </button>
                </div>

                <div className="lg:col-span-1">
                    {feedback ? (
                        <div className="bg-card border border-border rounded-xl p-6 space-y-6 sticky top-24 animate-in fade-in slide-in-from-right-4">
                            <div className="text-center space-y-2 border-b border-border pb-6">
                                <p className="text-sm text-muted-foreground uppercase tracking-wider">Overall Score</p>
                                <div className="flex items-center justify-center gap-4">
                                    <span className="text-5xl font-bold text-violet-500">{feedback.score}</span>
                                    <span className="text-4xl font-bold text-muted-foreground">/ 100</span>
                                </div>
                                <div className="inline-block px-4 py-1 bg-violet-500/10 text-violet-500 rounded-full font-bold text-xl">
                                    Grade: {feedback.letterGrade}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 text-blue-500" />
                                    Key Improvements
                                </h3>
                                <ul className="space-y-2">
                                    {feedback.improvements.map((imp, idx) => (
                                        <li key={idx} className="text-sm bg-background/50 p-2 rounded border border-border/50">
                                            {imp}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    Detailed Feedback
                                </h3>
                                <div className="prose prose-sm prose-invert max-h-[300px] overflow-y-auto pr-2">
                                    <ReactMarkdown>{feedback.feedback}</ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full bg-card/50 border border-border/50 rounded-xl p-8 flex flex-col items-center justify-center text-center text-muted-foreground space-y-4 border-dashed">
                            <Award className="w-12 h-12 opacity-20" />
                            <p>Submit your essay to see your grade and feedback here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
