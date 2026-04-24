import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, signInAnonymously } from '../lib/supabase';
import { Play, PlusCircle } from 'lucide-react';

export const Home: React.FC = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCreateSession = async () => {
    setLoading(true);
    try {
      const user = await signInAnonymously();
      if (!user) throw new Error('Falha ao autenticar anonimamente');

      const sessionCode = `PROF-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const { error } = await supabase
        .from('sessions')
        .insert({
          code: sessionCode,
          host_id: user.id
        });

      if (error) throw error;
      navigate(`/join/${sessionCode}`);
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Falha ao criar sessão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      navigate(`/join/${code.toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2">Professor Bingo</h1>
          <p className="text-slate-600">O que o professor vai dizer hoje?</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleCreateSession}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <PlusCircle size={20} />
            {loading ? 'Criando...' : 'Criar Nova Sessão'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500 uppercase">Ou entre em uma</span>
            </div>
          </div>

          <form onSubmit={handleJoinSession} className="space-y-4">
            <input
              type="text"
              placeholder="Código (ex: PROF-1234)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!code.trim()}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 px-4 rounded-lg font-semibold hover:bg-slate-900 transition-colors disabled:opacity-50"
            >
              <Play size={20} />
              Entrar na Partida
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
