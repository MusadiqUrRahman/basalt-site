import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

export const prerender = false;

const MAX_MESSAGE = 5000;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const clean = (v: unknown, max = 300) => String(v ?? '').trim().slice(0, max);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown> = {};
  try {
    const type = request.headers.get('content-type') || '';
    if (type.includes('application/json')) {
      data = (await request.json()) as Record<string, unknown>;
    } else {
      const form = await request.formData();
      data = Object.fromEntries(form.entries());
    }
  } catch {
    return json({ ok: false, error: 'Could not read the request body.' }, 400);
  }

  // Honeypot: pretend it worked, do nothing.
  if (clean(data._gotcha)) return json({ ok: true });

  const name = clean(data.name, 120);
  const email = clean(data.email, 200);
  const company = clean(data.company, 160);
  const topic = clean(data.topic || data.project_type || 'Website enquiry', 160);
  const budget = clean(data.budget, 80);
  const message = clean(data.message, MAX_MESSAGE) || `New ${topic} request.`;

  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, error: 'A valid email address is required.' }, 400);
  }

  const subject = `${topic}${name ? ` - ${name}` : ''}`;
  const text = [
    `Name: ${name || '-'}`,
    `Email: ${email}`,
    `Company: ${company || '-'}`,
    `Topic: ${topic}`,
    `Budget: ${budget || '-'}`,
    '',
    message,
  ].join('\n');

  const host = process.env.SMTP_HOST;

  try {
    if (host) {
      const nodemailer = await import('nodemailer');
      const port = Number(process.env.SMTP_PORT || 587);
      const transport = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
      });
      await transport.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO || process.env.MAIL_FROM || process.env.SMTP_USER,
        replyTo: email,
        subject,
        text,
      });
    } else {
      // No SMTP configured: keep the submission so nothing is lost in dev.
      const dir = path.join(process.cwd(), '.data');
      await fs.mkdir(dir, { recursive: true });
      await fs.appendFile(
        path.join(dir, 'submissions.jsonl'),
        JSON.stringify({ at: new Date().toISOString(), name, email, company, topic, budget, message }) + '\n',
        'utf8'
      );
      console.info(`[contact] stored locally (no SMTP configured): ${email} - ${topic}`);
    }
  } catch (err) {
    console.error('[contact] failed to send:', err);
    return json({ ok: false, error: 'We could not send that. Write to hello@basalt.studio instead.' }, 502);
  }

  return json({ ok: true });
};
