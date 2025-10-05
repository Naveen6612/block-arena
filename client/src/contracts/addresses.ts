// client/src/contracts/addresses.ts
export const CHAINS = {
  mumbai: 80001,
  amoy: 80002,
} as const;

export const CONTRACTS = {
  // update these with your real deployments
  [CHAINS.amoy]: {
    cardNFT: "0xC7B2776E53caAc66eB0725aF2Dd8B1F54EbFdB94", // already set
    battleProgress: "0xfB72aAdB17a855D27A68B565ee0a84CB30A387e4", // 👈 from Remix “Deployed Contracts”
    rewardDistributor: "0xeF50110EAc01512796e7AaFEe68458800A4bD358", // 👈 from Remix
  },
  [CHAINS.mumbai]: {
    cardNFT: "0xC7B2776E53caAc66eB0725aF2Dd8B1F54EbFdB94", // already set
    battleProgress: "0xfB72aAdB17a855D27A68B565ee0a84CB30A387e4", // 👈 from Remix “Deployed Contracts”
    rewardDistributor: "0xeF50110EAc01512796e7AaFEe68458800A4bD358", // 👈 from Remix
  },
};
