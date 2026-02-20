
export function validateApiKeyFormat(key) {
    if (!key || typeof key !== 'string') return false;

    const trimmedKey = key.trim();
    return trimmedKey.startsWith('AIza') && trimmedKey.length >= 35 && trimmedKey.length <= 45;
}

export const ErrorCategory = {
    AUTHENTICATION: 'authentication',
    PERMISSION: 'permission',
    RATE_LIMIT: 'rate_limit',
    NETWORK: 'network',
    VALIDATION: 'validation',
    MODEL_NOT_FOUND: 'model_not_found',
    UNKNOWN: 'unknown'
};

export function getErrorCategory(error) {
    if (!error) return ErrorCategory.UNKNOWN;

    const message = error.message?.toLowerCase() || '';
    const status = error.status || 0;

    if (status === 401 || status === 403 || message.includes('api key') || message.includes('unauthorized')) {
        return ErrorCategory.AUTHENTICATION;
    }

    if (status === 429 || message.includes('rate limit') || message.includes('quota')) {
        return ErrorCategory.RATE_LIMIT;
    }

    if (status === 403 || message.includes('permission') || message.includes('access denied')) {
        return ErrorCategory.PERMISSION;
    }

    if (status === 404 || message.includes('not found') || message.includes('model')) {
        return ErrorCategory.MODEL_NOT_FOUND;
    }

    if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
        return ErrorCategory.NETWORK;
    }

    if (status === 400 || message.includes('invalid') || message.includes('validation')) {
        return ErrorCategory.VALIDATION;
    }

    return ErrorCategory.UNKNOWN;
}

export function shouldRetry(error) {
    const category = getErrorCategory(error);

    return category === ErrorCategory.RATE_LIMIT ||
        category === ErrorCategory.NETWORK ||
        category === ErrorCategory.MODEL_NOT_FOUND;
}

export function formatApiError(error) {
    const category = getErrorCategory(error);

    switch (category) {
        case ErrorCategory.AUTHENTICATION:
            return 'Invalid API key. Please check your API key in settings.';

        case ErrorCategory.PERMISSION:
            return 'API key lacks permission for this operation. Please verify your key has the necessary access.';

        case ErrorCategory.RATE_LIMIT:
            return 'Rate limit exceeded. Trying alternate API key...';

        case ErrorCategory.NETWORK:
            return 'Network error. Please check your internet connection and try again.';

        case ErrorCategory.VALIDATION:
            return 'Invalid request. Please check your input and try again.';

        case ErrorCategory.MODEL_NOT_FOUND:
            return 'Model not available. Trying alternative model...';

        default:
            return error.message || 'An unexpected error occurred. Please try again.';
    }
}

export function parseErrorMessage(error) {
    const category = getErrorCategory(error);
    const userMessage = formatApiError(error);

    return {
        category,
        userMessage,
        originalMessage: error.message,
        status: error.status,
        shouldRetry: shouldRetry(error),
        timestamp: new Date().toISOString()
    };
}

export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function getExponentialBackoff(attempt, baseDelay = 1000, maxDelay = 10000) {
    const exponentialDelay = baseDelay * Math.pow(2, attempt);
    return Math.min(exponentialDelay, maxDelay);
}

export function sanitizeInput(input) {
    if (!input || typeof input !== 'string') return '';

    return input
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .trim();
}

export function validateInputLength(input, minLength = 1, maxLength = 50000) {
    if (!input || typeof input !== 'string') {
        return { isValid: false, message: 'Input is required' };
    }

    const trimmed = input.trim();

    if (trimmed.length < minLength) {
        return { isValid: false, message: `Input must be at least ${minLength} characters` };
    }

    if (trimmed.length > maxLength) {
        return { isValid: false, message: `Input must not exceed ${maxLength} characters` };
    }

    return { isValid: true, message: '' };
}
