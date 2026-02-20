import React from 'react';
import { motion } from 'framer-motion';
import { Key, Mail, Save } from 'lucide-react';

export default function Settings() {
    return (
        <div className="p-8 space-y-8 min-h-screen bg-background">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-foreground">Settings</h1>
                <p className="text-muted-foreground mt-1">Manage your account preferences</p>
            </header>

            <div className="max-w-2xl space-y-6">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-2xl bg-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="text-xl font-bold text-foreground">Change Password</h2>
                    </div>

                    <form className="space-y-4">
                        <div className="space-y-2">
                            <input
                                type="password"
                                placeholder="New Password"
                                className="w-full bg-background border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                            />
                            <p className="text-xs text-primary/60 pl-1">Password must be at least 8 characters</p>
                        </div>
                        
                        <div className="space-y-2">
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                className="w-full bg-background border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                            />
                        </div>

                        <button className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground border border-primary transition-colors text-sm font-medium">
                            Update Password
                        </button>
                    </form>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 rounded-2xl bg-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="text-xl font-bold text-foreground">Change Email</h2>
                    </div>

                    <form className="space-y-4">
                        <div className="space-y-2">
                            <input
                                type="email"
                                placeholder="New Email"
                                className="w-full bg-background border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                            />
                        </div>

                        <button className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground border border-primary transition-colors text-sm font-medium">
                            Send Verification Code
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
