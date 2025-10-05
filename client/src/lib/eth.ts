// client/src/lib/eth.ts
import { BrowserProvider, Contract } from "ethers";
import { CHAINS } from "../contracts/addresses";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function explorerTxUrl(hash: string, chainId: number) {
  if (chainId === CHAINS.mumbai)
    return `https://mumbai.polygonscan.com/tx/${hash}`;
  if (chainId === CHAINS.amoy) return `https://www.oklink.com/amoy/tx/${hash}`;
  return `https://polygonscan.com/tx/${hash}`;
}

export async function connectWallet() {
  if (!window.ethereum)
    throw new Error("Wallet not found. Please install MetaMask.");
  const provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  return { signer, chainId: Number(network.chainId) };
}

export async function switchOrAddChain(targetChainId: number) {
  const chainHex = "0x" + targetChainId.toString(16);
  try {
    await window.ethereum?.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainHex }],
    });
  } catch (err: any) {
    if (err?.code === 4902) {
      await window.ethereum?.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: chainHex,
            chainName:
              targetChainId === CHAINS.amoy ? "Polygon Amoy" : "Polygon Mumbai",
            nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
            rpcUrls:
              targetChainId === CHAINS.amoy
                ? ["https://rpc-amoy.polygon.technology/"]
                : ["https://rpc-mumbai.maticvigil.com/"],
            blockExplorerUrls:
              targetChainId === CHAINS.amoy
                ? ["https://www.oklink.com/amoy/"]
                : ["https://mumbai.polygonscan.com/"],
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export async function writeTx<Fn extends string = string>({
  address,
  abi,
  fn,
  args = [],
  valueWei,
  chainId,
}: {
  address: `0x${string}`;
  abi: any[];
  fn: Fn;
  args?: any[];
  valueWei?: bigint;
  chainId: number;
}) {
  await switchOrAddChain(chainId);
  const { signer } = await connectWallet();
  const contract = new Contract(address, abi, signer);
  // @ts-ignore – dynamic call
  const tx = await contract[fn](
    ...(args ?? []),
    valueWei ? { value: valueWei } : {}
  );
  const receipt = await tx.wait();
  return { hash: tx.hash as string, receipt };
}
