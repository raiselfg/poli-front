import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';

const allowedTags = new Set(['catalog', 'contacts']);
const payloadSchema = z.object({
  tags: z.array(z.string()).min(1),
});

function hasValidSecret(provided: string | null, expected: string): boolean {
  if (provided === null) return false;
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  if (expected === undefined || expected === '') {
    return Response.json(
      { error: 'Revalidation is not configured' },
      { status: 503 }
    );
  }

  if (!hasValidSecret(request.headers.get('x-revalidate-secret'), expected)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid tags payload' }, { status: 400 });
  }

  const tags = Array.from(
    new Set(parsed.data.tags.filter((tag) => allowedTags.has(tag)))
  );
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: true, tags });
}
