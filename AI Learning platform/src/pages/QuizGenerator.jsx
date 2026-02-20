import React, { useState } from 'react';
import { FileQuestion, CheckCircle, XCircle, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';

export default function QuizGenerator() {
    const [topic, setTopic] = useState('');
    const [quiz, setQuiz] = useState(null);
    const [userAnswers, setUserAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [difficulty, setDifficulty] = useState('Medium');
    const [progress, setProgress] = useState('');

    const handleGenerateQuiz = async () => {
        if (!topic.trim() || isLoading) return;

        const validation = validateInputLength(topic, 2, 100);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setQuiz(null);
        setUserAnswers({});
        setShowResults(false);
        setProgress('Generating questions...');

        try {
            const prompt = `Generate a multiple-choice quiz about "${topic}" at ${difficulty} difficulty level.
      Return ONLY a JSON array of 7 objects. Each object must have:
      - "question": string
      - "options": array of 4 strings
      - "correctAnswer": index of the correct option (0-3)
      - "explanation": brief explanation of why the answer is correct
      
      Example format:
      [
        {
          "question": "What is 2+2?",
          "options": ["3", "4", "5", "6"],
          "correctAnswer": 1,
          "explanation": "2+2 equals 4 through basic addition."
        }
      ]
      
      Do not include markdown formatting like \`\`\`json. Just the raw JSON.
      Make sure all 7 questions are diverse and cover different aspects of the topic.`;

            setProgress('Processing response...');
            let responseText = await generateContent(prompt);

            responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

            const jsonStart = responseText.indexOf('[');
            const jsonEnd = responseText.lastIndexOf(']');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                responseText = responseText.substring(jsonStart, jsonEnd + 1);
            }

            const quizData = JSON.parse(responseText);

            if (!Array.isArray(quizData) || quizData.length < 5) {
                throw new Error('Invalid quiz format. Expected at least 5 questions.');
            }

            setQuiz(quizData);
            setProgress('');
            toast.success(`Generated ${quizData.length} quiz questions on ${topic}!`);
        } catch (error) {
            console.error("Quiz generation error:", error);
            const errorMsg = error.message || "Failed to generate quiz. Please try again.";
            toast.error(errorMsg);
            setProgress('');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOptionSelect = (questionIndex, optionIndex) => {
        if (showResults) return;
        setUserAnswers(prev => ({
            ...prev,
            [questionIndex]: optionIndex
        }));
    };

    const calculateScore = () => {
        let score = 0;
        quiz.forEach((q, idx) => {
            if (userAnswers[idx] === q.correctAnswer) score++;
        });
        return score;
    };

    const getScorePercentage = () => {
        return Math.round((calculateScore() / quiz.length) * 100);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-8">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">AI Quiz Generator</h1>
                <p className="text-muted-foreground">Test your knowledge with 7 comprehensive questions on any topic.</p>
            </div>

            {!quiz ? (
                <div className="bg-card border border-border rounded-xl p-8 space-y-6 shadow-sm">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">What do you want to be quizzed on?</label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., React Hooks, World War II, Quantum Physics"
                                className="flex-1 bg-background border border-input px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/50"
                                onKeyDown={(e) => e.key === 'Enter' && handleGenerateQuiz()}
                                maxLength={100}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Difficulty Level</label>
                        <div className="grid grid-cols-3 gap-3">
                            {['Easy', 'Medium', 'Hard'].map(level => (
                                <button
                                    key={level}
                                    onClick={() => setDifficulty(level)}
                                    className={cn(
                                        "p-3 rounded-lg border transition-all",
                                        difficulty === level
                                            ? "border-green-500 bg-green-500/10 text-green-500 ring-1 ring-green-500"
                                            : "border-border hover:bg-accent"
                                    )}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={handleGenerateQuiz}
                        disabled={!topic.trim() || isLoading}
                        className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/25"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileQuestion className="w-4 h-4" />}
                        {isLoading ? progress || "Generating..." : "Generate 7 Questions"}
                    </button>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                        {['JavaScript', 'History', 'Science', 'Literature'].map(t => (
                            <button
                                key={t}
                                onClick={() => { setTopic(t); }}
                                className="p-3 rounded-lg border border-border hover:bg-accent hover:text-accent-foreground transition-colors text-sm"
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-between bg-card border border-border rounded-xl p-4">
                        <div>
                            <h2 className="text-xl font-semibold capitalize">Topic: {topic}</h2>
                            <p className="text-sm text-muted-foreground">Difficulty: {difficulty} • {quiz.length} Questions</p>
                        </div>
                        <button
                            onClick={() => setQuiz(null)}
                            className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-accent"
                        >
                            <RefreshCw className="w-4 h-4" /> New Quiz
                        </button>
                    </div>

                    {!showResults && (
                        <div className="bg-card border border-border rounded-xl p-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium">Progress</span>
                                <span className="text-sm text-muted-foreground">{Object.keys(userAnswers).length} / {quiz.length}</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                                <div
                                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${(Object.keys(userAnswers).length / quiz.length) * 100}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        {quiz.map((q, qIdx) => (
                            <div key={qIdx} className="bg-card border border-border rounded-xl p-6 space-y-4">
                                <h3 className="font-medium text-lg">
                                    <span className="text-green-500 font-bold mr-2">{qIdx + 1}.</span>
                                    {q.question}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {q.options.map((opt, oIdx) => {
                                        const isSelected = userAnswers[qIdx] === oIdx;
                                        const isCorrect = q.correctAnswer === oIdx;
                                        const showCorrectness = showResults;

                                        let optionClass = "border-border hover:bg-accent";
                                        if (showCorrectness) {
                                            if (isCorrect) optionClass = "border-green-500 bg-green-500/10 text-green-500";
                                            else if (isSelected && !isCorrect) optionClass = "border-red-500 bg-red-500/10 text-red-500";
                                            else optionClass = "border-border opacity-50";
                                        } else if (isSelected) {
                                            optionClass = "border-green-500 bg-green-500/5 ring-1 ring-green-500";
                                        }

                                        return (
                                            <button
                                                key={oIdx}
                                                onClick={() => handleOptionSelect(qIdx, oIdx)}
                                                disabled={showResults}
                                                className={cn(
                                                    "p-3 rounded-lg border text-left transition-all flex items-center justify-between disabled:cursor-not-allowed",
                                                    optionClass
                                                )}
                                            >
                                                <span>{opt}</span>
                                                {showResults && isCorrect && <CheckCircle className="w-4 h-4 text-green-500" />}
                                                {showResults && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                {showResults && q.explanation && (
                                    <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-3 flex items-start gap-2">
                                        <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                                        <p className="text-sm text-blue-500/90">{q.explanation}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {!showResults ? (
                        <button
                            onClick={() => {
                                setShowResults(true);
                                toast.success(`Quiz completed! You scored ${calculateScore()}/${quiz.length}`);
                            }}
                            disabled={Object.keys(userAnswers).length < quiz.length}
                            className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                        >
                            Submit Answers ({Object.keys(userAnswers).length}/{quiz.length} answered)
                        </button>
                    ) : (
                        <div className="bg-primary/10 border border-primary/20 rounded-xl p-8 text-center space-y-4 animate-in zoom-in">
                            <p className="text-2xl font-medium">Quiz Complete!</p>
                            <div className="space-y-2">
                                <p className="text-5xl font-bold text-primary">
                                    {getScorePercentage()}%
                                </p>
                                <p className="text-xl">
                                    {calculateScore()} / {quiz.length} Correct
                                </p>
                            </div>
                            <div className="flex gap-3 justify-center pt-4">
                                <button
                                    onClick={() => {
                                        setQuiz(null);
                                        setTopic('');
                                        setUserAnswers({});
                                        setShowResults(false);
                                    }}
                                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90"
                                >
                                    Try Another Topic
                                </button>
                                <button
                                    onClick={() => {
                                        setUserAnswers({});
                                        setShowResults(false);
                                    }}
                                    className="px-6 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent"
                                >
                                    Retake Quiz
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
