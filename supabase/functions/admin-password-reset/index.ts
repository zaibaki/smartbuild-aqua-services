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
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail =
      Deno.env.get('MAIL_FROM') ||
      'Smartbuild Aqua Admin <onboarding@resend.dev>';

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // STRICT BACKEND CHECK: Only emails explicitly seeded in public.admin_users can reset passwords
    const { data: adminRow, error: adminErr } = await supabaseAdmin
      .from('admin_users')
      .select('email, role')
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

    // If Resend is configured, generate official Supabase recovery link and deliver reliably via Resend
    if (resendKey) {
      const { data: linkData, error: linkErr } =
        await supabaseAdmin.auth.admin.generateLink({
          type: 'recovery',
          email: adminRow.email,
          options: { redirectTo: targetRedirect },
        });

      if (linkErr || !linkData?.properties?.action_link) {
        throw new Error(
          linkErr?.message || 'Could not generate recovery link.'
        );
      }

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminRow.email],
          subject: 'Smartbuild Aqua Admin — Reset Your Password',
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0F172A;">
              <h2 style="color:#145BE8;margin-bottom:8px;">Smartbuild Aqua Admin Password Reset</h2>
              <p>A password reset was requested for your seeded admin account (<strong>${adminRow.email}</strong>).</p>
              <p style="margin:24px 0;">
                <a href="${linkData.properties.action_link}" style="display:inline-block;padding:12px 24px;background:#145BE8;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;">
                  Reset Admin Password
                </a>
              </p>
              <p style="font-size:12px;color:#64748B;">If you did not request this, you can safely ignore this email.</p>
            </div>
          `,
        }),
      });

      if (!emailRes.ok) {
        const errBody = await emailRes.text();
        throw new Error(`Email provider error (${emailRes.status}): ${errBody}`);
      }

      return new Response(
        JSON.stringify({
          ok: true,
          provider: 'resend',
          message: `Password reset link sent to ${adminRow.email}.`,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Fallback: call Supabase Auth built-in mailer (subject to Supabase's 2/hr & team-member limits without Custom SMTP)
    const supabaseAnon = createClient(supabaseUrl, anonKey);
    const { error: recErr } = await supabaseAnon.auth.resetPasswordForEmail(
      adminRow.email,
      { redirectTo: targetRedirect }
    );

    if (recErr) {
      if (recErr.message.toLowerCase().includes('invalid')) {
        throw new Error(
          'Email delivery requires Custom SMTP in Supabase Auth or RESEND_API_KEY in Supabase Secrets (Supabase built-in mailer blocks external Gmail addresses).'
        );
      }
      throw new Error(recErr.message);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        provider: 'supabase_builtin',
        message:
          'Reset triggered via Supabase default mailer. Note: Supabase built-in email is capped at 2 emails/hr and may not deliver to external Gmail addresses unless Custom SMTP or RESEND_API_KEY is configured.',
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
