import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Trophy, Award, History, Swords, User } from "lucide-react";
import NFTCard, { type NFTCardData } from "@/components/NFTCard";
import { getStats } from "@/lib/web2";

type StatsResponse = {
  address: string;
  exp: number;
  wins: number;
  losses: number;
  cards: NFTCardData[];
  battles: Array<{
    id: string;
    player: string;
    outcome: "win" | "loss";
    xp: number;
    ts: number; // epoch ms
    playerCardId?: string;
  }>;
};

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="h-3 bg-black/30 rounded-full overflow-hidden border border-primary/30">
      <div
        className="h-full bg-gradient-to-r from-primary to-chart-4 transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// Simple leveling curve: every 100 EXP = +1 level (customize if you want)
function useLevel(exp: number) {
  const level = Math.floor(exp / 100) + 1;
  const current = exp % 100;
  const next = 100;
  return { level, current, next };
}

export default function RewardsDashboard({ address }: { address: string }) {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setErr(null);
      const res = await getStats(address);
      setData(res);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load rewards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (address) fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  const lvl = useLevel(data?.exp ?? 0);
  const recentBattles = useMemo(
    () => (data?.battles ?? []).slice().sort((a, b) => b.ts - a.ts),
    [data?.battles]
  );

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <User className="w-6 h-6 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Rewards</h1>
              <p className="text-muted-foreground text-sm break-all">
                {address}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {loading && <Badge variant="secondary">Loading…</Badge>}
            <Button variant="outline" onClick={fetchStats}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {err && (
          <Card className="p-4 border-destructive/40">
            <p className="text-destructive">❗ {err}</p>
          </Card>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="text-chart-4" />
                <h3 className="font-semibold">Total EXP</h3>
              </div>
              <Badge variant="secondary">Lvl {lvl.level}</Badge>
            </div>
            <div className="text-4xl font-extrabold">{data?.exp ?? 0}</div>
            <div className="mt-3 space-y-1">
              <ProgressBar value={lvl.current} max={lvl.next} />
              <p className="text-xs text-muted-foreground">
                {lvl.current}/{lvl.next} to next level
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="text-primary" />
              <h3 className="font-semibold">Wins / Losses</h3>
            </div>
            <div className="text-3xl font-extrabold">
              {(data?.wins ?? 0)} <span className="text-muted-foreground text-xl">/</span> {(data?.losses ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Win Rate{" "}
              <span className="font-mono">
                {(() => {
                  const w = data?.wins ?? 0, l = data?.losses ?? 0, t = w + l;
                  return t ? Math.round((w / t) * 100) : 0;
                })()}%
              </span>
            </p>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <Swords className="text-destructive" />
              <h3 className="font-semibold">Recent Reward</h3>
            </div>
            {recentBattles.length ? (
              <div className="text-2xl font-extrabold">
                +{recentBattles[0].xp} XP
              </div>
            ) : (
              <p className="text-muted-foreground">No battles yet</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              {recentBattles.length
                ? new Date(recentBattles[0].ts).toLocaleString()
                : "—"}
            </p>
          </Card>
        </div>

        {/* Cards Inventory */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-bold">Your Cards</h3>
            <Badge variant="secondary">{data?.cards?.length ?? 0} total</Badge>
          </div>
          {data?.cards?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.cards.map((c) => (
                <div key={c.id} className="max-w-xs">
                  <NFTCard card={c} showStats />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No cards saved yet.</p>
          )}
        </Card>

        {/* Recent Rewards / Battles feed */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="text-muted-foreground" />
              <h3 className="font-display text-xl font-bold">Recent Rewards</h3>
            </div>
            <Badge variant="outline">{recentBattles.length} records</Badge>
          </div>

          {recentBattles.length ? (
            <ul className="space-y-3">
              {recentBattles.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-border/40"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={b.outcome === "win" ? "default" : "destructive"}>
                        {b.outcome.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(b.ts).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm">
                      Card ID:{" "}
                      <span className="font-mono text-foreground">
                        {b.playerCardId ?? "—"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">+{b.xp} XP</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No rewards to show yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
