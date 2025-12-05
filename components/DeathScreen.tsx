'use client';

interface DeathScreenProps {
  deathNarrative: string;
  checkpoints: any[];
  onRestart: (checkpointId?: string) => void;
  loading: boolean;
}

export default function DeathScreen({
  deathNarrative,
  checkpoints,
  onRestart,
  loading,
}: DeathScreenProps) {
  const lastCheckpoint = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1] : null;

  return (
    <div className="text-center space-y-8 py-12">
      <div className="space-y-4">
        <h2 className="text-4xl font-bold text-red-600 animate-pulse">
          YOU DIED
        </h2>
        
        <div className="max-w-2xl mx-auto bg-gray-900/80 p-6 rounded-lg border border-red-900/50">
          <p className="text-lg leading-relaxed text-gray-300">
            {deathNarrative}
          </p>
        </div>
      </div>

      <div className="space-y-4 max-w-md mx-auto">
        {lastCheckpoint && (
          <button
            onClick={() => onRestart(lastCheckpoint.id)}
            disabled={loading}
            className="w-full bg-yellow-800 hover:bg-yellow-700 text-white px-6 py-4 rounded-lg text-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Loading...' : 'Restart from Checkpoint'}
          </button>
        )}

        <button
          onClick={() => onRestart()}
          disabled={loading}
          className="w-full bg-gray-800 hover:bg-gray-700 text-white px-6 py-4 rounded-lg text-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? 'Loading...' : 'Begin New Game'}
        </button>
      </div>

      {lastCheckpoint && (
        <p className="text-sm text-gray-500">
          Last checkpoint: {lastCheckpoint.location}
        </p>
      )}
    </div>
  );
}
