import type { Abi } from 'viem';

export const PriceSnapshot = [
    {
        inputs: [{ internalType: 'address', name: '_forwarder', type: 'address' }],
        stateMutability: 'nonpayable',
        type: 'constructor',
    },
    {
        inputs: [],
        name: 'forwarder',
        outputs: [{ internalType: 'address', name: '', type: 'address' }],
        stateMutability: 'view',
        type: 'function',
    },
    {
        inputs: [
            { internalType: 'string', name: 'token', type: 'string' },
            { internalType: 'uint256', name: 'price', type: 'uint256' },
            { internalType: 'uint256', name: 'blockNumber', type: 'uint256' },
            { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
        ],
        name: 'snapshot',
        outputs: [],
        stateMutability: 'nonpayable',
        type: 'function',
    },
] as const;
