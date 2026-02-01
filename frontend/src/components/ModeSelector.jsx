/**
 * ModeSelector.jsx
 * Initial mode selection screen for choosing data source
 */

import { useState } from 'react';

const ModeSelector = ({ onModeSelect, currentMode }) => {
    const [selectedMode, setSelectedMode] = useState(currentMode || 'blockchain');

    const modes = [
        {
            id: 'blockchain',
            name: 'Live Blockchain',
            icon: '🔗',
            description: 'Real data from Sepolia testnet',
            features: ['Requires MetaMask', 'Real voting on blockchain', 'Needs test ETH'],
            color: 'from-green-500 to-emerald-600',
            bgColor: 'bg-green-500/10',
            borderColor: 'border-green-500/30',
        },
        {
            id: 'api',
            name: 'Backend API',
            icon: '🌐',
            description: 'Data from Express.js server',
            features: ['Requires backend running', 'Port 5000', 'API endpoints'],
            color: 'from-blue-500 to-cyan-600',
            bgColor: 'bg-blue-500/10',
            borderColor: 'border-blue-500/30',
        },
        {
            id: 'dummy',
            name: 'Demo Mode',
            icon: '📋',
            description: 'Offline with local dummy data',
            features: ['No server needed', 'Instant preview', 'For testing UI'],
            color: 'from-yellow-500 to-orange-600',
            bgColor: 'bg-yellow-500/10',
            borderColor: 'border-yellow-500/30',
        },
    ];

    const handleContinue = () => {
        onModeSelect(selectedMode);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-400/95 backdrop-blur-md">
            <div className="w-full max-w-3xl animate-fade-in">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center glow-effect">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                        Welcome to <span className="text-gradient">Votereum</span>
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Decentralized Blockchain Voting Platform
                    </p>
                </div>

                {/* Mode selection */}
                <div className="mb-8">
                    <p className="text-center text-gray-300 mb-6">Choose your data source to get started</p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {modes.map((mode) => (
                            <button
                                key={mode.id}
                                onClick={() => setSelectedMode(mode.id)}
                                className={`
                  relative p-6 rounded-2xl border-2 transition-all duration-300 text-left
                  ${selectedMode === mode.id
                                        ? `${mode.bgColor} ${mode.borderColor} scale-105`
                                        : 'bg-dark-100/40 border-white/10 hover:border-white/20'}
                `}
                            >
                                {/* Selected indicator */}
                                {selectedMode === mode.id && (
                                    <div className="absolute top-3 right-3">
                                        <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${mode.color} flex items-center justify-center`}>
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                )}

                                {/* Icon */}
                                <div className="text-4xl mb-4">{mode.icon}</div>

                                {/* Name & description */}
                                <h3 className="text-lg font-semibold text-white mb-2">{mode.name}</h3>
                                <p className="text-sm text-gray-400 mb-4">{mode.description}</p>

                                {/* Features */}
                                <ul className="space-y-1">
                                    {mode.features.map((feature, idx) => (
                                        <li key={idx} className="text-xs text-gray-500 flex items-center gap-2">
                                            <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Continue button */}
                <div className="text-center">
                    <button
                        onClick={handleContinue}
                        className="btn-primary text-lg px-12 py-4"
                    >
                        Continue with {modes.find(m => m.id === selectedMode)?.name}
                    </button>

                    <p className="text-xs text-gray-500 mt-4">
                        You can change this later in the settings
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ModeSelector;
