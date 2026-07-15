'use server';

import { z } from 'zod';
import { sql } from '@/lib/sql';

const ContactSchema = z.object({
  name: z.string().trim().min(2, 'name').max(120),
  email: z.string().trim().email('email').max(200),
  subject: z.string().trim().min(2, 'subject').max(200),
  message: z.string().trim().min(5, 'message').max(4000),
  lang: z.string().trim().max(8).optional().default('en'),
});

export type ContactResult =
  | { ok: true }
  | { ok: false; error: 'validation' | 'server' };

export async function submitContact(input: unknown): Promise<ContactResult> {
  const parsed = ContactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'validation' };
  }

  const { name, email, subject, message, lang } = parsed.data;

  try {
    await sql`
      INSERT INTO contact_messages (name, email, subject, message, lang)
      VALUES (${name}, ${email}, ${subject}, ${message}, ${lang})
    `;
    return { ok: true };
  } catch (error) {
    console.log('[v0] submitContact error:', (error as Error).message);
    return { ok: false, error: 'server' };
  }
}
