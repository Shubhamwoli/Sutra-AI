import React, { useState } from 'react';
import { X, Plus, Trash2, Key, Save, Check, Activity, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { toast } from 'sonner';
import { testConnection, listAvailableModels, clearModelCache } from '@/lib/gemini';
import { validateApiKeyFormat } from '@/lib/apiHelpers';

export default function SettingsModal({ isOpen, onClose }) {
    const { apiKeys, setApiKeys, activeKeyIndex } = useStore();
    const [tempKeys, setTempKeys] = useState(apiKeys.join('\n'));
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState(null);
    const [availableModels, setAvailableModels] = useState(null);
    const [validationErrors, setValidationErrors] = useState([]);

    if (!isOpen) return null;

    const validateKeys = (keysText) => {
        const keys = keysText.split('\n').map(k => k.trim()).filter(Boolean);
        const errors = [];

        keys.forEach((key, index) => {
            if (!validateApiKeyFormat(key)) {
                errors.push({
                    index,
                    message: `Key ${index + 1}: Invalid format. Should start with 'AIza'`
                });
            }
        });

        setValidationErrors(errors);
        return errors.length === 0;
    };

    const handleKeysChange = (value) => {
        setTempKeys(value);
        validateKeys(value);
        setTestResult(null);
    };

    const handleSave = () => {
        const keys = tempKeys.split('\n').map(k => k.trim()).filter(Boolean);

        if (keys.length === 0) {
            toast.error("At least one API key is required.");
            return;
        }

        if (!validateKeys(tempKeys)) {
            toast.error("Please fix validation errors before saving.");
            return;
        }

        setApiKeys(keys);
        clearModelCache();
        toast.success(`Saved ${keys.length} API key${keys.length > 1 ? 's' : ''}.`);
        onClose();
    };

    const handleTest = async () => {
        const keys = tempKeys.split('\n').map(k => k.trim()).filter(Boolean);

        if (keys.length === 0) {
            toast.error("Enter a key to test.");
            return;
        }

        if (!validateApiKeyFormat(keys[0])) {
            toast.error("Invalid API key format. Keys should start with 'AIza'.");
            return;
        }

        setIsTesting(true);
        setTestResult(null);
        setAvailableModels(null);

        try {
            const result = await testConnection(keys[0]);
            setTestResult({ success: true, message: result });
            toast.success("Connection test successful!");
        } catch (error) {
            setTestResult({ success: false, message: error.message });
            toast.error(`Connection test failed: ${error.message}`);
        } finally {
            setIsTesting(false);
        }
    };

    const handleListModels = async () => {
        const keys = tempKeys.split('\n').map(k => k.trim()).filter(Boolean);

        if (keys.length === 0) {
            toast.error("Enter a key to list models.");
            return;
        }

        setIsTesting(true);
        try {
            const models = await listAvailableModels(keys[0]);
            setAvailableModels(models);

            if (models.length > 0) {
                toast.success(`Found ${models.length} available models.`);
            } else {
                toast.warning("No models found. The API key might be invalid.");
            }
        } catch (error) {
            toast.error(`Failed to list models: ${error.message}`);
        } finally {
            setIsTesting(false);
        }
    };

    const currentKeyCount = tempKeys.split('\n').map(k => k.trim()).filter(Boolean).length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-card border border-border w-full max-w-2xl rounded-xl shadow-2xl p-6 space-y-6 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Key className="w-5 h-5 text-primary" /> API Settings
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-accent rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                            <span>Gemini API Keys (One per line)</span>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-md">
                                {currentKeyCount} key{currentKeyCount !== 1 ? 's' : ''}
                            </span>
                        </label>
                        <textarea
                            value={tempKeys}
                            onChange={(e) => handleKeysChange(e.target.value)}
                            placeholder="AIzaSy... (paste your API keys here, one per line)"
                            className="w-full h-32 bg-background border border-input rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                        />

                        {validationErrors.length > 0 && (
                            <div className="space-y-1">
                                {validationErrors.map((error, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-xs text-red-500">
                                        <AlertCircle className="w-3 h-3" />
                                        <span>{error.message}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground">
                            We'll automatically rotate through these keys if one hits a rate limit.
                        </p>
                    </div>

                    {testResult && (
                        <div className={`p-3 rounded-lg border ${testResult.success
                                ? 'bg-green-500/10 border-green-500/20 text-green-500'
                                : 'bg-red-500/10 border-red-500/20 text-red-500'
                            }`}>
                            <div className="flex items-center gap-2 text-sm">
                                {testResult.success ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                    <AlertCircle className="w-4 h-4" />
                                )}
                                <span className="font-medium">{testResult.message}</span>
                            </div>
                        </div>
                    )}

                    {availableModels && availableModels.length > 0 && (
                        <div className="bg-muted/50 border border-border p-3 rounded-lg space-y-2">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Available Models ({availableModels.length})
                            </p>
                            <div className="max-h-40 overflow-y-auto space-y-1">
                                {availableModels.map((m) => (
                                    <div key={m.name} className="text-xs font-mono flex justify-between items-center py-1 px-2 bg-background/50 rounded">
                                        <span className="text-foreground">{m.name.replace('models/', '')}</span>
                                        <span className="text-muted-foreground text-[10px]">
                                            {m.supportedGenerationMethods?.includes('generateContent') && (
                                                <span className="text-green-500">Supported</span>
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="bg-muted/50 border border-border p-3 rounded-lg space-y-2">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Current Status</p>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Configured Keys:</span>
                                <span className="font-mono font-bold text-primary">{apiKeys.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Active Key:</span>
                                <span className="font-mono text-green-500 text-xs">
                                    #{activeKeyIndex + 1} ({apiKeys[activeKeyIndex]?.slice(0, 8)}...)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 flex-wrap pt-2 border-t border-border">
                    <button
                        onClick={handleListModels}
                        disabled={isTesting || currentKeyCount === 0}
                        className="px-4 py-2 text-sm font-medium hover:bg-accent rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                        List Models
                    </button>
                    <button
                        onClick={handleTest}
                        disabled={isTesting || currentKeyCount === 0}
                        className="px-4 py-2 text-sm font-medium hover:bg-accent rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mr-auto"
                    >
                        {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        Test Connection
                    </button>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium hover:bg-accent rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={validationErrors.length > 0}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Save className="w-4 h-4" /> Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
