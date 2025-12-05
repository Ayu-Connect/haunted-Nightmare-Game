'use client';

import { useState, useRef, useCallback } from 'react';
import { Scene } from '@/types';
import SceneDisplay from './SceneDisplay';
import FearMeter from './FearMeter';
import DeathScreen from './DeathScreen';

export default function GameInterface() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [fearMeter, setFearMeter] = useState(0);
  const [threatLevel, setThreatLevel] = useState(1);
  const [isAlive, setIsAlive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkpoints, setCheckpoints] = useState<any[]>([]);
  const [inventory, setInventory] = useState<string[]>([]);
  const [sceneHistory, setSceneHistory] = useState<Scene[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const requestInProgress = useRef(false);
  const lastRequestTime = useRef(0);

  const startGame = useCallback(async (retryCount = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/game/start', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to start game');
      }

      const data = await response.json();
      setSessionId(data.sessionId);
      setCurrentScene(data.initialScene);
      setFearMeter(0);
      setThreatLevel(1);
      setIsAlive(true);
      setCheckpoints([]);
      setInventory([]);
      setSceneHistory([data.initialScene]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start game';
      
      // Retry for transient errors (503, network errors)
      if (retryCount < 2 && (errorMessage.includes('temporarily unavailable') || errorMessage.includes('503'))) {
        setTimeout(() => startGame(retryCount + 1), 1000 * (retryCount + 1));
        setError(`${errorMessage}. Retrying... (${retryCount + 1}/2)`);
      } else {
        setError(errorMessage);
        setLoading(false);
      }
    } finally {
      if (retryCount === 0) {
        setLoading(false);
      }
    }
  }, []);

  const handleChoice = useCallback(async (choiceId: string, retryCount = 0) => {
    if (!sessionId || !currentScene) return;
    
    // Debounce: prevent rapid successive requests
    const now = Date.now();
    if (requestInProgress.current || (now - lastRequestTime.current < 500)) {
      return;
    }
    
    requestInProgress.current = true;
    lastRequestTime.current = now;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, choiceId, currentScene }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to process action');
      }

      const data = await response.json();
      setCurrentScene(data.scene);
      setFearMeter(data.gameState.fearMeter);
      setThreatLevel(data.gameState.threatLevel);
      setIsAlive(data.gameState.isAlive);
      setCheckpoints(data.gameState.checkpoints || []);
      setInventory(data.gameState.inventory || []);
      
      // Limit scene history to last 20 scenes to prevent memory issues
      setSceneHistory(prev => {
        const newHistory = [...prev, data.scene];
        return newHistory.length > 20 ? newHistory.slice(-20) : newHistory;
      });
      
      // Show success message if checkpoint was created
      const prevCheckpointCount = checkpoints.length;
      const newCheckpointCount = data.gameState.checkpoints?.length || 0;
      if (newCheckpointCount > prevCheckpointCount) {
        setSuccessMessage('Checkpoint saved!');
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process action';
      
      // Retry for transient errors (503, network errors)
      if (retryCount < 2 && (errorMessage.includes('temporarily unavailable') || errorMessage.includes('503'))) {
        setTimeout(() => handleChoice(choiceId, retryCount + 1), 1000 * (retryCount + 1));
        setError(`${errorMessage}. Retrying... (${retryCount + 1}/2)`);
      } else {
        setError(errorMessage);
        setLoading(false);
        requestInProgress.current = false;
      }
    } finally {
      if (retryCount === 0) {
        setLoading(false);
        requestInProgress.current = false;
      }
    }
  }, [sessionId, currentScene, checkpoints]);

  const handleRestart = useCallback(async (checkpointId?: string, retryCount = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/game/restart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, checkpointId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to restart game');
      }

      const data = await response.json();
      setSessionId(data.sessionId);
      setCurrentScene(data.scene);
      setIsAlive(true);
      setFearMeter(data.gameState.fearMeter);
      setThreatLevel(data.gameState.threatLevel);
      setCheckpoints(data.gameState.checkpoints || []);
      setInventory(data.gameState.inventory || []);
      setSceneHistory([data.scene]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to restart game';
      
      // Retry for transient errors (503, network errors)
      if (retryCount < 2 && (errorMessage.includes('temporarily unavailable') || errorMessage.includes('503'))) {
        setTimeout(() => handleRestart(checkpointId, retryCount + 1), 1000 * (retryCount + 1));
        setError(`${errorMessage}. Retrying... (${retryCount + 1}/2)`);
      } else {
        setError(errorMessage);
        setLoading(false);
      }
    } finally {
      if (retryCount === 0) {
        setLoading(false);
      }
    }
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-red-600 mb-2 tracking-wider">
            HAUNTED
          </h1>
          <p className="text-gray-400 text-sm tracking-widest">AI GAME MASTER</p>
        </header>

        {!sessionId ? (
          <div className="text-center py-20">
            <p className="text-xl mb-8 text-gray-300">
              Enter if you dare...
            </p>
            <button
              onClick={() => startGame()}
              disabled={loading}
              className="bg-red-800 hover:bg-red-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-red-900/50"
            >
              {loading ? 'Preparing...' : 'Begin Your Nightmare'}
            </button>
          </div>
        ) : (
          <>
            <FearMeter fearMeter={fearMeter} threatLevel={threatLevel} />
            
            {inventory.length > 0 && (
              <div className="mb-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                <p className="text-sm text-gray-400">Inventory: {inventory.join(', ')}</p>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-4 bg-green-900/30 border border-green-700 rounded-lg animate-fade-in">
                <div className="flex items-start gap-3">
                  <span className="text-green-500 text-xl">✓</span>
                  <div className="flex-1">
                    <p className="text-green-300 text-sm">{successMessage}</p>
                  </div>
                  <button
                    onClick={() => setSuccessMessage(null)}
                    className="text-green-500 hover:text-green-400 text-xl"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-4 bg-red-900/30 border border-red-700 rounded-lg animate-fade-in">
                <div className="flex items-start gap-3">
                  <span className="text-red-500 text-xl">⚠</span>
                  <div className="flex-1">
                    <p className="text-red-400 font-semibold mb-1">Error</p>
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-500 hover:text-red-400 text-xl"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {loading && sessionId && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-gray-900 p-8 rounded-lg border border-red-900 shadow-2xl">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-gray-700 border-t-red-600 rounded-full animate-spin"></div>
                    <p className="text-gray-300 text-lg animate-pulse">The darkness stirs...</p>
                  </div>
                </div>
              </div>
            )}

            {!isAlive && currentScene ? (
              <DeathScreen
                deathNarrative={currentScene.narrative}
                checkpoints={checkpoints}
                onRestart={handleRestart}
                loading={loading}
              />
            ) : currentScene ? (
              <SceneDisplay
                scene={currentScene}
                onChoice={handleChoice}
                loading={loading}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
