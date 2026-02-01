/**
 * TransactionList.jsx
 * Display vote transactions - automatically syncs with app-wide mode
 */

import { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';

// API URL from environment variable (empty = offline dummy mode)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// ============================================
// LOCAL DUMMY DATA - For offline mode without server
// ============================================
const LOCAL_DUMMY_VOTES = [
    {
        id: 1,
        voter: '0x742d35Cc6634C0532925a3b844Bc9e7595f8fE00',
        candidateId: 1,
        candidateName: 'Candidate Beta',
        timestamp: Math.floor(Date.now() / 1000) - 3600
    },
    {
        id: 2,
        voter: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72',
        candidateId: 0,
        candidateName: 'Candidate Alpha',
        timestamp: Math.floor(Date.now() / 1000) - 7200
    },
    {
        id: 3,
        voter: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        candidateId: 1,
        candidateName: 'Candidate Beta',
        timestamp: Math.floor(Date.now() / 1000) - 10800
    },
    {
        id: 4,
        voter: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
        candidateId: 2,
        candidateName: 'Candidate Gamma',
        timestamp: Math.floor(Date.now() / 1000) - 14400
    },
    {
        id: 5,
        voter: '0xbDA5747bFD65F08deb54cb465eB87D40e51B197E',
        candidateId: 0,
        candidateName: 'Candidate Alpha',
        timestamp: Math.floor(Date.now() / 1000) - 18000
    }
];

const TransactionList = ({ dataMode = 'blockchain' }) => {
    const { contract, isConnected, isSepolia, addToast } = useWallet();
    const [votes, setVotes] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);

    // Format address for display
    const formatAddress = (addr) => {
        if (!addr) return '';
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    // Format timestamp
    const formatTimestamp = (timestamp) => {
        if (!timestamp) return 'Unknown';
        const date = new Date(Number(timestamp) * 1000);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Fetch from blockchain
    const fetchFromBlockchain = async () => {
        if (!contract) return;

        try {
            // Fetch candidates first
            const candidatesData = await contract.getCandidates();
            const candidateMap = {};
            candidatesData.forEach((c) => {
                candidateMap[Number(c.id)] = c.name;
            });
            setCandidates(candidateMap);

            // Fetch votes
            const votesData = await contract.getVotes();
            const formatted = votesData.map((v, index) => ({
                id: index + 1,
                voter: v.voter,
                candidateId: Number(v.candidateId),
                candidateName: candidateMap[Number(v.candidateId)] || `Candidate ${v.candidateId}`,
                timestamp: Number(v.timestamp),
            }));

            // Reverse to show newest first
            setVotes(formatted.reverse());
        } catch (error) {
            console.error('Error fetching from blockchain:', error);
            addToast('Failed to load votes from blockchain', 'error');
        }
    };

    // Fetch from backend API
    const fetchFromAPI = async () => {
        if (!API_BASE_URL) {
            addToast('API URL not configured. Using local dummy data.', 'warning');
            fetchFromLocalDummy();
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/transactions/votes`);
            const data = await response.json();

            if (data.success) {
                setVotes(data.data);
            }
        } catch (error) {
            console.error('Error fetching from API:', error);
            addToast('Failed to connect to backend API. Using local dummy data.', 'warning');
            fetchFromLocalDummy();
        }
    };

    // Fetch from local dummy data (no server required)
    const fetchFromLocalDummy = () => {
        // Simulate network delay
        setTimeout(() => {
            setVotes(LOCAL_DUMMY_VOTES);
            setLoading(false);
        }, 300);
    };

    // Fetch data based on mode
    const fetchData = async () => {
        setLoading(true);

        if (dataMode === 'blockchain' && contract && isSepolia) {
            await fetchFromBlockchain();
        } else if (dataMode === 'api') {
            await fetchFromAPI();
        } else {
            fetchFromLocalDummy();
            return; // fetchFromLocalDummy handles its own setLoading(false)
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [dataMode, contract, isSepolia]);

    // Listen for vote success events
    useEffect(() => {
        const handleVoteSuccess = () => {
            setTimeout(() => fetchData(), 500);
        };
        window.addEventListener('vote-success', handleVoteSuccess);
        return () => window.removeEventListener('vote-success', handleVoteSuccess);
    }, [dataMode, contract]);

    // Get mode display info
    const getModeInfo = () => {
        switch (dataMode) {
            case 'blockchain':
                return { icon: '🔗', label: 'Blockchain', color: 'bg-green-400' };
            case 'api':
                return { icon: '🌐', label: 'API', color: 'bg-blue-400' };
            default:
                return { icon: '📋', label: 'Demo', color: 'bg-yellow-400' };
        }
    };

    const modeInfo = getModeInfo();

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-500/20 rounded-lg">
                        <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Vote History</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <span className={`w-2 h-2 rounded-full ${modeInfo.color}`}></span>
                            <span>{modeInfo.icon} {modeInfo.label}</span>
                        </div>
                    </div>
                </div>

                {/* Refresh button */}
                <button
                    onClick={fetchData}
                    disabled={loading}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    title="Refresh"
                >
                    <svg
                        className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </button>
            </div>

            {/* Connection warning for blockchain mode */}
            {dataMode === 'blockchain' && (!isConnected || !isSepolia) && (
                <div className="mb-4 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                    <p className="text-sm text-yellow-400">
                        ⚠️ {!isConnected ? 'Connect wallet' : 'Switch to Sepolia'} to view blockchain data
                    </p>
                </div>
            )}

            {/* Loading state */}
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="spinner"></div>
                </div>
            ) : votes.length === 0 ? (
                /* Empty state */
                <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/20 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <p className="text-gray-400">No votes recorded yet</p>
                    <p className="text-sm text-gray-500 mt-1">Be the first to cast a vote!</p>
                </div>
            ) : (
                /* Vote list */
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    {votes.map((vote) => (
                        <div
                            key={vote.id}
                            className="p-4 rounded-xl bg-dark-200/40 border border-white/5 hover:border-primary-500/20 transition-colors"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    {/* Voter avatar */}
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>

                                    <div>
                                        <p className="font-mono text-sm text-white">
                                            {formatAddress(vote.voter)}
                                        </p>
                                        <p className="text-sm text-gray-400">
                                            Voted for <span className="text-primary-400 font-medium">{vote.candidateName}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Timestamp */}
                                <p className="text-xs text-gray-500">
                                    {formatTimestamp(vote.timestamp)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Total votes */}
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                    Total: {votes.length} {votes.length === 1 ? 'vote' : 'votes'}
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${modeInfo.color}`}></span>
                    {dataMode === 'blockchain'
                        ? 'Data from Ethereum Sepolia'
                        : dataMode === 'api'
                            ? `From backend API`
                            : 'Local demo data'}
                </p>
            </div>
        </div>
    );
};

export default TransactionList;
