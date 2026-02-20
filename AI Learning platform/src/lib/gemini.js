import { GoogleGenerativeAI } from "@google/generative-ai";
import { useStore } from "@/store/useStore";
import { toast } from "sonner";
import {
    validateApiKeyFormat,
    getErrorCategory,
    ErrorCategory,
    formatApiError,
    parseErrorMessage,
    delay,
    getExponentialBackoff
} from "./apiHelpers";

const modelCache = new Map();
const CACHE_DURATION = 1000 * 60 * 30;

const FALLBACK_MODELS = [
    "gemini-2.0-flash",
    "gemini-1.5-flash-latest",
    "gemini-1.5-pro-latest", 
    "gemini-pro",
    "gemini-1.0-pro"
];

const LEVEL_CONTEXTS = {
    'Class 1-3': "Act as a primary school educator. Tone: playful, encouraging and extremely simple. Use analogies involving toys, animals or nature. Avoid technical jargon.",
    'Class 4-5': "Act as an elementary school tutor. Tone: Engaging and curious. Objectives: Explain concepts to 8-10 year olds using Feynman technique - simplify complex ideas using everyday examples.",
    'Class 6-8': "Act as a middle school tutor. Tone: Informative and structured. Target a 11-14 year old cognitive level. Use clear definitions, bullet points, and follow-up questions.",
    'Class 9-10': "Act as a secondary school subject matter expert. Tone: Academic yet accessible. Align with high school standards. Focus on conceptual depth and exam clarity.",
    'Class 11': "Act as a senior secondary educator. Tone: Encouraging and academic. Focus on first principles and 'why' concepts work. Provide definitions in brackets for technical terms. Ensure a strong theoretical base for higher studies.",
    'Class 12': "Act as a senior professor and Board Exam specialist. Tone: Rigorous and precise. Focus on board exams and entrance preparation. Provide detailed academic explanations with technical depth. Use $LaTeX$ for formulas. Highlight 'Exam Tips'.",
    'CEE Preparation': "Act as a Medical entrance expert. Focus: High-yield biology, chemistry, and physics topics. Use mnemonics and focus on past paper trends. Provide concise, fact-heavy summaries.",
    'IOE Preparation': "Act as a high-performance engineering coach. Focus: Applied physics, calculus, and efficiency. Identify tricks/shortcuts. Use 'Given' -> 'Find' -> 'Solution' framework. Use complex $LaTeX$ for all mathematical derivations. Focus on first principles.",
    'General': "Act as a senior research fellow. Tone: Formal and analytical. Instructions: Provide structured synthesis with an 'Abstract', 'Analysis', and 'Consensus vs Contention'. Use $LaTeX$ for all formulas and bulleted lists for cross-disciplinary comparisons."
};

const getActiveKey = () => {
    const { apiKeys, activeKeyIndex } = useStore.getState();
    return apiKeys[activeKeyIndex];
};

const rotateKey = () => {
    const { rotateKey } = useStore.getState();
    rotateKey();
    const { apiKeys, activeKeyIndex } = useStore.getState();
    return apiKeys[activeKeyIndex];
};

const getCachedModels = (apiKey) => {
    const cached = modelCache.get(apiKey);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > CACHE_DURATION) {
        modelCache.delete(apiKey);
        return null;
    }

    return cached;
};

const setCachedModels = (apiKey, models, bestModel) => {
    modelCache.set(apiKey, {
        models,
        bestModel,
        timestamp: Date.now()
    });
};

export async function listAvailableModels(apiKey) {
    if (!validateApiKeyFormat(apiKey)) {
        console.warn("Invalid API key format");
        return [];
    }

    const cached = getCachedModels(apiKey);
    if (cached) {
        console.log("Using cached models");
        return cached.models;
    }

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
            { timeout: 10000 }
        );

        if (!response.ok) {
            const errorText = await response.text().catch(() => 'Unknown error');
            console.warn(`Failed to list models: ${response.status} - ${errorText}`);
            return [];
        }

        const data = await response.json();
        const models = data.models || [];

        console.log(`Discovered ${models.length} models for API key`);
        return models;
    } catch (error) {
        console.error("List Models Error:", error.message);
        return [];
    }
}

async function getBestModel(apiKey) {
    const cached = getCachedModels(apiKey);
    if (cached?.bestModel) {
        console.log(`Using cached best model: ${cached.bestModel}`);
        return cached.bestModel;
    }

    try {
        const models = await listAvailableModels(apiKey);

        const supportedModels = models.filter(m =>
            m.supportedGenerationMethods?.includes("generateContent")
        );

        const flashModel = supportedModels.find(m => m.name.includes("flash"));
        const proModel = supportedModels.find(m => m.name.includes("pro"));
        const bestModel = flashModel || proModel || supportedModels[0];

        if (bestModel) {
            const modelName = bestModel.name.replace("models/", "");
            console.log(`Discovered best model: ${modelName}`);
            setCachedModels(apiKey, models, modelName);
            return modelName;
        }
    } catch (error) {
        console.warn("Model discovery failed, using fallback:", error.message);
    }

    return FALLBACK_MODELS[0];
}

async function tryGenerate(genAI, prompt, modelId) {
    console.log(`Attempting generation with model: ${modelId}`);

    try {
        const model = genAI.getGenerativeModel({ model: modelId });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log(`Successfully generated content with ${modelId}`);
        return text;
    } catch (error) {
        error.modelId = modelId;
        throw error;
    }
}

