interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
}

interface RequestBody {
  session_id: string;
  phrase_id: string;
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const json = { 'Content-Type': 'application/json' };

  try {
    const { session_id, phrase_id } = (await context.request.json()) as RequestBody;
    if (!session_id || !phrase_id) {
      return new Response(JSON.stringify({ error: 'Missing session_id or phrase_id' }), { status: 400, headers: json });
    }

    const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = context.env;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      return new Response(JSON.stringify({ error: 'Missing Supabase env vars' }), { status: 500, headers: json });
    }

    const headers = {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
    };

    // Count all players currently in the session
    const playersRes = await fetch(
      `${SUPABASE_URL}/rest/v1/players?session_id=eq.${session_id}&select=id`,
      { headers }
    );
    const playersList: { id: string }[] = await playersRes.json();
    const totalPlayers = playersList.length;

    if (totalPlayers === 0) {
      return new Response(JSON.stringify({ confirmed: false }), { status: 200, headers: json });
    }

    // Count how many players marked this phrase in this session
    const marksRes = await fetch(
      `${SUPABASE_URL}/rest/v1/marks?session_id=eq.${session_id}&phrase_id=eq.${phrase_id}&select=id`,
      { headers }
    );
    const marksList: { id: string }[] = await marksRes.json();
    const ratio = marksList.length / totalPlayers;

    if (ratio >= 0.5) {
      await fetch(
        `${SUPABASE_URL}/rest/v1/marks?session_id=eq.${session_id}&phrase_id=eq.${phrase_id}&status=eq.pending`,
        {
          method: 'PATCH',
          headers: { ...headers, Prefer: 'return=minimal' },
          body: JSON.stringify({ status: 'confirmed' }),
        }
      );
      return new Response(JSON.stringify({ confirmed: true }), { status: 200, headers: json });
    }

    return new Response(JSON.stringify({ confirmed: false }), { status: 200, headers: json });
  } catch {
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: json });
  }
}
