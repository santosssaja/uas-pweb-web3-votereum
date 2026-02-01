/**
 * WalletConnect.jsx
 * MetaMask wallet connection component with network switching
 */

import { useWallet } from '../context/WalletContext';

const WalletConnect = () => {
    const {
        account,
        isConnecting,
        isConnected,
        isSepolia,
        chainId,
        connectWallet,
        disconnectWallet,
        switchToSepolia,
    } = useWallet();

    // Format address for display (0x1234...5678)
    const formatAddress = (addr) => {
        if (!addr) return '';
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    // Get network name from chain ID
    const getNetworkName = (id) => {
        const networks = {
            1: 'Ethereum',
            11155111: 'Sepolia',
            5: 'Goerli',
            137: 'Polygon',
            80001: 'Mumbai',
        };
        return networks[id] || `Chain ${id}`;
    };

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-500/20 rounded-lg">
                    <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Wallet</h3>
                    <p className="text-sm text-gray-400">
                        {isConnected ? 'Connected' : 'Not connected'}
                    </p>
                </div>
            </div>

            {/* Connected State */}
            {isConnected ? (
                <div className="space-y-4">
                    {/* Address display */}
                    <div className="bg-dark-200/60 rounded-xl p-4">
                        <p className="text-xs text-gray-400 mb-1">Address</p>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600" />
                            <span className="font-mono text-white">{formatAddress(account)}</span>
                            <button
                                onClick={() => navigator.clipboard.writeText(account)}
                                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                                title="Copy address"
                            >
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Network status */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${isSepolia ? 'bg-green-400' : 'bg-yellow-400'}`} />
                            <span className="text-sm text-gray-300">{getNetworkName(chainId)}</span>
                        </div>
                        {!isSepolia && (
                            <button
                                onClick={switchToSepolia}
                                className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                            >
                                Switch to Sepolia
                            </button>
                        )}
                    </div>

                    {/* Disconnect button */}
                    <button
                        onClick={disconnectWallet}
                        className="w-full btn-secondary text-red-400 hover:text-red-300 hover:border-red-500/30"
                    >
                        Disconnect
                    </button>
                </div>
            ) : (
                /* Not Connected State */
                <div className="space-y-4">
                    {/* MetaMask info */}
                    <div className="bg-dark-200/60 rounded-xl p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-3 opacity-60">
                            {/* MetaMask Fox Icon */}
                            <svg viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M37.8 0L22.4 11.4L25.2 4.7L37.8 0Z" fill="#E17726" />
                                <path d="M2.2 0L17.5 11.5L14.8 4.7L2.2 0Z" fill="#E27625" />
                                <path d="M32.3 26L28.3 32L36.9 34.4L39.4 26.1L32.3 26Z" fill="#E27625" />
                                <path d="M0.6 26.1L3.1 34.4L11.7 32L7.7 26L0.6 26.1Z" fill="#E27625" />
                                <path d="M11.3 15.9L8.9 19.5L17.3 19.9L17 10.9L11.3 15.9Z" fill="#E27625" />
                                <path d="M28.7 15.9L22.9 10.8L22.7 19.9L31.1 19.5L28.7 15.9Z" fill="#E27625" />
                                <path d="M11.7 32L16.8 29.5L12.4 26.2L11.7 32Z" fill="#E27625" />
                                <path d="M23.2 29.5L28.3 32L27.6 26.2L23.2 29.5Z" fill="#E27625" />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-400">
                            Connect your MetaMask wallet to vote on the Sepolia testnet
                        </p>
                    </div>

                    {/* Connect button */}
                    <button
                        onClick={connectWallet}
                        disabled={isConnecting}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                        {isConnecting ? (
                            <>
                                <div className="spinner" />
                                <span>Connecting...</span>
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                                <span>Connect MetaMask</span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
};

export default WalletConnect;
