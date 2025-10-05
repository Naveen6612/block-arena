const BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export async function saveCard(address: string, card: any) {
  const r = await fetch(`${BASE}/api/cards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address, card }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function saveBattle(payload: {
  address: string;
  outcome: "win" | "loss";
  xp: number;
  playerCardId?: string;
  snapshot?: any;
  opponent?: string;
}) {
  const r = await fetch(`${BASE}/api/battles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function getStats(address: string) {
  const r = await fetch(`${BASE}/api/stats/${address}`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
