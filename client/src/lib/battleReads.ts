import { BrowserProvider, Contract } from "ethers";
import BattleProgressRaw from "../../../shared/abis/battleProgress.json";
import { CHAINS, CONTRACTS } from "@/contracts/addresses";

const BP_ABI: any[] = Array.isArray((BattleProgressRaw as any).abi)
  ? (BattleProgressRaw as any).abi
  : (BattleProgressRaw as any);

export async function getPlayerStatsFromView(
  chainId: number,
  player: `0x${string}`
) {
  const addresses = (CONTRACTS as any)[chainId];
  const provider = new BrowserProvider((window as any).ethereum);
  const contract = new Contract(
    addresses.battleProgress,
    BP_ABI,
    await provider.getSigner()
  );
  // Adjust fn/return tuple to your ABI
  const [xp, wins, losses] = await contract.getPlayerStats(player);
  return { xp: Number(xp), wins: Number(wins), losses: Number(losses) };
}
