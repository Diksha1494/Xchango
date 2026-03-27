import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '../../../../lib/supabaseServer';
import { getSupabaseUserFromCookieRequest } from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const OPENAI_API_URL = 'https://api.openai.com/v1/responses';
const OPENAI_MODEL = process.env.OPENAI_REEL_MODEL || 'gpt-4.1-mini';
const DEFAULT_VIDEO_URL = 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

async function getUserFromBearer(request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;

  const admin = getSupabaseAdminClient();
  const { data, error } = await admin.auth.getUser(token);
  if (error) return null;
  return data.user || null;
}

async function generateStudygramPlan(prompt, style) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      script: `Quick explainer on ${prompt}. Start with the core idea, show one concrete example, and end with a recap.`,
      captions: ['Hook the concept', 'Show the pattern', 'Walk through the example', 'Recap the takeaway'],
      scenes: ['Title card', 'Concept card', 'Example card', 'Summary card'],
    };
  }

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: 'system',
          content: 'Return compact JSON with keys: script, captions, scenes. captions and scenes must be arrays of short strings.',
        },
        {
          role: 'user',
          content: `Create a Studygram reel plan for this prompt: "${prompt}". Style: ${style}.`,
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'studygram_reel',
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              script: { type: 'string' },
              captions: { type: 'array', items: { type: 'string' } },
              scenes: { type: 'array', items: { type: 'string' } },
            },
            required: ['script', 'captions', 'scenes'],
          },
        },
      },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error?.message || 'Failed to generate reel content');
  }

  return JSON.parse(payload.output_text);
}

export async function POST(request) {
  try {
    const cookieUser = await getSupabaseUserFromCookieRequest(request).catch(() => ({ user: null }));
    const user = cookieUser?.user || await getUserFromBearer(request);
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const prompt = String(body.prompt || body.topic || '').trim();
    const style = String(body.style || 'fun').trim();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const generated = await generateStudygramPlan(prompt, style);
    const admin = getSupabaseAdminClient();
    const caption = generated.captions?.join(' • ') || prompt;

    const { data, error } = await admin
      .from('reels')
      .insert({
        user_id: user.id,
        title: prompt,
        caption,
        video_url: DEFAULT_VIDEO_URL,
      })
      .select('*, author:profiles!reels_user_id_fkey(id, name, username, avatar_url)')
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      reel: {
        ...data,
        prompt,
        style,
        script: generated.script,
        captions: generated.captions,
        scenes: generated.scenes,
        likes_count: 0,
        comments_count: 0,
        shares_count: 0,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