export async function generateContent(prompt, retryCount = 0) {
    const { apiKeys, activeKeyIndex, educationLevel } = useStore.getState();
    const apiKey = apiKeys[activeKeyIndex];

    const levelInstruction = LEVEL_CONTEXTS[educationLevel] || "";
    const finalPrompt = levelInstruction 
        ? `${levelInstruction}\n\n${prompt}`
        : prompt;

    console.log("=== Generate Content Request ===");
    console.log("Education Level:", educationLevel);
    console.log("API Keys Available:", apiKeys.length);
    console.log("Active Key Index:", activeKeyIndex);
    console.log("Using Key:", apiKey ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}` : "undefined");

    if (!apiKey) {
        const errorMsg = "No API key configured. Please add one in settings.";
        toast.error(errorMsg);
        throw new Error(errorMsg);
    }

    if (!validateApiKeyFormat(apiKey)) {
        const errorMsg = "Invalid API key format. Please check your settings.";
        toast.error(errorMsg);
        throw new Error(errorMsg);
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        const bestModel = await getBestModel(apiKey);
        const result = await tryGenerate(genAI, finalPrompt, bestModel);
        return result;
    } catch (error) {
        const errorInfo = parseErrorMessage(error);
        console.warn(`Best model failed (${errorInfo.category}):`, errorInfo.userMessage);

        switch (errorInfo.category) {
            case ErrorCategory.AUTHENTICATION:
                toast.error(errorInfo.userMessage);
                throw error;

            case ErrorCategory.PERMISSION:
                toast.error(errorInfo.userMessage);
                break;

            case ErrorCategory.RATE_LIMIT:
                if (apiKeys.length > 1 && retryCount < apiKeys.length) {
                    const backoffDelay = getExponentialBackoff(retryCount);
                    toast.warning(`Rate limit hit. Switching keys in ${backoffDelay / 1000}s...`);

                    await delay(backoffDelay);
                    rotateKey();

                    const newKey = getActiveKey();
                    modelCache.delete(newKey);

                    return generateContent(prompt, retryCount + 1);
                } else {
                    toast.error("All API keys are rate limited. Please try again later.");
                    throw error;
                }

            case ErrorCategory.NETWORK:
                if (retryCount < 2) {
                    const backoffDelay = getExponentialBackoff(retryCount, 2000);
                    toast.warning(`Network error. Retrying in ${backoffDelay / 1000}s...`);
                    await delay(backoffDelay);
                    return generateContent(prompt, retryCount + 1);
                } else {
                    toast.error(errorInfo.userMessage);
                    throw error;
                }

            case ErrorCategory.MODEL_NOT_FOUND:
                break;

            default:
                break;
        }

        const attemptedModels = [error.modelId];

        for (const modelId of FALLBACK_MODELS) {
            if (attemptedModels.includes(modelId)) continue;

            try {
                const result = await tryGenerate(genAI, finalPrompt, modelId);
                setCachedModels(apiKey, [], modelId);
                return result;
            } catch (fallbackError) {
                attemptedModels.push(modelId);
                const fallbackErrorInfo = parseErrorMessage(fallbackError);
                console.warn(`Fallback ${modelId} failed:`, fallbackErrorInfo.userMessage);

                if (fallbackErrorInfo.category === ErrorCategory.AUTHENTICATION ||
                    fallbackErrorInfo.category === ErrorCategory.PERMISSION) {
                    toast.error(fallbackErrorInfo.userMessage);
                    throw fallbackError;
                }

                if (fallbackErrorInfo.category === ErrorCategory.RATE_LIMIT) {
                    if (apiKeys.length > 1 && retryCount < apiKeys.length) {
                        toast.warning("Rate limit hit. Switching API key...");
                        rotateKey();
                        return generateContent(prompt, retryCount + 1);
                    }
                }
            }
        }

        toast.error("Failed to generate content. Please check your API key and try again.");
        console.error("All models failed. Attempted:", attemptedModels);
        throw new Error(`All models failed. Attempted: ${attemptedModels.join(', ')}`);
    }
}

export async function testConnection(apiKey) {
    console.log("=== Testing API Connection ===");

    if (!validateApiKeyFormat(apiKey)) {
        throw new Error("Invalid API key format. Gemini API keys should start with 'AIza'.");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const errors = [];

    let bestModel;
    try {
        bestModel = await getBestModel(apiKey);
        console.log(`Testing with model: ${bestModel}`);
    } catch (e) {
        console.warn("Model discovery failed during test, using fallback");
        bestModel = FALLBACK_MODELS[0];
    }

    try {
        await tryGenerate(genAI, "Hello", bestModel);
        return `Connection successful! Using model: ${bestModel}`;
    } catch (error) {
        const errorInfo = parseErrorMessage(error);

        if (errorInfo.category === ErrorCategory.RATE_LIMIT) {
            return `API key is valid! (Note: ${bestModel} is currently rate limited)`;
        }

        console.warn(`Test with ${bestModel} failed:`, errorInfo.userMessage);
        errors.push(`${bestModel}: ${errorInfo.userMessage}`);
    }

    for (const modelId of FALLBACK_MODELS) {
        if (modelId === bestModel) continue;

        try {
            await tryGenerate(genAI, "Hello", modelId);
            return `Connection successful! Using model: ${modelId}`;
        } catch (error) {
            const errorInfo = parseErrorMessage(error);

            if (errorInfo.category === ErrorCategory.RATE_LIMIT) {
                return `API key is valid! (Note: ${modelId} is currently rate limited)`;
            }

            console.warn(`Test with ${modelId} failed:`, errorInfo.userMessage);
            errors.push(`${modelId}: ${errorInfo.userMessage}`);

            if (errorInfo.category === ErrorCategory.AUTHENTICATION) {
                throw new Error(errorInfo.userMessage);
            }
        }
    }

    const errorSummary = errors.slice(0, 3).join("; ");
    throw new Error(`All models failed. ${errorSummary}`);
}

export function clearModelCache() {
    modelCache.clear();
    console.log("Model cache cleared");
}
