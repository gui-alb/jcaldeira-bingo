import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, signInAnonymously } from '../lib/supabase';
import { generateCardLayout } from '../utils/generateCard';
import { User, Loader2 } from 'lucide-react';
import type { Session } from '../types';

export const Join: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      if (!code) {
        navigate('/');
        return;
      }

      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('code', code.toUpperCase())
        .maybeSingle();

      if (error || !data) {
        alert('Sessão não encontrada!');
        navigate('/');
        return;
      }

      setSession(data);
      setLoading(false);
    };

    fetchSession();
  }, [code, navigate]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !session) return;

    setJoining(true);
    try {
      const user = await signInAnonymously();
      if (!user) throw new Error('Falha ao autenticar');

      // 1. Create player record
      const { error: playerError } = await supabase
        .from('players')
        .upsert({
          id: user.id,
          session_id: session.id,
          display_name: name,
          score: 0
        });

      if (playerError) throw playerError;

      // 2. Check if player already has a card
      const { data: existingCard } = await supabase
        .from('cards')
        .select('id')
        .eq('player_id', user.id)
        .eq('session_id', session.id)
        .maybeSingle();

      if (!existingCard) {
        // 3. Get all phrases to generate layout
        const { data: phrases } = await supabase.from('phrases').select('id');
        if (!phrases || phrases.length === 0) throw new Error('No phrases found');

        const layout = generateCardLayout(phrases.map(p => p.id));

        const { error: cardError } = await supabase
          .from('cards')
          .insert({
            player_id: user.id,
            session_id: session.id,
            layout
          });

        if (cardError) throw cardError;
      }

      navigate(`/session/${code}`);
    } catch (error) {
      console.error('Error joining session:', error);
      alert('Erro ao entrar na sessão.');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">Entrar na Partida</h2>
          <p className="text-indigo-600 font-mono font-bold mt-1">{code?.toUpperCase()}</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Seu Nome ou Apelido</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como quer ser chamado?"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={joining || !name.trim()}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {joining ? <Loader2 className="animate-spin" size={20} /> : 'Começar a Jogar!'}
          </button>
        </form>
      </div>
    </div>
  );
};
