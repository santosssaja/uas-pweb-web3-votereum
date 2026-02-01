/**
 * CandidateList.jsx
 * Display candidates with vote counts - supports blockchain, API, and dummy modes
 */

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useWallet } from '../context/WalletContext';

// API URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Candidate avatar colors based on ID
const avatarColors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-red-600',
    'from-pink-500 to-rose-600',
];

// Local dummy candidates for offline mode
const LOCAL_DUMMY_CANDIDATES = [
    { id: 0, name: 'Candidate Alpha', voteCount: 15, description: 'Community Development' },
    { id: 1, name: 'Candidate Beta', voteCount: 23, description: 'Tech Innovation' },
    { id: 2, name: 'Candidate Gamma', voteCount: 8, description: 'Environmental Focus' },
];

const CandidateList = forwardRef(({ dataMode = 'blockchain' }, ref) => {
    const { contract, isConnected, isSepolia, addToast } = useWallet();
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalVotes, setTotalVotes] = useState(0);

    // Expose refresh function to parent
    useImperativeHandle(ref, () => ({
        refresh: () => fetchCandidates()
    }));

    // Fetch from blockchain
    const fetchFromBlockchain = async () => {
        if (!contract) return;

        try {
            const candidatesData = await contract.getCandidates();
            const formatted = candidatesData.map((c, index) => ({
                id: Number(c.id),
                name: c.name,
                voteCount: Number(c.voteCount),
                color: avatarColors[index % avatarColors.length],
            }));

            setCandidates(formatted);
            setTotalVotes(formatted.reduce((sum, c) => sum + c.voteCount, 0));
        } catch (error) {
            console.error('Error fetching candidates:', error);
            addToast('Failed to load candidates from blockchain', 'error');
        }
    };

    // Fetch from API
    const fetchFromAPI = async () => {
        if (!API_BASE_URL) {
            fetchFromDummy();
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/transactions/candidates`);
            const data = await response.json();

            if (data.success) {
                const formatted = data.data.map((c, index) => ({
                    ...c,
                    color: avatarColors[index % avatarColors.length],
                }));
                setCandidates(formatted);
                setTotalVotes(data.totalVotes || formatted.reduce((sum, c) => sum + c.voteCount, 0));
            }
        } catch (error) {
            console.error('Error fetching from API:', error);
            fetchFromDummy();
        }
    };

    // Fetch from local dummy
    const fetchFromDummy = () => {
        const formatted = LOCAL_DUMMY_CANDIDATES.map((c, index) => ({
            ...c,
            color: avatarColors[index % avatarColors.length],
        }));
        setCandidates(formatted);
        setTotalVotes(formatted.reduce((sum, c) => sum + c.voteCount, 0));
    };

    // Main fetch function
    const fetchCandidates = async () => {
        setLoading(true);

        if (dataMode === 'blockchain' && contract && isSepolia) {
            await fetchFromBlockchain();
        } else if (dataMode === 'api') {
            await fetchFromAPI();
        } else {
            fetchFromDummy();
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchCandidates();
    }, [dataMode, contract, isSepolia]);

    // Listen for vote success events
    useEffect(() => {
        const handleVoteSuccess = () => {
            setTimeout(() => fetchCandidates(), 500);
        };
        window.addEventListener('vote-success', handleVoteSuccess);
        return () => window.removeEventListener('vote-success', handleVoteSuccess);
    }, [dataMode, contract]);

    // Calculate vote percentage
    const getPercentage = (votes) => {
        if (totalVotes === 0) return 0;
        return Math.round((votes / totalVotes) * 100);
    };

    // Get max votes
    const getMaxVotes = () => {
        if (candidates.length === 0) return 0;
        return Math.max(...candidates.map(c => c.voteCount));
    };

    // Show connection message for blockchain mode
    if (dataMode === 'blockchain' && !isConnected) {
        return (
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">📊</span> Election Results
                </h3>
                <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/20 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-400">Connect wallet to view live results</p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="text-3xl">📊</div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Election Results</h3>
                        <p className="text-sm text-gray-400">
                            {dataMode === 'blockchain' ? 'Live from blockchain' :
                                dataMode === 'api' ? 'From API server' : 'Demo data'}
                        </p>
                    </div>
                </div>

                {/* Refresh button */}
                <button
                    onClick={fetchCandidates}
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

            {/* Stats row */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-dark-200/60 rounded-xl text-center">
                    <p className="text-sm text-gray-400 mb-1">Total Votes</p>
                    <p className="text-3xl font-bold text-gradient">{totalVotes}</p>
                </div>
                <div className="p-4 bg-dark-200/60 rounded-xl text-center">
                    <p className="text-sm text-gray-400 mb-1">Candidates</p>
                    <p className="text-3xl font-bold text-white">{candidates.length}</p>
                </div>
            </div>

            {/* Loading state */}
            {loading && candidates.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                    <div className="spinner"></div>
                </div>
            ) : (
                /* Candidate list */
                <div className="space-y-4">
                    {candidates.map((candidate, index) => {
                        const percentage = getPercentage(candidate.voteCount);
                        const isWinning = candidate.voteCount === getMaxVotes() && candidate.voteCount > 0;

                        return (
                            <div
                                key={candidate.id}
                                className={`
                  p-4 rounded-xl bg-dark-200/40 border transition-all duration-300
                  ${isWinning ? 'border-primary-500/50 shadow-lg shadow-primary-500/10' : 'border-white/5'}
                `}
                            >
                                {/* Rank badge */}
                                <div className="flex items-start gap-4">
                                    <div className={`
                    w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
                    ${index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                                            index === 1 ? 'bg-gray-400/20 text-gray-300' :
                                                index === 2 ? 'bg-orange-600/20 text-orange-400' :
                                                    'bg-dark-300 text-gray-500'}
                  `}>
                                        #{index + 1}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            {/* Avatar */}
                                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${candidate.color} flex items-center justify-center flex-shrink-0`}>
                                                <span className="text-white font-bold">
                                                    {candidate.name.charAt(0)}
                                                </span>
                                            </div>

                                            {/* Name */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-semibold text-white truncate">{candidate.name}</h4>
                                                    {isWinning && (
                                                        <span className="px-2 py-0.5 text-xs bg-primary-500/20 text-primary-400 rounded-full flex-shrink-0">
                                                            🏆 Leading
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500">{candidate.description || 'Candidate'}</p>
                                            </div>
                                        </div>

                                        {/* Progress bar */}
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 h-3 bg-dark-300 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full bg-gradient-to-r ${candidate.color} progress-bar rounded-full`}
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                            <div className="text-right flex-shrink-0 w-20">
                                                <span className="text-lg font-bold text-white">{percentage}%</span>
                                                <span className="text-xs text-gray-500 ml-1">({candidate.voteCount})</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {candidates.length === 0 && !loading && (
                        <div className="text-center py-8">
                            <p className="text-gray-400">No candidates found</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

CandidateList.displayName = 'CandidateList';

export default CandidateList;
