/**
 * routes/transactions.js
 * Main API routes for transaction data with dummy data
 * Returns JSON data for candidates, votes, and transactions
 */

const express = require('express');
const router = express.Router();

// ============================================
// DUMMY DATA - For demonstration purposes
// ============================================

const dummyCandidates = [
    {
        id: 0,
        name: 'Candidate Alpha',
        voteCount: 15,
        description: 'Focused on community development and transparency'
    },
    {
        id: 1,
        name: 'Candidate Beta',
        voteCount: 23,
        description: 'Advocate for technological innovation'
    },
    {
        id: 2,
        name: 'Candidate Gamma',
        voteCount: 8,
        description: 'Champion of environmental sustainability'
    }
];

const dummyVotes = [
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

const dummyTransactions = [
    {
        id: 1,
        from: '0x742d35Cc6634C0532925a3b844Bc9e7595f8fE00',
        to: '0xContractAddress...',
        type: 'vote',
        candidateId: 1,
        timestamp: '2026-02-01T10:30:00Z',
        txHash: '0x1234567890abcdef...',
        status: 'confirmed'
    },
    {
        id: 2,
        from: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72',
        to: '0xContractAddress...',
        type: 'vote',
        candidateId: 0,
        timestamp: '2026-02-01T09:15:00Z',
        txHash: '0xabcdef1234567890...',
        status: 'confirmed'
    },
    {
        id: 3,
        from: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        to: '0xContractAddress...',
        type: 'vote',
        candidateId: 1,
        timestamp: '2026-02-01T08:45:00Z',
        txHash: '0x9876543210fedcba...',
        status: 'confirmed'
    }
];

// ============================================
// API ENDPOINTS
// ============================================

/**
 * GET /api/transactions
 * Returns all transactions in JSON format
 */
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Transaction data retrieved successfully',
        count: dummyTransactions.length,
        data: dummyTransactions
    });
});

/**
 * GET /api/transactions/candidates
 * Returns all candidates with vote counts
 */
router.get('/candidates', (req, res) => {
    const totalVotes = dummyCandidates.reduce((sum, c) => sum + c.voteCount, 0);

    res.json({
        success: true,
        totalVotes: totalVotes,
        totalCandidates: dummyCandidates.length,
        data: dummyCandidates
    });
});

/**
 * GET /api/transactions/votes
 * Returns vote history
 */
router.get('/votes', (req, res) => {
    res.json({
        success: true,
        count: dummyVotes.length,
        data: dummyVotes
    });
});

/**
 * GET /api/transactions/stats
 * Returns voting statistics
 */
router.get('/stats', (req, res) => {
    const totalVotes = dummyCandidates.reduce((sum, c) => sum + c.voteCount, 0);
    const winner = dummyCandidates.reduce((prev, curr) =>
        prev.voteCount > curr.voteCount ? prev : curr
    );

    res.json({
        success: true,
        data: {
            networkName: 'Sepolia Testnet',
            chainId: 11155111,
            totalCandidates: dummyCandidates.length,
            totalVotes: totalVotes,
            leadingCandidate: winner.name,
            leadingVotes: winner.voteCount,
            blockExplorer: 'https://sepolia.etherscan.io'
        }
    });
});

module.exports = router;
