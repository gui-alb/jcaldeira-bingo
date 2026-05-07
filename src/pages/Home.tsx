import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, signInAnonymously } from '../lib/supabase';
import { Play, PlusCircle, User, Loader2, ShieldCheck } from 'lucide-react';
import type { Session } from '../types';

export const Home: React.FC = () => {
  const [step, setStep] = useState<'login' | 'main'>('login');
  const [studentNumber, setStudentNumber] = useState('');
  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Fetch active session whenever the main screen is shown
  useEffect(() => {
    if (step !== 'main') return;
    setLoadingSession(true);
    supabase
      .from('sessions')
      .select('*')
      .eq('status', 'active')
      .maybeSingle()
      .then(({ data }) => {
        setActiveSession(data ?? null);
        setLoadingSession(false);
      });
  }, [step]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^22\d{6}$/.test(studentNumber)) {
      setError('Formato inválido. O número deve começar por 22 seguido de 6 dígitos.');
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('whitelist')
      .select('role')
      .eq('student_number', studentNumber)
      .maybeSingle();
    setLoading(false);
    if (!data) {
      setError('Número de aluno não encontrado. Fala com o teu professor.');
      return;
    }
    setRole(data.role as 'student' | 'admin');
    setStep('main');
  };

  const handleCreateSession = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await signInAnonymously();
      if (!user) throw new Error('Falha ao autenticar');

      const sessionCode = `PROF-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error: insertError } = await supabase
        .from('sessions')
        .insert({ code: sessionCode, host_id: user.id });
      if (insertError) throw insertError;

      navigate(`/join/${sessionCode}`, { state: { studentNumber } });
    } catch {
      setError('Falha ao criar sessão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = () => {
    if (!activeSession) return;
    navigate(`/join/${activeSession.code}`, { state: { studentNumber } });
  };

  if (step === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-indigo-600 mb-2">Professor Bingo</h1>
            <p className="text-slate-600">O que o professor vai dizer hoje?</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Número de Aluno</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  required
                  value={studentNumber}
                  onChange={(e) => { setStudentNumber(e.target.value); setError(''); }}
                  placeholder="22XXXXXX"
                  maxLength={8}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-mono tracking-widest"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
            <button
              type="submit"
              disabled={loading || !studentNumber.trim()}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2">Professor Bingo</h1>
          <div className="flex items-center justify-center gap-2 mt-2">
            {role === 'admin' && <ShieldCheck size={16} className="text-indigo-500" />}
            <p className="text-slate-500 font-mono text-sm">{studentNumber}</p>
            {role === 'admin' && (
              <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-full">
                Admin
              </span>
            )}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        {loadingSession ? (
          <div className="flex justify-center py-4">
            <Loader2 className="animate-spin text-indigo-400" size={28} />
          </div>
        ) : activeSession ? (
          <div className="space-y-3">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
              <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider mb-1">Sessão ativa</p>
              <p className="font-mono font-black text-indigo-700 text-2xl">{activeSession.code}</p>
            </div>
            <button
              onClick={handleJoinSession}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              <Play size={20} />
              Entrar na Sessão
            </button>
          </div>
        ) : (
          <div className="text-center py-4 text-slate-400 text-sm">
            Nenhuma sessão ativa de momento.
          </div>
        )}

        {role === 'admin' && !activeSession && !loadingSession && (
          <button
            onClick={handleCreateSession}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 px-4 rounded-lg font-semibold hover:bg-slate-900 transition-colors disabled:opacity-50"
          >
            <PlusCircle size={20} />
            {loading ? 'Criando...' : 'Criar Nova Sessão'}
          </button>
        )}
      </div>
    </div>
  );
};
