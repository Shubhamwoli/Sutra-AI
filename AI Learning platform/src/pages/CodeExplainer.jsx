import React, { useState } from 'react';
import { Code, ArrowRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { generateContent } from '@/lib/gemini';
import { validateInputLength } from '@/lib/apiHelpers';
import { toast } from 'sonner';

export default function CodeExplainer() {
    const [code, setCode] = useState('');
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleExplain = async () => {
        if (!code.trim() || isLoading) return;

        const validation = validateInputLength(code, 5, 10000);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setExplanation('');

        try {
            const prompt = `Analyze the following code snippet and provide a detailed explanation.
      Break it down by:
      1. Purpose of the code
      2. Key logic and functions
      3. Potential improvements or bugs
      
      Code:
      \`\`\`
      ${code}
      \`\`\`
      `;

            const response = await generateContent(prompt);

            if (!response) {
                throw new Error('No explanation generated. Please try again.');
            }

            setExplanation(response);
            toast.success('Code explained successfully!');
        } catch (error) {
            console.error("Code explanation error:", error);
            const errorMsg = error.message || "Error generating explanation. Please try again.";
            setExplanation(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Code Explainer</h1>
                    <p className="text-muted-foreground">Paste your code and get instant, detailed analysis.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
                <div className="flex flex-col space-y-4">
                    <div className="flex-1 relative group">
                        <textarea
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="// Paste your code here..."
                            className="w-full h-full bg-card border border-border rounded-xl p-4 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                        />
                        <div className="absolute bottom-4 right-4">
                            <button
                                onClick={handleExplain}
                                disabled={!code.trim() || isLoading}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-purple-500/25"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" /> Explain Code
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 overflow-y-auto shadow-sm">
                    {explanation ? (
                        <div className="prose max-w-none text-foreground prose-headings:text-primary prose-strong:text-foreground prose-li:marker:text-primary/50">
                            <ReactMarkdown
                                components={{
                                    code({ node, inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '')
                                        return !inline && match ? (
                                            <SyntaxHighlighter
                                                {...props}
                                                style={vscDarkPlus}
                                                language={match[1]}
                                                PreTag="div"
                                                className="rounded-md my-4"
                                            >
                                                {String(children).replace(/\n$/, '')}
                                            </SyntaxHighlighter>
                                        ) : (
                                            <code {...props} className="bg-muted px-1 py-0.5 rounded font-mono text-sm text-primary">
                                                {children}
                                            </code>
                                        )
                                    }
                                }}
                            >
                                {explanation}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
                            <ArrowRight className="w-12 h-12" />
                            <p className="text-lg">Explanation will appear here</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
