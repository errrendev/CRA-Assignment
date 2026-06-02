<div style="text-align:center" align="center">
    <a href="https://chain.link" target="_blank">
        <img src="https://raw.githubusercontent.com/smartcontractkit/chainlink/develop/docs/logo-chainlink-blue.svg" width="225" alt="Chainlink logo">
    </a>

[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/smartcontractkit/cre-templates/blob/main/LICENSE)
[![CRE Home](https://img.shields.io/static/v1?label=CRE&message=Home&color=blue)](https://chain.link/chainlink-runtime-environment)
[![CRE Documentation](https://img.shields.io/static/v1?label=CRE&message=Docs&color=blue)](https://docs.chain.link/cre)

</div>

# Price Snapshot CRE Workflow

This project implements a Chainlink Runtime Environment (CRE) workflow that:
1. Accepts an HTTP request with a `token` field
2. Reads the latest USD price, block number, and timestamp from a Chainlink Data Feed on Sepolia
3. Writes this data on-chain to a `PriceSnapshot` contract via EVM Write

## Project Structure

```
.
├── .env.example          # Example environment variables
├── .gitignore            # Files to exclude from git
├── README.md             # This file
├── contracts/
│   ├── abi/              # ABI definitions
│   │   ├── PriceFeedAggregator.ts
│   │   ├── PriceSnapshot.ts
│   │   └── index.ts
│   └── evm/
│       ├── script/       # Foundry deploy script
│       │   └── DeployPriceSnapshot.s.sol
│       ├── src/          # Smart contract source
│       │   └── PriceSnapshot.sol
│       └── ts/generated/ # Generated TypeScript contract wrappers
│           ├── PriceFeedAggregator.ts
│           ├── PriceFeedAggregator_mock.ts
│           ├── PriceSnapshot.ts
│           └── index.ts
├── my-workflow/
│   ├── config.production.json
│   ├── config.staging.json
│   ├── main.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── workflow.ts       # Main workflow logic
│   └── workflow.yaml     # CRE workflow config
├── project.yaml          # CRE global config
└── secrets.yaml.template # Example secrets file
```

---

## 🚀 Quick Start Guide

Follow these steps to run the project locally!

### 1. Prerequisites

Make sure you have these installed:
- [Node.js 20+](https://nodejs.org/)
- [Bun 1.0+](https://bun.sh/docs/installation)
- [CRE CLI](https://docs.chain.link/cre/getting-started/cli-installation)
- [Foundry](https://getfoundry.sh/) (for contract deployment, optional if using Remix)
- A wallet with Sepolia ETH (get some from a [Sepolia faucet](https://faucets.chain.link/sepolia))

### 2. Set Up Environment Variables

Copy the example environment file and add your private key:

```bash
cp .env.example .env
```

Now open `.env` and replace `0xYourPrivateKeyHere` with your Sepolia wallet private key (starts with `0x`):

```env
CRE_ETH_PRIVATE_KEY=0xYourSepoliaPrivateKeyHere
CRE_TARGET=staging-settings
```

### 3. Deploy the PriceSnapshot Smart Contract

You have two options to deploy the contract:

#### Option A: Deploy with Foundry (Recommended)

1. Initialize Foundry in the contracts directory:
   ```bash
   cd contracts/evm && forge init --force && cd ../../
   ```

2. Deploy the contract using our script:
   ```bash
   source .env && forge script DeployPriceSnapshot --rpc-url https://sepolia.drpc.org --private-key $CRE_ETH_PRIVATE_KEY --root contracts/evm --broadcast
   ```

3. After deployment, copy the contract address that's printed in the terminal!

#### Option B: Deploy with Remix IDE (No installation needed)

1. Go to [Remix IDE](https://remix.ethereum.org)
2. Click the "+" button in the Files tab and name it `PriceSnapshot.sol`
3. Copy the code from `contracts/evm/src/PriceSnapshot.sol` and paste it into Remix
4. Go to the "Solidity Compiler" tab (🔍 "S" icon), select Solidity 0.8.x, click "Compile PriceSnapshot.sol"
5. Go to the "Deploy & Run Transactions" tab (🚀 icon)
6. Under "Environment", select "Injected Provider - MetaMask" (connect your wallet, make sure you're on Sepolia)
7. Next to the "Deploy" button, paste the Sepolia simulation forwarder address: `0xF8344CFd5c43616a4366C34E3EEE75af79a74482`
8. Click the big "Deploy" button, confirm the transaction in MetaMask!
9. After the transaction succeeds, copy the contract address from the "Deployed Contracts" section!

### 4. Update Workflow Configuration

Open `my-workflow/config.staging.json` and replace `YOUR_DEPLOYED_CONTRACT_ADDRESS` with the contract address you just copied:

```json
{
  "chainName": "ethereum-testnet-sepolia",
  "snapshotContractAddress": "0xYourContractAddressHere"
}
```

### 5. Install Workflow Dependencies

```bash
cd my-workflow && bun install
```

### 6. Run the Workflow!

Simulate and run the workflow with this command (includes broadcasting the transaction to Sepolia):

```bash
cre workflow simulate my-workflow --broadcast --http-payload '{"token": "ETH"}'
```

You can also use `"BTC"` or `"LINK"` as the token!

---

## 📚 Supported Tokens & Price Feeds

| Token | Chainlink Data Feed Address (Sepolia) |
|-------|---------------------------------------|
| ETH   | `0x694AA1769357215DE4FAC081bf1f309aDC325306` |
| BTC   | `0x1b44F3514812d835EB1BDB0b8f7c51Bb3d99a29` |
| LINK  | `0xc59E3633BAAC79493d908e636267162B2e48B05` |

---

## 🧩 Key Components

### Smart Contract (`contracts/evm/src/PriceSnapshot.sol`)
- Implements `ISnapshot` interface with required `Record` struct
- Has `snapshot` function that only the forwarder can call
- Uses Sepolia simulation forwarder address `0xF8344CFd5c43616a4366C34E3EEE75af79a74482`

### Workflow (`my-workflow/workflow.ts`)
- Uses `HTTPCapability` as the trigger
- Reads price data with `latestRoundData()` to get price, block number (when the feed was updated), and timestamp
- Writes to `PriceSnapshot` via EVM Write

---

## 📜 License

MIT
