import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email, redirectTo } = (await req.json()) as {
      email?: string;
      redirectTo?: string;
    };

    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Email address is required.' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // Backend gate: only seeded admin accounts can trigger password reset
    const { data: adminRow, error: adminErr } = await supabaseAdmin
      .from('admin_users')
      .select('email')
      .ilike('email', normalizedEmail)
      .maybeSingle();

    if (adminErr || !adminRow) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Password reset is restricted to seeded admin accounts.',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 403,
        }
      );
    }

    const targetRedirect =
      redirectTo || 'https://smartbuild-aqua-services.vercel.app/admin';

    // Use built-in Supabase Auth password reset
    const supabaseAnon = createClient(supabaseUrl, anonKey);
    const { error: recErr } = await supabaseAnon.auth.resetPasswordForEmail(
      adminRow.email,
      { redirectTo: targetRedirect }
    );

    if (recErr) {
      throw new Error(recErr.message);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        message:
          'Password reset email sent via Supabase Auth. Check your inbox (and spam folder).',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Reset request failed.',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
