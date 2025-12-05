'use client';

import { useState } from 'react';
import GameInterface from '@/components/GameInterface';

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);

  if (gameStarted) {
    return (
      <main className="min-h-screen bg-black">
        <GameInterface />
      </main>
    );
  }

  return (
    <main
      className="relative min-h-screen flex items-center justify-center px-4 text-center overflow-hidden"
    >
      {/* 🔥 Background: haunted pumpkins image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: "url('/bg-haunted-yard.png')" }}
      />

      {/* Dark overlay so text readable */}
      <div className="absolute inset-0 bg-black/70" />

      {/* Main title + CTA – jo pehle tha, bas thoda centered */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        <h1 className="text-5xl md:text-6xl font-bold text-red-600 tracking-[0.25em] drop-shadow-[0_0_18px_rgba(0,0,0,0.9)]">
          HAUNTED
        </h1>
        <p className="text-xs md:text-sm text-gray-200 uppercase tracking-[0.35em]">
          AI GAME MASTER
        </p>
        <p className="max-w-xl text-gray-100 mt-8 mb-6 text-lg md:text-xl italic">
          Enter if you dare... every pumpkin watches your every move.
        </p>

        {/* Normal start button (optional – keep if you already had it) */}
        <button
          onClick={() => setGameStarted(true)}
          className="hidden md:inline-flex bg-red-700/90 hover:bg-red-900 text-white font-semibold py-3 px-10 rounded-lg shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          Begin Your Nightmare
        </button>
      </div>

      {/* 🎃 Active pumpkin button – Story Mode */}
      {/* Isko bottom center pe rakho, taaki image me jo pumpkins hain unke upar jaisa feel aaye */}
      <button
        onClick={() => setGameStarted(true)}
        aria-label="Story Mode"
        className="group absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center text-orange-200"
      >
        {/* Invisible circular hit area that sits roughly where a pumpkin is */}
        <span className="h-20 w-20 md:h-24 md:w-24 rounded-full border border-orange-400/60 shadow-[0_0_25px_rgba(248,171,60,0.7)] bg-orange-500/0 group-hover:bg-orange-500/10 transition-colors duration-200" />

        {/* Label chip – yaha text dikh raha hai */}
        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-black/70 px-4 py-1.5 text-sm md:text-base uppercase tracking-wide border border-orange-400/70 shadow-[0_0_18px_rgba(248,171,60,0.6)] group-hover:shadow-[0_0_26px_rgba(248,171,60,0.9)] transition-shadow duration-200">
          <span className="text-lg">🎃</span>
          <span>Story Mode</span>
        </span>

        {/* Small helper text */}
        <span className="mt-1 text-[11px] md:text-xs text-orange-200/70">
          Tap the jack-o&apos;-lantern to begin
        </span>
      </button>
    </main>
  );
}
