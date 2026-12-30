import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-keepalive-hop',
};

const PEER_NAME = 'soma-school';
const PEER_FUNCTION_URL =
  'https://vdsskamtawzjezwqqfhd.supabase.co/functions/v1/keepalive';
const PEER_REST_URL =
  'https://vdsskamtawzjezwqqfhd.supabase.co/rest/v1/schools?select=revision&limit=1';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const peerKey =
      Deno.env.get('SOMA_PUBLISHABLE_KEY') ||
      'sb_publishable_ZDQtPosKQnS59lZFz0dCvw_I9uWdQ-J';

    const hop = Number(req.headers.get('x-keepalive-hop') ?? '0');
    const source = new URL(req.url).searchParams.get('source') || 'external';

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // 1. Live Postgres query on Smartbuild Aqua database
    const { count, error: dbErr } = await supabaseAdmin
      .from('products')
      .select('id', { count: 'exact', head: true });

    let peerStatus: number | null = null;

    // 2. Mutual cross-ping to Soma School backend (avoid infinite loop via hop check)
    if (hop < 1) {
      const [fnRes, restRes] = await Promise.all([
        fetch(`${PEER_FUNCTION_URL}?source=smartbuild-aqua`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-keepalive-hop': '1',
          },
          body: JSON.stringify({ from: 'smartbuild-aqua' }),
        }).catch(() => null),
        fetch(PEER_REST_URL, {
          headers: { apikey: peerKey },
        }).catch(() => null),
      ]);
      peerStatus = fnRes?.status ?? restRes?.status ?? 0;
    }

    // 3. Record heartbeat & prune logs older than 30 days
    await supabaseAdmin.from('keepalive_heartbeats').insert({
      source: `${source} (hop=${hop})`,
      peer_name: PEER_NAME,
      peer_status: peerStatus,
      db_ok: !dbErr,
    });

    await supabaseAdmin
      .from('keepalive_heartbeats')
      .delete()
      .lt('created_at', new Date(Date.now() - 30 * 86400 * 1000).toISOString());

    return new Response(
      JSON.stringify({
        ok: !dbErr,
        project: 'smartbuild-aqua',
        productsCount: count ?? 0,
        hop,
        peer: PEER_NAME,
        peerStatus,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: dbErr ? 500 : 200,
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        project: 'smartbuild-aqua',
        error: err instanceof Error ? err.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
