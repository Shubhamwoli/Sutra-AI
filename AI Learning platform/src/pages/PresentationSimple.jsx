import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { toast } from 'sonner';
import pptxgen from 'pptxgenjs';
import { GoogleGenerativeAI } from "@google/generative-ai";

export default function PresentationSimple() {
    const location = useLocation();
    const navigate = useNavigate();
    const topic = location.state?.topic || "AI";
    
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(null);

    const generateSlides = async () => {
        setLoading(true);
        try {
            const genAI = new GoogleGenerativeAI('AIzaSyDXdpCOHZBL4Ewzdx193rKhnwMUnQHPyWs');
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            
            const prompt = `Create 6 slides about "${topic}". Return ONLY this JSON format:
[
  {"slideNumber":1,"title":"Introduction","content":"Overview of ${topic} in 60 words","type":"intro"},
  {"slideNumber":2,"title":"Main Point 1","content":"First key concept in 60 words","type":"content"},
  {"slideNumber":3,"title":"Main Point 2","content":"Second key concept in 60 words","type":"content"},
  {"slideNumber":4,"title":"Main Point 3","content":"Third key concept in 60 words","type":"content"},
  {"slideNumber":5,"title":"Applications","content":"Real-world uses in 60 words","type":"content"},
  {"slideNumber":6,"title":"Conclusion","content":"Summary in 60 words","type":"conclusion"}
]`;

            const result = await model.generateContent(prompt);
            const text = result.response.text();
            
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            if (!jsonMatch) {
                throw new Error('No JSON in response');
            }
            
            const parsedSlides = JSON.parse(jsonMatch[0]);
            setSlides(parsedSlides);
            toast.success('Presentation generated!');
        } catch (error) {
            console.error(error);
            toast.error('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const downloadPPT = () => {
        const pres = new pptxgen();
        slides.forEach(slide => {
            const pptSlide = pres.addSlide();
            pptSlide.addText(slide.title, {
                x: 0.5, y: 0.5, w: '90%', h: 1,
                fontSize: 32, bold: true, color: '363636', align: 'center'
            });
            pptSlide.addText(slide.content, {
                x: 0.5, y: 1.8, w: '90%', h: 3.5,
                fontSize: 18, color: '666666', align: 'left'
            });
        });
        pres.writeFile({ fileName: `${topic}_Presentation.pptx` });
    };

    if (currentSlide !== null) {
        const slide = slides[currentSlide];
        return (
            <div className="min-h-screen bg-[#0a0a0a] p-8">
                <button onClick={() => setCurrentSlide(null)} className="mb-4 text-white flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <div className="max-w-3xl mx-auto bg-[#1a1a1a] rounded-2xl p-8">
                    <h2 className="text-3xl font-bold text-violet-500 mb-4">{slide.title}</h2>
                    <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-line">{slide.content}</p>
                    <div className="flex gap-4 mt-8">
                        <button 
                            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                            disabled={currentSlide === 0}
                            className="px-4 py-2 bg-violet-500 text-white rounded-lg disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button 
                            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                            disabled={currentSlide === slides.length - 1}
                            className="px-4 py-2 bg-violet-500 text-white rounded-lg disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] p-8">
            <div className="max-w-6xl mx-auto">
                <button onClick={() => navigate(-1)} className="mb-4 text-white flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>
                
                <h1 className="text-4xl font-bold text-white mb-8">{topic}</h1>
                
                {slides.length === 0 ? (
                    <div className="text-center py-12">
                        <button 
                            onClick={generateSlides}
                            disabled={loading}
                            className="px-8 py-4 bg-violet-500 text-white rounded-lg text-lg font-bold hover:bg-violet-600 disabled:opacity-50"
                        >
                            {loading ? 'Generating...' : 'Generate Presentation'}
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-end mb-4">
                            <button onClick={downloadPPT} className="px-4 py-2 bg-violet-500 text-white rounded-lg flex items-center gap-2">
                                <Download className="w-4 h-4" /> Download PPT
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {slides.map((slide, idx) => (
                                <div 
                                    key={idx}
                                    onClick={() => setCurrentSlide(idx)}
                                    className="bg-[#1a1a1a] border border-white/10 rounded-xl p-6 cursor-pointer hover:border-violet-500 transition-colors"
                                >
                                    <h3 className="text-xl font-bold text-violet-500 mb-2">{slide.title}</h3>
                                    <p className="text-gray-400 text-sm line-clamp-3">{slide.content}</p>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
