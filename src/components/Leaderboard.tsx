import React from 'react';
import type {Player} from '../types';
import { Trophy } from 'lucide-react';

interface LeaderboardProps {
  players: Player[];
  currentPlayerId?: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ players, currentPlayerId }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-indigo-600 mb-4">
        <Trophy size={20} />
        <h2 className="text-lg font-bold">Líderes</h2>
      </div>
      
      <div className="space-y-2">
        {players.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
              player.id === currentPlayerId
                ? 'bg-indigo-50 border-indigo-200'
                : 'bg-white border-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                index === 0 ? 'bg-yellow-400 text-white' : 
                index === 1 ? 'bg-slate-300 text-slate-600' :
                index === 2 ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {index + 1}
              </span>
              <span className={`font-medium ${player.id === currentPlayerId ? 'text-indigo-900' : 'text-slate-700'}`}>
                {player.display_name}
              </span>
            </div>
            <span className="font-bold text-indigo-600">{player.score} pts</span>
          </div>
        ))}
        
        {players.length === 0 && (
          <p className="text-slate-400 text-sm italic text-center py-4">
            Aguardando jogadores...
          </p>
        )}
      </div>
    </div>
  );
};
