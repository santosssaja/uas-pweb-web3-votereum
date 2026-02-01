/**
 * BalanceDisplay.jsx
 * Wallet balance display component with refresh functionality
 */

import { useWallet } from '../context/WalletContext';
import { useState } from 'react';

const BalanceDisplay = () => {
    const { balance, isConnected, refreshBalance } = useWallet();
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Handle balance refresh
    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refreshBalance();
        setTimeout(() => setIsRefreshing(false), 500);
    };

    // Format balance for display
    const formatBalance = (bal) => {
        if (!bal) return '0.0000';
        const num = parseFloat(bal);
        if (num === 0) return '0.0000';
        if (num < 0.0001) return '< 0.0001';
        return num.toFixed(4);
    };

    if (!isConnected) {
        return (
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gray-500/20 rounded-lg">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Balance</h3>
                        <p className="text-sm text-gray-400">Connect wallet to view</p>
                    </div>
                </div>
                <div className="bg-dark-200/60 rounded-xl p-6 text-center">
                    <p className="text-4xl font-bold text-gray-500">--</p>
                    <p className="text-sm text-gray-500 mt-1">ETH</p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-500/20 rounded-lg">
                        <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Balance</h3>
                        <p className="text-sm text-gray-400">Sepolia Testnet</p>
                    </div>
                </div>

                {/* Refresh button */}
                <button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    title="Refresh balance"
                >
                    <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${isRefreshing ? 'animate-spin' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </button>
            </div>

            {/* Balance display */}
            <div className="bg-dark-200/60 rounded-xl p-6 text-center">
                <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold text-gradient">{formatBalance(balance)}</span>
                    <span className="text-xl text-gray-400">ETH</span>
                </div>

                {/* Ethereum icon */}
                <div className="flex items-center justify-center gap-2 mt-3">
                    <svg className="w-5 h-5 text-primary-400" viewBox="0 0 320 512">
                        <path fill="currentColor" d="M311.9 260.8L160 353.6 8 260.8 160 0l151.9 260.8zM160 383.4L8 290.6 160 512l152-221.4-152 92.8z" />
                    </svg>
                    <span className="text-sm text-gray-400">Ethereum</span>
                </div>
            </div>

            {/* Faucet hint */}
            <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <p className="text-xs text-blue-400">
                    💡 Need test ETH? Get some from{' '}
                    <a
                        href="https://sepoliafaucet.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-blue-300"
                    >
                        Sepolia Faucet
                    </a>
                </p>
            </div>
        </div>
    );
};

export default BalanceDisplay;
