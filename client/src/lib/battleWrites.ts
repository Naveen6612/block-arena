import BattleProgressRaw from "../../../shared/abis/battleProgress.json";
import RewardDistRaw from "../../../shared/abis/rewardDistributor.json";
import { writeTx } from "@/lib/eth";
import { CHAINS, CONTRACTS } from "@/contracts/addresses";

// normalize ABI whether artifact or abi-only
const BP_ABI: any[] = Array.isArray((BattleProgressRaw as any).abi)
  ? (BattleProgressRaw as any).abi
  : (BattleProgressRaw as any);

const RD_ABI: any[] = Array.isArray((RewardDistRaw as any).abi)
  ? (RewardDistRaw as any).abi
  : (RewardDistRaw as any);

/**
 * Write one battle record + award XP tokens.
 *
 * Adjust function names here to match your Solidity.
 * - BattleProgress: recordBattle(address player, uint256 tokenId, bool won, uint32 xp)
 *   (Change to your real signature, e.g., updateProgress(...), addBattleResult(...), etc.)
 * - RewardDistributor: distribute(address to, uint256 amount)
 *   (Or RewardToken.mint(to, amount) if you call the token directly.)
 */
export async function saveBattleAndReward({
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
  const addresses = (CONTRACTS as any)[chainId];
  if (!addresses?.battleProgress || !addresses?.rewardDistributor) {
    throw new Error(
      `Missing BattleProgress/RewardDistributor address for chain ${chainId}`
    );
  }

  // 1) Write the battle record
  const rec = await writeTx({
    address: addresses.battleProgress,
    abi: BP_ABI,
    fn: "recordBattle", // 👈 change here if your fn is named differently
    args: [player, tokenId, won, xp],
    chainId,
  });

  // 2) Award XP via distributor (or call RewardToken.mint)
  const rew = await writeTx({
    address: addresses.rewardDistributor,
    abi: RD_ABI,
    fn: "distribute", // 👈 change to your real function name
    args: [player, xp],
    chainId,
  });

  return { recordTx: rec.hash, rewardTx: rew.hash };
}
