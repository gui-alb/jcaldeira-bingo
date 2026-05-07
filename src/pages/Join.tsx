import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase, signInAnonymously } from '../lib/supabase';
import { generateCardLayout } from '../utils/generateCard';
import { User, Loader2, CheckCircle2 } from 'lucide-react';
import type { Session, Avatar } from '../types';

export const Join: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const stateStudentNumber = (location.state as { studentNumber?: string })?.studentNumber;
  const [studentNumber, setStudentNumber] = useState(stateStudentNumber ?? '');
  const [studentConfirmed, setStudentConfirmed] = useState(!!stateStudentNumber);
  const [studentError, setStudentError] = useState('');
  const [checkingStudent, setCheckingStudent] = useState(false);

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState('');

  useEffect(() => {
    const fetchSession = async () => {
      if (!code) { navigate('/'); return; }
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

  useEffect(() => {
    supabase.from('avatars').select('*').then(({ data }) => {
      if (data && data.length > 0) {
        setAvatars(data);
        setSelectedAvatarUrl(data[0].url);
      }
    });
  }, []);

  const handleVerifyStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');
    if (!/^22\d{6}$/.test(studentNumber)) {
      setStudentError('Formato inválido. Use 22XXXXXX');
      return;
    }
    setCheckingStudent(true);
    const { data } = await supabase
      .from('whitelist')
      .select('student_number')
      .eq('student_number', studentNumber)
      .maybeSingle();
    setCheckingStudent(false);
    if (!data) {
      setStudentError('Número não encontrado. Fala com o teu professor.');
      return;
    }
    setStudentConfirmed(true);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !studentConfirmed) return;

    setJoining(true);
    try {
      const user = await signInAnonymously();
      if (!user) throw new Error('Falha ao autenticar');

      // Look up by student_number — more reliable than user.id which changes
      // when the anonymous auth token expires or the user opens a new browser.
      const { data: existingPlayer } = await supabase
        .from('players')
        .select('id')
        .eq('student_number', studentNumber)
        .eq('session_id', session.id)
        .maybeSingle();

      if (existingPlayer) {
        if (existingPlayer.id === user.id) {
          // Same auth session — go directly, nothing to change.
          navigate(`/session/${code}`);
          return;
        }
        // Auth session changed (token expired / new browser) — replace the old
        // player record with the current user.id so RLS policies keep working.
        const { error: replaceError } = await supabase.rpc('replace_player', {
          p_student_number: studentNumber,
          p_session_id: session.id,
          p_new_user_id: user.id,
          p_display_name: studentNumber,
          p_avatar_url: selectedAvatarUrl || null,
        });
        if (replaceError) throw replaceError;

        // Create a new card for the fresh player record
        const { data: phrases } = await supabase.from('phrases').select('id');
        if (!phrases || phrases.length === 0) throw new Error('No phrases found');
        const layout = generateCardLayout(phrases.map((p) => p.id));
        await supabase.from('cards').insert({ player_id: user.id, session_id: session.id, layout });
        navigate(`/session/${code}`);
        return;
      }

      // First time joining: create player record and card
      const { error: playerError } = await supabase.from('players').insert({
        id: user.id,
        session_id: session.id,
        display_name: studentNumber,
        avatar_url: selectedAvatarUrl || null,
        student_number: studentNumber,
        score: 0,
      });
      if (playerError) throw playerError;

      const { data: phrases } = await supabase.from('phrases').select('id');
      if (!phrases || phrases.length === 0) throw new Error('No phrases found');
      const layout = generateCardLayout(phrases.map((p) => p.id));
      const { error: cardError } = await supabase.from('cards').insert({
        player_id: user.id,
        session_id: session.id,
        layout,
      });
      if (cardError) throw cardError;

      navigate(`/session/${code}`);
    } catch (err) {
      console.error('Error joining session:', err);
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
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">Entrar na Partida</h2>
          <p className="text-indigo-600 font-mono font-bold mt-1">{code?.toUpperCase()}</p>
        </div>

        {!studentConfirmed ? (
          <form onSubmit={handleVerifyStudent} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Número de Aluno</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  required
                  value={studentNumber}
                  onChange={(e) => { setStudentNumber(e.target.value); setStudentError(''); }}
                  placeholder="22XXXXXX"
                  maxLength={8}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-mono tracking-widest"
                />
              </div>
              {studentError && <p className="text-red-500 text-sm">{studentError}</p>}
            </div>
            <button
              type="submit"
              disabled={checkingStudent || !studentNumber.trim()}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {checkingStudent ? <Loader2 className="animate-spin" size={20} /> : 'Verificar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="space-y-6">
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
              <CheckCircle2 size={18} className="text-green-500 shrink-0" />
              <span className="font-mono text-sm text-green-700">{studentNumber}</span>
            </div>

            {avatars.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Escolhe o teu Avatar</label>
                <div className="grid grid-cols-4 gap-3">
                  {avatars.map((avatar) => (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() => setSelectedAvatarUrl(avatar.url)}
                      title={avatar.label}
                      className={`aspect-square rounded-full overflow-hidden border-2 transition-all hover:scale-105 bg-slate-100 ${
                        selectedAvatarUrl === avatar.url
                          ? 'border-indigo-500 ring-2 ring-indigo-300'
                          : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={avatar.url}
                        alt={avatar.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {joining ? <Loader2 className="animate-spin" size={20} /> : 'Começar a Jogar!'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
