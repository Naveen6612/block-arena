import { writeTx } from "@/lib/eth";
import BattleProgressRaw from "../../../shared/abis/battleProgress.json";
import RewardDistributorRaw from "../../../shared/abis/rewardDistributor.json";
import { CHAINS, CONTRACTS } from "@/contracts/addresses";

// normalize ABIs whether artifact ({abi:[...]}) or abi-only ([...])
const BP_ABI: any[] = Array.isArray((BattleProgressRaw as any).abi)
  ? (BattleProgressRaw as any).abi
  : (BattleProgressRaw as any);

const RD_ABI: any[] = Array.isArray((RewardDistributorRaw as any).abi)
  ? (RewardDistributorRaw as any).abi
  : (RewardDistributorRaw as any);

export async function recordBattleAndReward({
  chainId,
  player,
  tokenId,
  won,
  xp,
}: {
  chainId: number;
  player: `0x${string}`;
  tokenId: bigint;
  won: boolean;
  xp: number;
}) {
  const addrs = (CONTRACTS as any)[chainId];
  if (!addrs?.battleProgress) throw new Error("BattleProgress address missing");
  if (!addrs?.rewardDistributor)
    throw new Error("RewardDistributor address missing");

  // 1) Write battle record
  const rec = await writeTx({
    address: addrs.battleProgress,
    abi: BP_ABI,
    fn: "recordBattle", // CHANGE HERE if your fn name differs
    args: [player, tokenId, won, xp],
    chainId,
  });

  // 2) Award XP
  const rew = await writeTx({
    address: addrs.rewardDistributor,
    abi: RD_ABI,
    fn: "distribute", // CHANGE HERE (e.g., "grantXp(address,uint256)" etc.)
    args: [player, xp],
    chainId,
  });

  return { recordTx: rec.hash as string, rewardTx: rew.hash as string };
}
