import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { usePlayer } from '../hooks/usePlayer';
import { useCard } from '../hooks/useCard';
import { useMarks } from '../hooks/useMarks';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { BingoCard } from '../components/BingoCard';
import { Leaderboard } from '../components/Leaderboard';
import { Loader2, Share2, LogOut } from 'lucide-react';

export const Session: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  
  const { session, loading: sessionLoading } = useSession(code);
  const { player, loading: playerLoading } = usePlayer(session?.id);
  const { cells, loading: cardLoading } = useCard(session?.id, player?.id);
  const { marks, toggleMark } = useMarks(session?.id, player?.id);
  const { players: leaderboardPlayers } = useLeaderboard(session?.id);

  const handleShare = () => {
    const url = `${window.location.origin}/join/${code}`;
    navigator.clipboard.writeText(url);
    alert('Link de convite copiado!');
  };

  const handleLeave = () => {
    if (confirm('Deseja realmente sair da partida?')) {
      navigate('/');
    }
  };

  if (sessionLoading || playerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  if (!session || (!player && !playerLoading)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Ops! Sessão não encontrada.</h2>
        <p className="text-slate-600 mb-6">Você precisa entrar na sala antes de jogar.</p>
        <button
          onClick={() => navigate(`/join/${code}`)}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold"
        >
          Entrar na Sala
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-indigo-600 hidden sm:block">Professor Bingo</h1>
            <div className="bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 flex items-center gap-2">
              <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider">Sala</span>
              <span className="font-mono font-black text-indigo-700">{code?.toUpperCase()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Convidar Amigos"
            >
              <Share2 size={20} />
            </button>
            <button
              onClick={handleLeave}
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Sair"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Game Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-slate-200">
            {cardLoading ? (
              <div className="aspect-square flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={40} />
              </div>
            ) : (
              <BingoCard
                cells={cells}
                marks={marks}
                onToggleMark={toggleMark}
              />
            )}
            <p className="text-center text-slate-400 text-xs sm:text-sm mt-6">
              Toque em uma frase quando o professor disser. <br />
              Ela será confirmada quando mais pessoas marcarem também!
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* My Stats */}
          <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200">
            <p className="text-indigo-200 text-sm font-medium">Minha Pontuação</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{player?.score || 0}</span>
              <span className="text-indigo-200 font-bold uppercase text-xs tracking-widest">pontos</span>
            </div>
            <div className="mt-4 pt-4 border-t border-indigo-500 flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
                {player?.display_name?.charAt(0).toUpperCase()}
              </div>
              <span className="font-semibold truncate">{player?.display_name}</span>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <Leaderboard 
              players={leaderboardPlayers} 
              currentPlayerId={player?.id} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};
