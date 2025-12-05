// File: components/MultiplayerGameClient.tsx
"use client";

import { useEffect, useState } from "react";
import type { Room, MultiplayerScene } from "@/lib/gameTypes";

interface Props {
    roomId: string;
}

type CharacterClass = "Hunter" | "Seer" | "Rogue" | "Scholar";

interface PlayerPosition {
    x: number;
    y: number;
}

const GRID_WIDTH = 12;
const GRID_HEIGHT = 6;

// Some pumpkin tiles on the mini-map
const PUMPKIN_TILES: PlayerPosition[] = [
    { x: 2, y: 4 },
    { x: 5, y: 3 },
    { x: 8, y: 4 },
    { x: 10, y: 3 }
];

export default function MultiplayerGameClient({ roomId }: Props) {
    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [sendingChoice, setSendingChoice] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // local player character
    const [charClass, setCharClass] = useState<CharacterClass | null>(null);
    const [pos, setPos] = useState<PlayerPosition>({
        x: Math.floor(GRID_WIDTH / 2),
        y: GRID_HEIGHT - 1
    });
    const [lastEvent, setLastEvent] = useState<string | null>(null);

    // ---- Poll room state (multiplayer story) ----
    useEffect(() => {
        let cancelled = false;

        async function fetchRoom() {
            try {
                const res = await fetch(`/api/rooms/state/${roomId}`);
                if (!res.ok) throw new Error("Room not found");
                const data = (await res.json()) as Room;
                if (!cancelled) {
                    setRoom(data);
                    setLoading(false);
                }
            } catch (err: any) {
                if (!cancelled) {
                    setError(err.message ?? "Failed to load room");
                    setLoading(false);
                }
            }
        }

        fetchRoom();
        const id = setInterval(fetchRoom, 2500);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, [roomId]);

    // ---- Handle keyboard movement (WASD / arrows) ----
    useEffect(() => {
        function handleKey(e: KeyboardEvent) {
            if (!charClass) return; // wait till player picks a class

            if (
                ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(
                    e.key
                )
            ) {
                e.preventDefault();
            }

            setPos((prev) => {
                let { x, y } = prev;
                if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") y -= 1;
                if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") y += 1;
                if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") x -= 1;
                if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") x += 1;

                // clamp inside grid
                x = Math.max(0, Math.min(GRID_WIDTH - 1, x));
                y = Math.max(0, Math.min(GRID_HEIGHT - 1, y));

                const nextPos = { x, y };

                // check if standing on pumpkin
                const onPumpkin = PUMPKIN_TILES.some((t) => t.x === x && t.y === y);
                if (onPumpkin) {
                    setLastEvent(
                        "The pumpkin flares bright. The house pays attention to your next choice…"
                    );
                } else {
                    setLastEvent(null);
                }

                return nextPos;
            });
        }

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [charClass]);

    const handleChoice = async (index: number) => {
        if (!room || room.scene.isEnding) return;

        try {
            setSendingChoice(true);
            const res = await fetch("/api/rooms/choice", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ roomId, choiceIndex: index })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Choice failed");
            setRoom(data as Room);
        } catch (err: any) {
            setError(err.message ?? "Choice failed");
        } finally {
            setSendingChoice(false);
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-black text-gray-200">
                <p>Summoning the house…</p>
            </main>
        );
    }

    if (!room) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-black text-red-400">
                <p>Room vanished into the fog.</p>
            </main>
        );
    }

    const scene = room.scene;

    // ---- UI helpers ----
    const renderCell = (x: number, y: number) => {
        const isPlayer = pos.x === x && pos.y === y;
        const isPumpkin = PUMPKIN_TILES.some((p) => p.x === x && p.y === y);
        const base =
            "w-8 h-8 md:w-10 md:h-10 border border-orange-900/40 flex items-center justify-center text-xs md:text-sm";

        if (isPlayer) {
            return (
                <div
                    key={`${x}-${y}`}
                    className={
                        base +
                        " bg-orange-500/80 text-black font-bold shadow-[0_0_18px_rgba(249,115,22,0.9)]"
                    }
                >
                    {charClass ? charClass.charAt(0) : "?"}
                </div>
            );
        }

        if (isPumpkin) {
            return (
                <div
                    key={`${x}-${y}`}
                    className={base + " bg-orange-900/70 text-yellow-300"}
                >
                    🎃
                </div>
            );
        }

        return (
            <div
                key={`${x}-${y}`}
                className={base + " bg-slate-950/60"}
            />
        );
    };

    return (
        <main className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black text-gray-100 px-4 py-10">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Top header */}
                <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-wide text-red-500">
                            Haunted Manor – Room {room.id}
                        </h1>
                        <p className="text-xs text-gray-400 mt-1">
                            Threat level: <span className="uppercase">{scene.threat}</span>
                        </p>
                    </div>
                    <div className="text-xs text-gray-400">
                        Players:
                        <span className="ml-1 text-gray-200">
                            {room.players.map((p: { name: string }) => p.name).join(", ")}
                        </span>
                    </div>
                </header>

                {/* Character select overlay (first time) */}
                {!charClass && (
                    <section className="bg-black/70 border border-red-900/70 rounded-xl p-5 shadow-[0_0_40px_rgba(0,0,0,0.95)]">
                        <h2 className="text-lg font-semibold text-red-400 mb-3">
                            Choose your role
                        </h2>
                        <p className="text-xs text-gray-400 mb-4">
                            Use arrow keys or WASD to move once you&apos;ve chosen.
                        </p>
                        <div className="grid gap-3 md:grid-cols-4 text-sm">
                            {(["Hunter", "Seer", "Rogue", "Scholar"] as CharacterClass[]).map(
                                (role) => (
                                    <button
                                        key={role}
                                        onClick={() => setCharClass(role)}
                                        className="bg-red-900/70 hover:bg-red-700/80 border border-red-500/60 rounded-lg px-3 py-3 text-left transition-transform hover:-translate-y-0.5"
                                    >
                                        <div className="font-semibold text-red-50 mb-1">{role}</div>
                                        <p className="text-[11px] text-red-100/70">
                                            {role === "Hunter" &&
                                                "Front-line investigator, brave but reckless."}
                                            {role === "Seer" &&
                                                "Feels what the house is thinking before others do."}
                                            {role === "Rogue" &&
                                                "Sneaks through the dark and dodges trouble."}
                                            {role === "Scholar" && "Knows too much about old curses."}
                                        </p>
                                    </button>
                                )
                            )}
                        </div>
                    </section>
                )}

                {/* Mini-map + status */}
                <section className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-6">
                    {/* Grid */}
                    <div className="bg-black/70 border border-orange-900/70 rounded-xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.95)]">
                        <h2 className="text-sm font-semibold text-orange-300 mb-3 uppercase tracking-wide">
                            Courtyard
                        </h2>
                        <div className="text-[10px] text-gray-400 mb-2">
                            Move with <span className="font-semibold">W A S D</span> or{" "}
                            <span className="font-semibold">arrow keys</span>. Step on 🎃 to
                            wake the house.
                        </div>
                        <div
                            className="inline-grid gap-1 bg-slate-950/80 p-2 rounded-lg"
                            style={{
                                gridTemplateColumns: `repeat(${GRID_WIDTH}, minmax(0, 1fr))`
                            }}
                        >
                            {Array.from({ length: GRID_HEIGHT }).map((_, row) =>
                                Array.from({ length: GRID_WIDTH }).map((_, col) =>
                                    renderCell(col, row)
                                )
                            )}
                        </div>
                        <div className="mt-3 text-xs text-gray-300 flex flex-wrap gap-3">
                            <div>
                                Position:{" "}
                                <span className="text-orange-300">
                                    ({pos.x},{pos.y})
                                </span>
                            </div>
                            {charClass && (
                                <div>
                                    Role: <span className="text-orange-300">{charClass}</span>
                                </div>
                            )}
                        </div>
                        {lastEvent && (
                            <p className="mt-2 text-xs text-orange-200 bg-orange-900/40 border border-orange-500/60 rounded-md px-3 py-2">
                                {lastEvent}
                            </p>
                        )}
                    </div>

                    {/* Story panel */}
                    <div className="bg-black/60 border border-red-900/60 rounded-xl p-5 shadow-[0_0_40px_rgba(0,0,0,0.9)] flex flex-col gap-4">
                        {scene.title && (
                            <h2 className="text-sm font-semibold mb-1 text-red-400 uppercase tracking-wide">
                                {scene.title}
                            </h2>
                        )}
                        <p className="text-sm leading-relaxed text-gray-200">
                            {scene.text}
                        </p>

                        {scene.isEnding && (
                            <p className="mt-1 text-xs text-red-300 italic">
                                The house has spoken. Refresh this page or create a new room to
                                tempt it again.
                            </p>
                        )}

                        {!scene.isEnding && (
                            <div className="mt-3 space-y-2">
                                <p className="text-[11px] text-gray-400 uppercase tracking-wide">
                                    Choose together:
                                </p>
                                <div className="grid gap-2">
                                    {scene.choices.map((choice: string, index: number) => (
                                        <button
                                            key={index}
                                            onClick={() => handleChoice(index)}
                                            disabled={sendingChoice}
                                            className="text-left text-sm
                        bg-red-900/70 hover:bg-red-700/80
                        disabled:bg-gray-800 disabled:text-gray-500
                        border border-red-500/50
                        rounded-lg px-4 py-2.5
                        shadow-[0_0_18px_rgba(248,113,113,0.4)]
                        transition-transform duration-150
                        hover:-translate-y-0.5"
                                        >
                                            {choice}
                                        </button>
                                    ))}
                                </div>
                                {sendingChoice && (
                                    <p className="text-[11px] text-gray-400">
                                        The house is listening to your choice…
                                    </p>
                                )}
                            </div>
                        )}

                        {error && (
                            <p className="text-[11px] text-red-400 bg-red-950/40 border border-red-800 rounded-md px-3 py-2">
                                {error}
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
