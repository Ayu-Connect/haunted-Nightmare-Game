'use client';

import { useState, useEffect } from 'react';
import { Scene } from '@/types';

interface SceneDisplayProps {
  scene: Scene;
  onChoice: (choiceId: string) => void;
  loading: boolean;
}

export default function SceneDisplay({ scene, onChoice, loading }: SceneDisplayProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    let currentIndex = 0;
    const text = scene.narrative;

    const interval = setInterval(() => {
      if (currentIndex < text.length) {
        setDisplayedText(text.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [scene.narrative]);

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'border-green-700 hover:bg-green-900/20';
      case 'medium': return 'border-yellow-700 hover:bg-yellow-900/20';
      case 'high': return 'border-red-700 hover:bg-red-900/20';
      default: return 'border-gray-700 hover:bg-gray-800';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return '✓';
      case 'medium': return '⚠';
      case 'high': return '☠';
      default: return '•';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/80 p-6 rounded-lg border border-gray-800 shadow-2xl">
        <div className="mb-4">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Location</span>
          <p className="text-sm text-gray-400 mt-1">{scene.location}</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <p className="text-lg leading-relaxed whitespace-pre-wrap">
            {displayedText}
            {isTyping && <span className="animate-pulse">▊</span>}
          </p>
        </div>

        {scene.threat && (
          <div className="mt-4 p-3 bg-red-950/30 border border-red-900/50 rounded">
            <p className="text-sm text-red-400">
              <span className="font-semibold">⚠ Threat:</span> {scene.threat}
            </p>
          </div>
        )}
      </div>

      {!isTyping && scene.choices.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 uppercase tracking-wider">What will you do?</p>
          {scene.choices.map((choice) => (
            <button
              key={choice.id}
              onClick={() => onChoice(choice.id)}
              disabled={loading}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${getRiskColor(choice.riskLevel)}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">{getRiskIcon(choice.riskLevel)}</span>
                <div className="flex-1">
                  <p className="text-gray-200">{choice.text}</p>
                  {choice.requiresItem && (
                    <p className="text-xs text-gray-500 mt-1">
                      Requires: {choice.requiresItem}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <div className="inline-flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-gray-700 border-t-red-600 rounded-full animate-spin"></div>
            <div className="text-gray-500 animate-pulse">
              The darkness stirs...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
