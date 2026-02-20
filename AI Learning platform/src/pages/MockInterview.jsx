import React, { useState, useRef, useEffect } from 'react';
import { UserCheck, Mic, Send, Bot, User, Play, StopCircle, Loader2 } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';

export default function MockInterview() {
    const [role, setRole] = useState('');
    const [isStarted, setIsStarted] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const startInterview = async () => {
        if (!role.trim() || isLoading) return;

        setIsStarted(true);
        setIsLoading(true);
        setMessages([]);

        try {
            const prompt = `Act as a professional interviewer for a ${role} position. 
      Start by introducing yourself and asking the first question. 
      Keep your responses concise and professional. 
      Do not ask multiple questions at once.`;

            const response = await generateContent(prompt);

            if (!response) {
                throw new Error('Failed to start interview. Please try again.');
            }

            setMessages([{ role: 'model', text: response }]);
            toast.success(`Interview started for ${role} position!`);
        } catch (error) {
            console.error("Interview start error:", error);
            toast.error(error.message || "Failed to start interview. Please try again.");
            setIsStarted(false);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const validation = validateInputLength(input, 1, 1000);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const history = messages.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.text}`).join('\n');

            const prompt = `You are interviewing a candidate for a ${role} position.
      
      Conversation history:
      ${history}
      Candidate: ${input}
      
      Respond as the interviewer. 
      If the candidate's answer is good, acknowledge it and ask the next relevant question.
      If the answer is poor, briefly explain why and ask a follow-up or move on.
      Keep it realistic.`;

            const response = await generateContent(prompt);

            if (!response) {
                throw new Error('No response received. Please try again.');
            }

            setMessages(prev => [...prev, { role: 'model', text: response }]);
        } catch (error) {
            console.error("Interview response error:", error);
            const errorMsg = error.message || "I apologize, but I lost my train of thought. Could you repeat that?";
            setMessages(prev => [...prev, { role: 'model', text: errorMsg }]);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex items-center gap-3 mb-6 shrink-0">
                <div className="p-3 bg-teal-500/10 rounded-xl text-teal-500">
                    <UserCheck className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">Mock Interviewer</h1>
                    <p className="text-muted-foreground">Practice for your dream job with realistic AI interviews.</p>
                </div>
            </div>

            {!isStarted ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-6 bg-card border border-border rounded-xl p-8">
                    <div className="w-full max-w-md space-y-4">
                        <label className="text-lg font-medium block text-center">What role are you interviewing for?</label>
                        <input
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g., Frontend Developer, Product Manager, Data Scientist"
                            className="w-full bg-background border border-input px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/50 text-center text-lg"
                            onKeyDown={(e) => e.key === 'Enter' && startInterview()}
                        />
                        <button
                            onClick={startInterview}
                            disabled={!role.trim() || isLoading}
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-teal-500/25"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                            Start Interview
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex-1 overflow-y-auto bg-card border border-border rounded-xl p-4 space-y-4 mb-4 shadow-inner">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={cn(
                                    "flex gap-3 max-w-[85%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                    msg.role === 'user' ? "bg-teal-600 text-white" : "bg-teal-500/10 text-teal-500"
                                )}>
                                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                                </div>

                                <div className={cn(
                                    "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                                    msg.role === 'user'
                                        ? "bg-teal-600 text-white rounded-tr-none"
                                        : "bg-muted/50 text-foreground rounded-tl-none"
                                )}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-3 mr-auto">
                                <div className="w-8 h-8 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center shrink-0">
                                    <Bot className="w-5 h-5" />
                                </div>
                                <div className="bg-muted/50 p-4 rounded-2xl rounded-tl-none flex items-center">
                                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="relative shrink-0">
                        <div className="absolute top-0 left-0 -mt-12 w-full flex justify-center">
                            <button
                                onClick={() => setIsStarted(false)}
                                className="bg-destructive/90 hover:bg-destructive text-destructive-foreground px-4 py-1 rounded-full text-xs font-medium shadow-sm flex items-center gap-1"
                            >
                                <StopCircle className="w-3 h-3" /> End Interview
                            </button>
                        </div>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Type your answer..."
                            className="w-full bg-card border border-border rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none min-h-[60px] max-h-[120px]"
                            rows={1}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || isLoading}
                            className="absolute right-3 bottom-3 p-2 bg-teal-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
