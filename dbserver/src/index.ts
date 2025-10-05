import express from "express";
import cors from "cors";
import { JSONFilePreset } from "lowdb/node";
import { nanoid } from "nanoid";

type Card = {
  id: string;
  name: string;
  attack: number;
  defense: number;
  rarity: "common" | "rare" | "legendary";
  level: number;
  xp: number;
  element: "fire" | "water" | "electric" | "earth" | "dark";
  specialAbility: string;
  critChance: number;
};

type BattleRecord = {
  id: string;
  player: string;
  opponent?: string;          // optional
  playerCardId?: string;
  outcome: "win" | "loss";
  xp: number;
  ts: number;
  snapshot?: Card;            // snapshot of the card at battle time
};

type UserState = {
  address: string;
  exp: number;
  wins: number;
  losses: number;
  cards: Record<string, Card>;   // by card.id
  battles: BattleRecord[];
};

type DB = {
  users: Record<string, UserState>; // key = lowercase address
};

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());

// init db with defaults
const db = await JSONFilePreset<DB>("db.json", { users: {} });

// helpers
const getUser = (addr: string): UserState => {
  const key = addr.toLowerCase();
  if (!db.data.users[key]) {
    db.data.users[key] = {
      address: key,
      exp: 0,
      wins: 0,
      losses: 0,
      cards: {},
      battles: [],
    };
  }
  return db.data.users[key];
};

// --- Endpoints ---

// Save or update a card for a user
app.post("/api/cards", async (req, res) => {
  try {
    const { address, card } = req.body as { address: string; card: Card };
    if (!address || !card?.id) return res.status(400).json({ error: "address and card.id required" });

    const user = getUser(address);
    user.cards[card.id] = card;
    await db.write();
    res.json({ ok: true, card });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Record a battle result + award XP
app.post("/api/battles", async (req, res) => {
  try {
    const {
      address,
      outcome,
      xp,
      playerCardId,
      snapshot,
      opponent,
    }: {
      address: string;
      outcome: "win" | "loss";
      xp: number;
      playerCardId?: string;
      snapshot?: Card;
      opponent?: string;
    } = req.body;

    if (!address || !xp || !outcome) {
      return res.status(400).json({ error: "address, outcome, xp required" });
    }

    const user = getUser(address);
    user.exp += Number(xp);
    if (outcome === "win") user.wins += 1;
    else user.losses += 1;

    const rec: BattleRecord = {
      id: nanoid(),
      player: address.toLowerCase(),
      outcome,
      xp: Number(xp),
      ts: Date.now(),
      playerCardId,
      opponent,
      snapshot,
    };
    user.battles.push(rec);
    await db.write();

    res.json({
      ok: true,
      totals: { exp: user.exp, wins: user.wins, losses: user.losses },
      record: rec,
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Get user stats + cards
app.get("/api/stats/:address", async (req, res) => {
  try {
    const address = String(req.params.address);
    const user = getUser(address);
    res.json({
      address: user.address,
      exp: user.exp,
      wins: user.wins,
      losses: user.losses,
      cards: Object.values(user.cards),
      battles: user.battles.slice(-50), // last 50 battles
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`Web2 API running on http://localhost:${PORT}`));
