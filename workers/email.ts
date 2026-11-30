import { randomId } from './crypto';
import type { D1DatabaseLike, EnvBindings } from './types';

export interface SendEmailInput {
  to: string;
  subject: string;
  bodyText: string;
}

/**
 * Sends a transactional email via Resend when RESEND_API_KEY is configured,
 * or records it cleanly in email_outbox for local development without external cost.
 * Never throws so failed email delivery cannot invalidate a paid order.
 */
export async function sendTransactionalEmail(
  db: D1DatabaseLike,
  env: EnvBindings,
  input: SendEmailInput,
): Promise<{ status: 'sent' | 'logged_local' | 'failed' }> {
  const now = new Date().toISOString();
  const id = randomId('mail');
  let status: 'sent' | 'logged_local' | 'failed' = 'logged_local';

  if (env.RESEND_API_KEY) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from:
            env.EMAIL_FROM ||
            'Subcultures Style Studio <hello@subculturesstylestudio.com>',
          to: [input.to],
          subject: input.subject,
          text: input.bodyText,
        }),
      });
      status = resp.ok ? 'sent' : 'failed';
    } catch {
      status = 'failed';
    }
  }

  try {
    await db
      .prepare(
        `INSERT INTO email_outbox (id, to_email, subject, body_text, provider_status, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, input.to, input.subject, input.bodyText, status, now)
      .run();
  } catch {
    // Logging failure must not crash request handling
  }

  return { status };
}
