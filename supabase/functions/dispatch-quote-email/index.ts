import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

interface QuotePayload {
  quoteId?: string;
  service: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  county: string;
  area: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as QuotePayload;
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail =
      Deno.env.get('MAIL_FROM') ||
      'Smartbuild Aqua Services <onboarding@resend.dev>';

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // Always read live admin-configured notification email from site_settings
    const { data: settings } = await supabaseAdmin
      .from('site_settings')
      .select('notification_email, contact_phone, head_branch')
      .eq('id', 'default')
      .maybeSingle();

    const adminEmail =
      settings?.notification_email?.trim() || 'trizahmbuti@gmail.com';
    const contactPhone = settings?.contact_phone?.trim() || '0723322280';
    const headBranch = settings?.head_branch?.trim() || 'Nakuru';

    let emailStatus = 'queued_no_provider';
    let providerNote = 'Configure RESEND_API_KEY in Supabase Secrets to enable live SMTP/API delivery.';

    if (resendKey && body.customerEmail) {
      // 1. Send confirmation email to customer
      const customerHtml = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0F172A;">
          <h2 style="color:#145BE8;margin-bottom:8px;">Smartbuild Aqua Services — Quote Request Received</h2>
          <p>Jambo <strong>${body.customerName}</strong>,</p>
          <p>Thank you for requesting a quotation for <strong>${body.service}</strong> in <strong>${body.area}, ${body.county}</strong>.</p>
          <p>Our ${headBranch} Head Office engineering team will review your site details and contact you on <strong>${body.customerPhone}</strong> or via this email.</p>
          <hr style="border:none;border-top:1px solid #E2E8F0;margin:20px 0;" />
          <p style="font-size:13px;color:#475569;">
            <strong>${headBranch} Head Branch</strong><br/>
            Phone: ${contactPhone}<br/>
            Email: ${adminEmail}
          </p>
        </div>
      `;

      // 2. Send lead alert to configured Admin Email
      const adminHtml = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0F172A;">
          <h2 style="color:#145BE8;margin-bottom:8px;">New Borehole / Water Quote Request</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#64748B;">Service</td><td style="font-weight:600;">${body.service}</td></tr>
            <tr><td style="padding:6px 0;color:#64748B;">Customer</td><td style="font-weight:600;">${body.customerName}</td></tr>
            <tr><td style="padding:6px 0;color:#64748B;">Customer Email</td><td>${body.customerEmail}</td></tr>
            <tr><td style="padding:6px 0;color:#64748B;">Phone</td><td>${body.customerPhone}</td></tr>
            <tr><td style="padding:6px 0;color:#64748B;">County / Area</td><td>${body.county} — ${body.area}</td></tr>
          </table>
        </div>
      `;

      const [custRes, admRes] = await Promise.all([
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [body.customerEmail],
            subject: `Quote Request Received — ${body.service}`,
            html: customerHtml,
          }),
        }),
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [adminEmail],
            reply_to: body.customerEmail,
            subject: `New Quote Lead: ${body.service} (${body.county})`,
            html: adminHtml,
          }),
        }),
      ]);

      if (custRes.ok && admRes.ok) {
        emailStatus = 'sent';
        providerNote = `Dispatched to ${body.customerEmail} and ${adminEmail}`;
      } else {
        emailStatus = 'provider_error';
        providerNote = `Customer status ${custRes.status}, Admin status ${admRes.status}`;
      }
    }

    if (body.quoteId) {
      await supabaseAdmin
        .from('quote_requests')
        .update({
          email_status: emailStatus,
          notified_email: adminEmail,
        })
        .eq('id', body.quoteId);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        emailStatus,
        notifiedEmail: adminEmail,
        customerEmail: body.customerEmail,
        note: providerNote,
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
        error: err instanceof Error ? err.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
