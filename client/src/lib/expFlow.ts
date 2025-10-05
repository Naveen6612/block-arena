import { writeTx } from "@/lib/eth";
import { CHAINS, CONTRACTS } from "@/contracts/addresses";
import BattleProgressRaw from "../../../shared/abis/battleProgress.json";
import RewardDistributorRaw from "../../../shared/abis/rewardDistributor.json";

// Normalize: works with artifact {abi:[...]} or abi-only [...]
const BP_ABI: any[] = Array.isArray((BattleProgressRaw as any).abi)
  ? (BattleProgressRaw as any).abi
  : (BattleProgressRaw as any);

const RD_ABI: any[] = Array.isArray((RewardDistributorRaw as any).abi)
  ? (RewardDistributorRaw as any).abi
  : (RewardDistributorRaw as any);

export async function grantExpAndClaim({
  chainId,
  player,
  xp,
}: {
  chainId: number;
  player: `0x${string}`;
  xp: number;
}) {
  const addrs = (CONTRACTS as any)[chainId];
  if (!addrs?.battleProgress) throw new Error("BattleProgress address missing");
  if (!addrs?.rewardDistributor)
    throw new Error("RewardDistributor address missing");

  // 1) grantExp(player, xp) — must be sent by BattleProgress.game
  //    If your connected wallet isn't `game`, this will revert "Not authorized".
  const grant = await writeTx({
    address: addrs.battleProgress,
    abi: BP_ABI,
    fn: "grantExp",
    args: [player, BigInt(xp)],
    chainId,
  });

  // 2) Player claims rewards based on delta EXP
  const claim = await writeTx({
    address: addrs.rewardDistributor,
    abi: RD_ABI,
    fn: "claim",
    args: [],
    chainId,
  });

  return { grantTx: grant.hash as string, claimTx: claim.hash as string };
}
