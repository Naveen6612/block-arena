import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { ethers } from "ethers";
import * as dotenv from "dotenv";
import * as BattleArenaAbi from "../../shared/abis/battleArena.json" with { type: "json" };
// ABI JSON from your contract

dotenv.config();

const app = express();
const wss = new WebSocketServer({ port: 8080 });

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const signer = new ethers.Wallet(process.env.PRIVATE_KEY as string, provider);

const battleArena = new ethers.Contract(
  process.env.BATTLE_ARENA_ADDR as string,
  BattleArenaAbi.default,
  signer
);

// ------------------- Types -------------------
interface Player {
  ws: WebSocket;
  address: string;
  cardId: number;
}

let players: Player[] = [];

// ------------------- Utils -------------------
function pickRandomTwo(): [Player, Player] | null {
  if (players.length < 2) return null;

  const i1 = Math.floor(Math.random() * players.length);
  let i2 = Math.floor(Math.random() * players.length);
  while (i2 === i1) {
    i2 = Math.floor(Math.random() * players.length);
  }

  const p1 = players[i1];
  const p2 = players[i2];

  if (!p1 || !p2) return null;

  // remove them safely
  players = players.filter((_, idx) => idx !== i1 && idx !== i2);

  return [p1, p2];
}

// ------------------- WebSocket -------------------
wss.on("connection", (ws: WebSocket) => {
  ws.on("message", async (msg: string) => {
    const data = JSON.parse(msg.toString());

    if (data.type === "join") {
      players.push({ ws, address: data.address, cardId: data.cardId });
      console.log(`Player joined: ${data.address}, total: ${players.length}`);

      if (players.length >= 2) {
        const match = pickRandomTwo();
        if (!match) return;

        const [p1, p2] = match;

        try {
          const tx = await battleArena.battle(p1.cardId, p2.cardId);
          const receipt = await tx.wait();

          const event = receipt.events?.find((e: { event: string; }) => e.event === "BattleResult");
          const winner: string = event?.args?.winner;

          // Notify players
          const resultPayload = JSON.stringify({
            type: "battleResult",
            tokenA: p1.cardId,
            tokenB: p2.cardId,
            winner,
          });

          p1.ws.send(resultPayload);
          p2.ws.send(resultPayload);

          console.log(
            `Battle done between ${p1.address} and ${p2.address}, winner: ${winner}`
          );
        } catch (err) {
          console.error("Battle error:", err);
        }
      }
    }
  });
});

app.listen(3000, () => console.log("Matchmaker running on :3000"));
