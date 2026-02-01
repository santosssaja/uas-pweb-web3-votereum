/**
 * WalletContext.jsx
 * Global state management for wallet connection, balance, and smart contract instance
 */

import { createContext, useContext, useState, useCallback } from 'react';
import { ethers } from 'ethers';

// Import Contract ABI from smart-contracts folder
import VOTING_ABI from '../../../smart-contracts/Voting.json';

// Get contract address from environment variable
const DEFAULT_CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

const WalletContext = createContext(null);

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};

export const WalletProvider = ({ children }) => {
    // Wallet state
    const [account, setAccount] = useState('');
    const [balance, setBalance] = useState('');
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [hasVoted, setHasVoted] = useState(false);
    const [chainId, setChainId] = useState(null);

    // Contract address state - can be updated via UI
    const [contractAddress, setContractAddress] = useState(
        localStorage.getItem('votereum_contract_address') || DEFAULT_CONTRACT_ADDRESS
    );

    // Toast notifications state
    const [toasts, setToasts] = useState([]);

    // Add toast notification
    const addToast = useCallback((message, type = 'info', duration = 5000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }

        return id;
    }, []);

    // Remove toast
    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    // Update contract address
    const updateContractAddress = useCallback((newAddress) => {
        setContractAddress(newAddress);
        localStorage.setItem('votereum_contract_address', newAddress);

        // Reinitialize contract if already connected
        if (signer && ethers.isAddress(newAddress)) {
            const newContract = new ethers.Contract(newAddress, VOTING_ABI, signer);
            setContract(newContract);
            addToast('Contract address updated successfully!', 'success');
        }
    }, [signer, addToast]);

    // Connect wallet function
    const connectWallet = useCallback(async () => {
        if (!window.ethereum) {
            addToast('MetaMask is not installed. Please install MetaMask to continue.', 'error');
            return false;
        }

        setIsConnecting(true);

        try {
            // Request account access
            const browserProvider = new ethers.BrowserProvider(window.ethereum);
            await browserProvider.send('eth_requestAccounts', []);

            const walletSigner = await browserProvider.getSigner();
            const address = await walletSigner.getAddress();
            const balanceWei = await browserProvider.getBalance(address);
            const balanceEth = ethers.formatEther(balanceWei);

            // Get network info
            const network = await browserProvider.getNetwork();
            const currentChainId = Number(network.chainId);

            setProvider(browserProvider);
            setSigner(walletSigner);
            setAccount(address);
            setBalance(balanceEth);
            setChainId(currentChainId);

            // Initialize contract if address is valid
            if (ethers.isAddress(contractAddress) && contractAddress !== '0x0000000000000000000000000000000000000000') {
                const votingContract = new ethers.Contract(contractAddress, VOTING_ABI, walletSigner);
                setContract(votingContract);

                // Check if user has already voted
                try {
                    const voted = await votingContract.hasVoted(address);
                    setHasVoted(voted);
                } catch (error) {
                    console.error('Error checking vote status:', error);
                }
            }

            // Check if on Sepolia
            if (currentChainId !== 11155111) {
                addToast('Please switch to Sepolia testnet for full functionality', 'warning');
            } else {
                addToast('Wallet connected successfully!', 'success');
            }

            return true;
        } catch (error) {
            console.error('Error connecting wallet:', error);

            if (error.code === 4001) {
                addToast('Connection rejected. Please approve the connection request.', 'warning');
            } else {
                addToast('Failed to connect wallet. Please try again.', 'error');
            }

            return false;
        } finally {
            setIsConnecting(false);
        }
    }, [contractAddress, addToast]);

    // Disconnect wallet
    const disconnectWallet = useCallback(() => {
        setAccount('');
        setBalance('');
        setProvider(null);
        setSigner(null);
        setContract(null);
        setHasVoted(false);
        setChainId(null);
        addToast('Wallet disconnected', 'info');
    }, [addToast]);

    // Refresh balance
    const refreshBalance = useCallback(async () => {
        if (provider && account) {
            try {
                const balanceWei = await provider.getBalance(account);
                const balanceEth = ethers.formatEther(balanceWei);
                setBalance(balanceEth);
            } catch (error) {
                console.error('Error refreshing balance:', error);
            }
        }
    }, [provider, account]);

    // Switch to Sepolia network
    const switchToSepolia = useCallback(async () => {
        if (!window.ethereum) return false;

        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0xaa36a7' }], // Sepolia chainId in hex
            });

            addToast('Switched to Sepolia testnet', 'success');
            return true;
        } catch (error) {
            if (error.code === 4902) {
                // Chain not added, try to add it
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: '0xaa36a7',
                            chainName: 'Sepolia Testnet',
                            nativeCurrency: {
                                name: 'SepoliaETH',
                                symbol: 'ETH',
                                decimals: 18
                            },
                            rpcUrls: ['https://rpc.sepolia.org'],
                            blockExplorerUrls: ['https://sepolia.etherscan.io']
                        }]
                    });
                    addToast('Sepolia network added and switched', 'success');
                    return true;
                } catch (addError) {
                    addToast('Failed to add Sepolia network', 'error');
                    return false;
                }
            }
            addToast('Failed to switch network', 'error');
            return false;
        }
    }, [addToast]);

    // Listen for account and chain changes
    if (typeof window !== 'undefined' && window.ethereum) {
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                disconnectWallet();
            } else if (accounts[0] !== account) {
                connectWallet();
            }
        });

        window.ethereum.on('chainChanged', () => {
            window.location.reload();
        });
    }

    const value = {
        // State
        account,
        balance,
        provider,
        signer,
        contract,
        isConnecting,
        hasVoted,
        chainId,
        contractAddress,
        toasts,
        isConnected: !!account,
        isSepolia: chainId === 11155111,

        // Actions
        connectWallet,
        disconnectWallet,
        refreshBalance,
        switchToSepolia,
        updateContractAddress,
        setHasVoted,
        addToast,
        removeToast,
    };

    return (
        <WalletContext.Provider value={value}>
            {children}
        </WalletContext.Provider>
    );
};

export default WalletContext;
