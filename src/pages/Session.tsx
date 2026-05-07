import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { usePlayer } from '../hooks/usePlayer';
import { useCard } from '../hooks/useCard';
import { useMarks } from '../hooks/useMarks';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { BingoCard } from '../components/BingoCard';
import { Leaderboard } from '../components/Leaderboard';
import { supabase } from '../lib/supabase';
import { Loader2, Share2, LogOut, StopCircle, RotateCcw, Trophy } from 'lucide-react';

export const Session: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();

  const { session, loading: sessionLoading } = useSession(code);
  const { player, loading: playerLoading } = usePlayer(session?.id);
  const { cells, loading: cardLoading } = useCard(session?.id, player?.id);
  const { marks, toggleMark } = useMarks(session?.id, player?.id);
  const { players: leaderboardPlayers } = useLeaderboard(session?.id);

  const [isAdmin, setIsAdmin] = useState(false);
  const [showBingo, setShowBingo] = useState(false);

  // Check if current player is admin
  useEffect(() => {
    if (!player?.student_number) return;
    supabase
      .from('whitelist')
      .select('role')
      .eq('student_number', player.student_number)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.role === 'admin') setIsAdmin(true);
      });
  }, [player?.student_number]);

  // Detect blackout: all 9 cells confirmed
  useEffect(() => {
    if (cells.length !== 9 || marks.length === 0) return;
    const allConfirmed = cells.every((cell) =>
      marks.some((m) => m.phrase_id === cell.phraseId && m.status === 'confirmed')
    );
    if (allConfirmed) setShowBingo(true);
  }, [marks, cells]);

  // Redirect all players when session is closed
  useEffect(() => {
    if (session?.status === 'closed' && !isAdmin) {
      alert('A sessão foi encerrada pelo administrador.');
      navigate('/');
    }
  }, [session?.status, isAdmin, navigate]);

  const handleShare = () => {
    const url = `${window.location.origin}/join/${code}`;
    navigator.clipboard.writeText(url);
    alert('Link de convite copiado!');
  };

  const handleLeave = () => {
    if (confirm('Deseja realmente sair da partida?')) navigate('/');
  };

  const handleEndSession = async () => {
    if (!session) return;
    if (!confirm('Encerrar a sessão para todos os jogadores?')) return;
    const { error } = await supabase.from('sessions').update({ status: 'closed' }).eq('id', session.id);
    if (error) { alert(`Erro ao encerrar sessão: ${error.message}`); return; }
    navigate('/');
  };

  const handleReset = async () => {
    if (!session) return;
    if (!confirm('Resetar todas as marcações e pontuações de todos os jogadores?')) return;
    const { error } = await supabase.rpc('reset_session_marks', { p_session_id: session.id });
    if (error) alert(`Erro ao resetar: ${error.message}`);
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
        <button onClick={() => navigate(`/join/${code}`)} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold">
          Entrar na Sala
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Blackout overlay */}
      {showBingo && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="text-center">
              <div className="text-6xl mb-3">🎉</div>
              <h2 className="text-3xl font-black text-indigo-600">BINGO!</h2>
              <p className="text-slate-500 mt-1">Completaste todas as células!</p>
            </div>
            <Leaderboard players={leaderboardPlayers} currentPlayerId={player?.id} />
            <button
              onClick={() => setShowBingo(false)}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
            >
              Continuar a ver
            </button>
          </div>
        </div>
      )}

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
            {showBingo && (
              <button
                onClick={() => setShowBingo(true)}
                className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                title="Ver Leaderboard"
              >
                <Trophy size={20} />
              </button>
            )}
            <button onClick={handleShare} className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Convidar">
              <Share2 size={20} />
            </button>
            {isAdmin && (
              <>
                <button onClick={handleReset} className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Resetar Marcações">
                  <RotateCcw size={20} />
                </button>
                <button onClick={handleEndSession} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Encerrar Sessão">
                  <StopCircle size={20} />
                </button>
              </>
            )}
            <button onClick={handleLeave} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Sair">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-slate-200">
            {cardLoading ? (
              <div className="aspect-square flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={40} />
              </div>
            ) : (
              <BingoCard cells={cells} marks={marks} onToggleMark={toggleMark} />
            )}
            <p className="text-center text-slate-400 text-xs sm:text-sm mt-6">
              Toque em uma frase quando o professor disser. <br />
              Ela será confirmada quando mais pessoas marcarem também!
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-lg shadow-indigo-200">
            <p className="text-indigo-200 text-sm font-medium">Minha Pontuação</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{player?.score || 0}</span>
              <span className="text-indigo-200 font-bold uppercase text-xs tracking-widest">pontos</span>
            </div>
            <div className="mt-4 pt-4 border-t border-indigo-500 flex items-center gap-3">
              {player?.avatar_url ? (
                <img src={player.avatar_url} alt="avatar" className="w-8 h-8 rounded-full bg-white/20 object-cover" />
              ) : (
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
                  {player?.display_name?.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-semibold truncate font-mono text-sm">{player?.display_name}</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <Leaderboard players={leaderboardPlayers} currentPlayerId={player?.id} />
          </div>
        </div>
      </main>
    </div>
  );
};
