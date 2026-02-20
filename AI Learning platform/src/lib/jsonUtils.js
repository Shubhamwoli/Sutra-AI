
export function safeParseJSON(text, options = {}) {
    const { expectArray = false, fallback = null } = options;

    if (!text || typeof text !== 'string') {
        console.warn('safeParseJSON: Invalid input - expected string');
        return fallback;
    }

    try {
        let cleanedText = text
            .replace(/```json\s*/gi, '')
            .replace(/```\s*/g, '')
            .trim();

        if (expectArray) {
            const arrayStart = cleanedText.indexOf('[');
            const arrayEnd = cleanedText.lastIndexOf(']');
            
            if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
                cleanedText = cleanedText.substring(arrayStart, arrayEnd + 1);
            }
        } else {
            const objectStart = cleanedText.indexOf('{');
            const objectEnd = cleanedText.lastIndexOf('}');
            
            if (objectStart !== -1 && objectEnd !== -1 && objectEnd > objectStart) {
                const arrayStart = cleanedText.indexOf('[');
                if (arrayStart === -1 || objectStart < arrayStart) {
                    cleanedText = cleanedText.substring(objectStart, objectEnd + 1);
                }
            }
        }

        const parsed = JSON.parse(cleanedText);

        if (expectArray && !Array.isArray(parsed)) {
            console.warn('safeParseJSON: Expected array but got', typeof parsed);
            return fallback;
        }

        return parsed;

    } catch (error) {
        console.error('safeParseJSON: Failed to parse JSON:', error.message);
        console.debug('Original text:', text.substring(0, 200) + '...');
        return fallback;
    }
}

export function parseJSONArray(text, options = {}) {
    const { minItems = 1, requiredFields = [] } = options;

    const parsed = safeParseJSON(text, { expectArray: true, fallback: null });

    if (!parsed) {
        return {
            success: false,
            data: null,
            error: 'Failed to parse response. Please try again.'
        };
    }

    if (!Array.isArray(parsed)) {
        return {
            success: false,
            data: null,
            error: 'Invalid response format. Expected a list of items.'
        };
    }

    if (parsed.length < minItems) {
        return {
            success: false,
            data: null,
            error: `Response too short. Expected at least ${minItems} items.`
        };
    }

    if (requiredFields.length > 0) {
        for (let i = 0; i < parsed.length; i++) {
            const item = parsed[i];
            for (const field of requiredFields) {
                if (item[field] === undefined) {
                    return {
                        success: false,
                        data: null,
                        error: `Invalid item format at position ${i + 1}. Missing field: ${field}`
                    };
                }
            }
        }
    }

    return {
        success: true,
        data: parsed,
        error: null
    };
}

export function cleanMarkdown(text) {
    if (!text || typeof text !== 'string') return '';
    
    return text
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/#{1,6}\s/g, '')
        .trim();
}
