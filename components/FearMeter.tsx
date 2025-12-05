'use client';

interface FearMeterProps {
  fearMeter: number;
  threatLevel: number;
}

export default function FearMeter({ fearMeter, threatLevel }: FearMeterProps) {
  const getFearColor = () => {
    if (fearMeter >= 86) return 'bg-red-600';
    if (fearMeter >= 61) return 'bg-orange-500';
    if (fearMeter >= 31) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getFearLabel = () => {
    if (fearMeter >= 86) return 'TERROR';
    if (fearMeter >= 61) return 'FRIGHTENED';
    if (fearMeter >= 31) return 'UNEASY';
    return 'CALM';
  };

  const shouldPulse = fearMeter >= 61;

  return (
    <div className="mb-6 p-4 bg-gray-900/50 rounded-lg border border-gray-800">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Fear Level</span>
        <span className={`text-sm font-semibold ${shouldPulse ? 'animate-pulse' : ''}`}>
          {getFearLabel()} ({fearMeter}/100)
        </span>
      </div>
      
      <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${getFearColor()} ${shouldPulse ? 'animate-pulse-slow' : ''}`}
          style={{ width: `${fearMeter}%` }}
        />
      </div>

      <div className="flex justify-between items-center mt-2">
        <span className="text-xs text-gray-600">Threat Level: {threatLevel}/10</span>
        {fearMeter >= 86 && (
          <span className="text-xs text-red-500 animate-pulse">⚠ CRITICAL</span>
        )}
      </div>
    </div>
  );
}
