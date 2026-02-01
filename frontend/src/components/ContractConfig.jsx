/**
 * ContractConfig.jsx
 * Component for configuring the smart contract address
 */

import { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { ethers } from 'ethers';

const ContractConfig = () => {
    const { contractAddress, updateContractAddress, addToast } = useWallet();
    const [inputAddress, setInputAddress] = useState(contractAddress);
    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
        if (!inputAddress || inputAddress === '0x0000000000000000000000000000000000000000') {
            addToast('Please enter a valid contract address', 'warning');
            return;
        }

        if (!ethers.isAddress(inputAddress)) {
            addToast('Invalid Ethereum address format', 'error');
            return;
        }

        updateContractAddress(inputAddress);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setInputAddress(contractAddress);
        setIsEditing(false);
    };

    const isDefaultAddress = contractAddress === '0x0000000000000000000000000000000000000000';

    return (
        <div className="glass-card p-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-500/20 rounded-lg">
                    <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Contract Settings</h3>
                    <p className="text-sm text-gray-400">Voting contract address</p>
                </div>
            </div>

            {/* Warning if default address */}
            {isDefaultAddress && (
                <div className="mb-4 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                    <p className="text-sm text-yellow-400">
                        ⚠️ Please deploy the contract and set the address here
                    </p>
                </div>
            )}

            {/* Contract address display/edit */}
            {isEditing ? (
                <div className="space-y-3">
                    <input
                        type="text"
                        value={inputAddress}
                        onChange={(e) => setInputAddress(e.target.value)}
                        placeholder="0x..."
                        className="input-field font-mono text-sm"
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={handleSave}
                            className="flex-1 btn-primary text-sm py-2"
                        >
                            Save
                        </button>
                        <button
                            onClick={handleCancel}
                            className="flex-1 btn-secondary text-sm py-2"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="bg-dark-200/60 rounded-xl p-4">
                        <p className="text-xs text-gray-400 mb-1">Contract Address</p>
                        <div className="flex items-center gap-2">
                            <code className={`font-mono text-sm break-all ${isDefaultAddress ? 'text-gray-500' : 'text-white'}`}>
                                {isDefaultAddress ? 'Not configured' : `${contractAddress.slice(0, 10)}...${contractAddress.slice(-8)}`}
                            </code>
                            {!isDefaultAddress && (
                                <button
                                    onClick={() => navigator.clipboard.writeText(contractAddress)}
                                    className="p-1 rounded hover:bg-white/10 transition-colors flex-shrink-0"
                                    title="Copy"
                                >
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={() => setIsEditing(true)}
                        className="w-full btn-secondary text-sm"
                    >
                        {isDefaultAddress ? 'Set Contract Address' : 'Change Address'}
                    </button>
                </div>
            )}

            {/* Help text */}
            <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-xs text-gray-500">
                    Deploy Voting.sol to Sepolia using Remix IDE, then paste the contract address above.
                </p>
            </div>
        </div>
    );
};

export default ContractConfig;
