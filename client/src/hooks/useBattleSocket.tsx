import { useEffect, useRef, useState } from "react";

interface BattleResult {
  type: "battleResult";
  tokenA: number;
  tokenB: number;
  winner: string;
}

export function useBattleSocket(address: string, cardId: number) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080"); // 👈 your matchmaker WS
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("✅ Connected to matchmaking");
      setConnected(true);

      // Tell server we joined
      ws.send(
        JSON.stringify({
          type: "join",
          address,
          cardId,
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data.toString());
        if (data.type === "battleResult") {
          setBattleResult(data);
        }
      } catch (err) {
        console.error("Bad WS message:", event.data);
      }
    };

    ws.onclose = () => setConnected(false);

    return () => ws.close();
  }, [address, cardId]);

  return { connected, battleResult };
}
