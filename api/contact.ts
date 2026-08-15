import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

/**
 * Contact form endpoint.
 *
 * Runs server-side on purpose: the Resend API key must never reach the browser,
 * where anyone could read it out of the bundle and send mail as the site owner.
 * The key is read from the RESEND_API_KEY environment variable and is not in
 * source control.
 */

/** Where submissions are delivered. */
const TO_EMAIL = 'alyankhi124@gmail.com';

/**
 * Sender address. Resend only accepts a domain you have verified; until a
 * custom domain is verified, `onboarding@resend.dev` works but can ONLY deliver
 * to the email address that owns the Resend account.
 */
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

const MAX_LENGTHS = { name: 100, email: 200, message: 5000 };

/** Minimal, deliberately permissive check — real validation is Resend's job. */
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Strips characters that could be used for header injection in the subject. */
const sanitizeHeader = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Configuration problem, not a caller problem — do not leak details.
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ error: 'Email is not configured on the server.' });
  }

  const body = (typeof req.body === 'string' ? safeParse(req.body) : req.body) ?? {};
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const message = String(body.message ?? '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are all required.' });
  }
  if (
    name.length > MAX_LENGTHS.name ||
    email.length > MAX_LENGTHS.email ||
    message.length > MAX_LENGTHS.message
  ) {
    return res.status(400).json({ error: 'One of the fields is too long.' });
  }
  if (!looksLikeEmail(email)) {
    return res.status(400).json({ error: 'That email address does not look valid.' });
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [TO_EMAIL],
      replyTo: email,
      subject: `Portfolio enquiry from ${sanitizeHeader(name)}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `
        <p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
        <hr />
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      `
    });

    if (error) {
      console.error('Resend error:', error);
      return res.status(502).json({ error: error.message || 'Could not send the message. Please try again.' });
    }

    return res.status(200).json({ ok: true, data });
  } catch (err: any) {
    console.error('Contact handler failed:', err);
    return res.status(500).json({ error: err?.message || 'Something went wrong. Please try again.' });
  }
}

function safeParse(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}
