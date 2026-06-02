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
├── .env.example
├── README.md
├── contracts/
│   ├── abi/
│   │   ├── PriceFeedAggregator.ts
│   │   ├── PriceSnapshot.ts
│   │   └── index.ts
│   └── evm/
│       ├── src/
│       │   └── PriceSnapshot.sol
│       └── ts/generated/
│           ├── PriceFeedAggregator.ts
│           ├── PriceSnapshot.ts
│           └── index.ts
├── my-workflow/
│   ├── config.production.json
│   ├── config.staging.json
│   ├── main.ts
│   ├── package.json
│   ├── workflow.test.ts
│   ├── workflow.ts
│   └── workflow.yaml
├── project.yaml
└── secrets.yaml.template
```

## Prerequisites

1. Node.js 20+ and Bun 1.0+
2. CRE CLI installed
3. An Ethereum wallet with Sepolia ETH for gas fees
4. A deployed `PriceSnapshot` contract on Sepolia

## Step 1: Deploy the PriceSnapshot Contract

First, deploy the `PriceSnapshot` smart contract to Ethereum Sepolia.

### Contract Details (`contracts/evm/src/PriceSnapshot.sol`):
- **Constructor**: Takes the forwarder contract address (Sepolia simulation forwarder: `0xF8344CFd5c43616a4366C34E3EEE75af79a74482` - see [Forwarder Directory](https://docs.chain.link/cre/guides/workflow/using-evm-client/forwarder-directory))
- **snapshot Function**: Accepts `token` (string), `price` (uint256), `blockNumber` (uint256), `timestamp` (uint256)
- **Forwarder Check**: Only the specified forwarder can call the `snapshot` function

### Deploy with Foundry (Recommended):
First, install Foundry if you haven't already: https://getfoundry.sh/

Then run:
```bash
# Initialize Foundry in the contracts/evm directory
cd contracts/evm && forge init --force && cd ../../

# Set up your .env file (copy from .env.example and add your private key)
cp .env.example .env
# Edit .env and add CRE_ETH_PRIVATE_KEY=0xYourPrivateKey

# Deploy the contract
source .env && forge script DeployPriceSnapshot --rpc-url https://sepolia.drpc.org --private-key $CRE_ETH_PRIVATE_KEY --root contracts/evm --broadcast
```

### Deploy with Remix IDE:
1. Go to https://remix.ethereum.org
2. Upload `contracts/evm/src/PriceSnapshot.sol`
3. Compile with Solidity 0.8.x
4. Deploy with constructor parameter: `0xF8344CFd5c43616a4366C34E3EEE75af79a74482`
5. Copy the deployed contract address

## Step 2: Configure Environment Variables

If you haven't already, copy `.env.example` to `.env` and fill in your private key:

```bash
cp .env.example .env
```

Edit `.env` and set your Sepolia private key:
```env
CRE_ETH_PRIVATE_KEY=0xYourSepoliaPrivateKeyHere
CRE_TARGET=staging-settings
```

## Step 3: Update Workflow Configuration

Edit `my-workflow/config.staging.json` (and `config.production.json` if needed) and set the deployed contract address:

```json
{
  "chainName": "ethereum-testnet-sepolia",
  "snapshotContractAddress": "0xc9C07CFeF144063f99D301b98E9Af4B9bF6c117f"
}
```

## Step 4: Install Dependencies

```bash
cd my-workflow && bun install
```

## Step 5: Simulate and Test the Workflow

To simulate the workflow (including broadcasting the transaction to Sepolia):

```bash
cre workflow simulate my-workflow --broadcast --http-payload '{"token": "ETH"}'
```

You can replace `"ETH"` with `"BTC"` or `"LINK"` (the supported tokens).

## Supported Tokens

| Token | Chainlink Data Feed Address (Sepolia) |
|-------|---------------------------------------|
| ETH | `0x694AA1769357215DE4FAC081bf1f309aDC325306` |
| BTC | `0x1b44F3514812d835EB1BDB0b8f7c51Bb3d99a29` |
| LINK | `0xc59E3633BAAC79493d908e636267162B2e48B05` |

## Key Components

### Smart Contract (`contracts/evm/src/PriceSnapshot.sol`)
- Implements `ISnapshot` interface
- Defines `Record` struct with token, price, blockNumber, and timestamp
- Has `snapshot` function for on-chain writes
- Includes forwarder check modifier

### Workflow (`my-workflow/workflow.ts`)
- Uses `HTTPCapability` as trigger
- Maps token symbols to Sepolia Chainlink Data Feed addresses
- Reads price data using `latestRoundData()` to get price, block number (answeredInRound), and timestamp (updatedAt)
- Writes data to the `PriceSnapshot` contract via EVM Write
