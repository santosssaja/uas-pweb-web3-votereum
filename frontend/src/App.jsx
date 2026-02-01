/**
 * App.jsx
 * Main application component for Votereum - Blockchain Voting Platform
 */

import { useState, useRef, useEffect } from 'react';
import { useWallet } from './context/WalletContext';
import ModeSelector from './components/ModeSelector';
import WalletConnect from './components/WalletConnect';
import BalanceDisplay from './components/BalanceDisplay';
import CandidateList from './components/CandidateList';
import VoteCard from './components/VoteCard';
import TransactionList from './components/TransactionList';
import ContractConfig from './components/ContractConfig';
import ToastContainer from './components/Toast';

function App() {
    const { isConnected, isSepolia } = useWallet();
    const candidateListRef = useRef(null);

    // Mode selection state
    const [showModeSelector, setShowModeSelector] = useState(true);
    const [dataMode, setDataMode] = useState(() => {
        return localStorage.getItem('votereum_data_mode') || null;
    });

    // Check if mode was previously set
    useEffect(() => {
        if (dataMode) {
            setShowModeSelector(false);
        }
    }, []);

    // Handle mode selection
    const handleModeSelect = (mode) => {
        setDataMode(mode);
        localStorage.setItem('votereum_data_mode', mode);
        setShowModeSelector(false);
    };

    // Change mode handler
    const handleChangeMode = () => {
        setShowModeSelector(true);
    };

    // Callback to refresh candidates after voting
    const handleVoteSuccess = () => {
        if (candidateListRef.current) {
            candidateListRef.current.refresh();
        }
    };

    // Get mode display info
    const getModeInfo = () => {
        switch (dataMode) {
            case 'blockchain':
                return { icon: '🔗', name: 'Live Blockchain', color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20' };
            case 'api':
                return { icon: '🌐', name: 'Backend API', color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20' };
            case 'dummy':
                return { icon: '📋', name: 'Demo Mode', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/20' };
            default:
                return { icon: '❓', name: 'Unknown', color: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/20' };
        }
    };

    const modeInfo = getModeInfo();

    return (
        <div className="min-h-screen bg-gradient-to-br from-dark-400 via-dark-300 to-dark-200">
            {/* Toast notifications */}
            <ToastContainer />

            {/* Mode selector modal */}
            {showModeSelector && (
                <ModeSelector
                    onModeSelect={handleModeSelect}
                    currentMode={dataMode}
                />
            )}

            {/* Header */}
            <header className="border-b border-white/5 backdrop-blur-md bg-dark-300/60 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center glow-effect">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gradient">Votereum</h1>
                                <p className="text-xs text-gray-400">Blockchain Voting Platform</p>
                            </div>
                        </div>

                        {/* Mode badge and network status */}
                        <div className="flex items-center gap-3">
                            {/* Mode badge */}
                            <button
                                onClick={handleChangeMode}
                                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium
                  ${modeInfo.bgColor} ${modeInfo.color} border ${modeInfo.borderColor}
                  hover:opacity-80 transition-opacity
                `}
                                title="Click to change mode"
                            >
                                <span>{modeInfo.icon}</span>
                                <span className="hidden sm:inline">{modeInfo.name}</span>
                            </button>

                            {/* Network status (blockchain mode only) */}
                            {dataMode === 'blockchain' && isConnected && (
                                <div className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium
                  ${isSepolia
                                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                        : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}
                `}>
                                    <span className={`w-2 h-2 rounded-full ${isSepolia ? 'bg-green-400' : 'bg-yellow-400'}`}></span>
                                    <span className="hidden sm:inline">{isSepolia ? 'Sepolia' : 'Wrong Network'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Hero section */}
                <div className="text-center mb-12">
                    <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                        Decentralized <span className="text-gradient">Voting</span>
                    </h2>
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-4">
                        Cast your vote securely on the Ethereum blockchain.
                        Transparent, immutable, and verifiable by anyone.
                    </p>

                    {/* Mode indicator */}
                    <div className={`
            inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm
            ${modeInfo.bgColor} ${modeInfo.color} border ${modeInfo.borderColor}
          `}>
                        <span className="text-lg">{modeInfo.icon}</span>
                        <span>Running in <strong>{modeInfo.name}</strong></span>
                        <button
                            onClick={handleChangeMode}
                            className="ml-2 underline hover:no-underline"
                        >
                            Change
                        </button>
                    </div>
                </div>

                {/* Main layout - responsive grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Sidebar - wallet and config */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Only show wallet components in blockchain mode */}
                        {dataMode === 'blockchain' ? (
                            <>
                                <WalletConnect />
                                <BalanceDisplay />
                                <ContractConfig />
                            </>
                        ) : (
                            /* Demo mode info card */
                            <div className="glass-card p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="text-3xl">{modeInfo.icon}</div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">{modeInfo.name}</h3>
                                        <p className="text-sm text-gray-400">
                                            {dataMode === 'api' ? 'Using backend server' : 'Using local data'}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-dark-200/60 rounded-xl p-4 mb-4">
                                    <p className="text-sm text-gray-300">
                                        {dataMode === 'api'
                                            ? 'Data is fetched from the Express.js backend server running on port 5000.'
                                            : 'Running completely offline with local dummy data. No server or blockchain required.'}
                                    </p>
                                </div>

                                <button
                                    onClick={handleChangeMode}
                                    className="w-full btn-secondary"
                                >
                                    Switch Mode
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Main content area */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Voting section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <VoteCard dataMode={dataMode} onVoteSuccess={handleVoteSuccess} />
                            <CandidateList dataMode={dataMode} ref={candidateListRef} />
                        </div>

                        {/* Transaction history */}
                        <TransactionList dataMode={dataMode} />
                    </div>
                </div>

                {/* Info cards */}
                <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="glass-card p-6 text-center">
                        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary-500/20 flex items-center justify-center">
                            <span className="text-2xl">🔐</span>
                        </div>
                        <h4 className="font-semibold text-white mb-2">Secure</h4>
                        <p className="text-sm text-gray-400">Votes are secured by Ethereum's cryptographic guarantees</p>
                    </div>

                    <div className="glass-card p-6 text-center">
                        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary-500/20 flex items-center justify-center">
                            <span className="text-2xl">👁️</span>
                        </div>
                        <h4 className="font-semibold text-white mb-2">Transparent</h4>
                        <p className="text-sm text-gray-400">All votes are publicly verifiable on the blockchain</p>
                    </div>

                    <div className="glass-card p-6 text-center">
                        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary-500/20 flex items-center justify-center">
                            <span className="text-2xl">🛡️</span>
                        </div>
                        <h4 className="font-semibold text-white mb-2">Immutable</h4>
                        <p className="text-sm text-gray-400">Once recorded, votes cannot be altered or deleted</p>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/5 mt-16 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="text-sm text-gray-400">Votereum © 2026</span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-400">
                            <a
                                href="https://sepolia.etherscan.io"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-primary-400 transition-colors"
                            >
                                Sepolia Explorer
                            </a>
                            <a
                                href="https://sepoliafaucet.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-primary-400 transition-colors"
                            >
                                Get Test ETH
                            </a>
                            <a
                                href="https://remix.ethereum.org"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-primary-400 transition-colors"
                            >
                                Remix IDE
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;
