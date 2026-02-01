/**
 * VoteCard.jsx
 * Voting interface component - supports blockchain, API, and dummy modes
 */

import { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';

// API URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Candidate avatar colors
const avatarColors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-red-600',
    'from-pink-500 to-rose-600',
];

// Local dummy candidates for offline mode
const LOCAL_DUMMY_CANDIDATES = [
    { id: 0, name: 'Candidate Alpha', voteCount: 15 },
    { id: 1, name: 'Candidate Beta', voteCount: 23 },
    { id: 2, name: 'Candidate Gamma', voteCount: 8 },
];

const VoteCard = ({ dataMode = 'blockchain', onVoteSuccess }) => {
    const {
        contract,
        isConnected,
        isSepolia,
        hasVoted,
        setHasVoted,
        addToast,
        account
    } = useWallet();

    const [candidates, setCandidates] = useState([]);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isVoting, setIsVoting] = useState(false);
    const [demoVoted, setDemoVoted] = useState(false);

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
        } catch (error) {
            console.error('Error fetching candidates:', error);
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
            }
        } catch (error) {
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
    };

    // Check vote status
    const checkVoteStatus = async () => {
        if (!contract || !account) return;

        try {
            const voted = await contract.hasVoted(account);
            setHasVoted(voted);
        } catch (error) {
            console.error('Error checking vote status:', error);
        }
    };

    // Fetch candidates based on mode
    const fetchCandidates = async () => {
        setLoading(true);

        if (dataMode === 'blockchain' && contract && isSepolia) {
            await fetchFromBlockchain();
            await checkVoteStatus();
        } else if (dataMode === 'api') {
            await fetchFromAPI();
        } else {
            fetchFromDummy();
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchCandidates();
        // Reset demo vote status when mode changes
        if (dataMode !== 'blockchain') {
            setDemoVoted(false);
        }
    }, [dataMode, contract, isSepolia, account]);

    // Handle vote submission
    const handleVote = async () => {
        if (selectedCandidate === null) {
            addToast('Please select a candidate first', 'warning');
            return;
        }

        setIsVoting(true);

        // Blockchain voting
        if (dataMode === 'blockchain') {
            if (!contract) {
                addToast('Contract not connected', 'error');
                setIsVoting(false);
                return;
            }

            try {
                addToast('Submitting vote to blockchain...', 'info');
                const tx = await contract.vote(selectedCandidate);
                addToast('Transaction submitted! Waiting for confirmation...', 'info');
                await tx.wait();
                setHasVoted(true);
                addToast('🎉 Vote recorded successfully on blockchain!', 'success');

                if (onVoteSuccess) onVoteSuccess();
                window.dispatchEvent(new Event('vote-success'));
            } catch (error) {
                console.error('Voting error:', error);

                if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
                    addToast('Transaction was rejected', 'warning');
                } else if (error.message?.includes('already voted')) {
                    setHasVoted(true);
                    addToast('You have already voted', 'warning');
                } else {
                    addToast('Failed to submit vote. Please try again.', 'error');
                }
            }
        }
        // Demo/API voting (simulated)
        else {
            await new Promise(resolve => setTimeout(resolve, 1500));
            setDemoVoted(true);
            addToast('🎉 Demo vote recorded successfully!', 'success');

            // Update local vote counts for demo
            setCandidates(prev => prev.map(c =>
                c.id === selectedCandidate
                    ? { ...c, voteCount: c.voteCount + 1 }
                    : c
            ));

            if (onVoteSuccess) onVoteSuccess();
            window.dispatchEvent(new Event('vote-success'));
        }

        setIsVoting(false);
    };

    // Check if user has voted
    const userHasVoted = dataMode === 'blockchain' ? hasVoted : demoVoted;

    // Not connected state (blockchain mode only)
    if (dataMode === 'blockchain' && !isConnected) {
        return (
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🗳️</span> Cast Your Vote
                </h3>
                <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-500/20 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-400">Connect wallet to vote</p>
                </div>
            </div>
        );
    }

    // Not on Sepolia (blockchain mode only)
    if (dataMode === 'blockchain' && !isSepolia) {
        return (
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🗳️</span> Cast Your Vote
                </h3>
                <div className="text-center py-8">
                    <p className="text-yellow-400">Please switch to Sepolia testnet</p>
                </div>
            </div>
        );
    }

    // Already voted state
    if (userHasVoted) {
        const votedCandidate = candidates.find(c => c.id === selectedCandidate);

        return (
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🗳️</span> Cast Your Vote
                </h3>
                <div className="text-center py-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                        <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-2">Thank you for voting!</h4>
                    {votedCandidate && (
                        <p className="text-gray-400 mb-2">
                            You voted for <span className="text-primary-400 font-medium">{votedCandidate.name}</span>
                        </p>
                    )}
                    <p className="text-sm text-gray-500">
                        {dataMode === 'blockchain'
                            ? 'Your vote is permanently recorded on the blockchain'
                            : 'This is a demo vote'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="text-3xl">🗳️</div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Cast Your Vote</h3>
                    <p className="text-sm text-gray-400">
                        {dataMode === 'blockchain' ? 'Vote on blockchain' :
                            dataMode === 'api' ? 'Vote via API' : 'Demo voting'}
                    </p>
                </div>
            </div>

            {/* Candidate selection */}
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="spinner"></div>
                </div>
            ) : (
                <div className="space-y-3 mb-6">
                    {candidates.map((candidate) => (
                        <button
                            key={candidate.id}
                            onClick={() => setSelectedCandidate(candidate.id)}
                            disabled={isVoting}
                            className={`
                w-full p-4 rounded-xl flex items-center gap-4 transition-all duration-300
                vote-card border
                ${selectedCandidate === candidate.id
                                    ? 'selected border-primary-500 bg-primary-500/10'
                                    : 'border-white/10 bg-dark-200/40 hover:bg-dark-200/60'}
                ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}
              `}
                        >
                            {/* Avatar */}
                            <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${candidate.color} flex items-center justify-center flex-shrink-0`}>
                                <span className="text-white font-bold text-lg">
                                    {candidate.name.charAt(0)}
                                </span>
                            </div>

                            {/* Name */}
                            <div className="flex-1 text-left">
                                <h4 className="font-semibold text-white">{candidate.name}</h4>
                                <p className="text-sm text-gray-400">
                                    {candidate.voteCount} {candidate.voteCount === 1 ? 'vote' : 'votes'}
                                </p>
                            </div>

                            {/* Selection indicator */}
                            <div className={`
                w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                ${selectedCandidate === candidate.id
                                    ? 'border-primary-500 bg-primary-500'
                                    : 'border-gray-500'}
              `}>
                                {selectedCandidate === candidate.id && (
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Vote button */}
            <button
                onClick={handleVote}
                disabled={selectedCandidate === null || isVoting || loading}
                className="w-full btn-primary flex items-center justify-center gap-2"
            >
                {isVoting ? (
                    <>
                        <div className="spinner"></div>
                        <span>Submitting Vote...</span>
                    </>
                ) : (
                    <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Submit Vote</span>
                    </>
                )}
            </button>

            {/* Info */}
            <p className="text-xs text-gray-500 text-center mt-4">
                {dataMode === 'blockchain'
                    ? 'Your vote will be permanently recorded on the Ethereum blockchain'
                    : 'This is a demo vote and will not be saved permanently'}
            </p>
        </div>
    );
};

export default VoteCard;
