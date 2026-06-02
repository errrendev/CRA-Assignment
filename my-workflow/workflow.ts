import {
  cre,
  getNetwork,
  type Runtime,
} from '@chainlink/cre-sdk'
import { type Address } from 'viem'
import { z } from 'zod'
import { PriceFeedAggregator } from '../contracts/evm/ts/generated/PriceFeedAggregator'
import { PriceSnapshot } from '../contracts/evm/ts/generated/PriceSnapshot'

// Sepolia Chainlink Data Feeds (token symbol to address)
const TOKEN_FEEDS: Record<string, string> = {
  ETH: '0x694AA1769357215DE4FAC081bf1f309aDC325306',
  BTC: '0x1b44F3514812d835EB1BDB0b8f7c51Bb3d99a29',
  LINK: '0xc59E3633BAAC79493d908e636267162B2e48B05',
}

// ---------- Config ----------

export const configSchema = z.object({
  // e.g. "ethereum-testnet-sepolia"
  chainName: z.string(),
  // PriceSnapshot contract address
  snapshotContractAddress: z.string(),
})

type Config = z.infer<typeof configSchema>

// HTTP request payload schema
const httpRequestSchema = z.object({
  token: z.string(),
})

// ---------- Helpers ----------

function getEvmClient(chainName: string) {
  const net = getNetwork({
    chainFamily: 'evm',
    chainSelectorName: chainName,
    isTestnet: true,
  })
  if (!net) throw new Error(`Network not found for chain name: ${chainName}`)
  return new cre.capabilities.EVMClient(net.chainSelector.selector)
}

// Safely stringify BigInt
const safeJsonStringify = (obj: unknown) =>
  JSON.stringify(obj, (_, v) => (typeof v === 'bigint' ? v.toString() : v), 2)

// ---------- Handlers ----------

export function onHTTP(runtime: Runtime<Config>, payload: any): string {
  // Decode Uint8Array to string
  const inputString = new TextDecoder().decode(payload.input)
  const parsedRequest = httpRequestSchema.parse(JSON.parse(inputString))
  const token = parsedRequest.token.toUpperCase()

  const feedAddress = TOKEN_FEEDS[token]
  if (!feedAddress) {
    throw new Error(`Unsupported token: ${token}`)
  }

  const evmClient = getEvmClient(runtime.config.chainName)

  // Read price feed
  const aggregator = new PriceFeedAggregator(evmClient, feedAddress as Address)
  const decimals = aggregator.decimals(runtime)
  const [roundId, answer, startedAt, updatedAt, answeredInRound] = aggregator.latestRoundData(runtime)

  runtime.log(
    `Price feed read | chain=${runtime.config.chainName} token=${token} price=${answer.toString()} decimals=${decimals} blockNumber=${answeredInRound} timestamp=${updatedAt}`,
  )

  // Write to snapshot contract
  const snapshotContract = new PriceSnapshot(evmClient, runtime.config.snapshotContractAddress as Address)
  snapshotContract.writeReportFromSnapshot(runtime, token, answer as bigint, answeredInRound as bigint, updatedAt as bigint)

  const result = {
    token,
    price: answer.toString(),
    decimals,
    blockNumber: answeredInRound.toString(),
    timestamp: updatedAt.toString(),
  }

  return safeJsonStringify(result)
}

// ---------- Init ----------

export function initWorkflow(config: Config) {
  const http = new cre.capabilities.HTTPCapability()
  return [
    cre.handler(
      http.trigger({ authorizedKeys: [] }),
      onHTTP,
    ),
  ]
}
