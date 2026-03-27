import { randomUUID } from 'crypto';
import Subscription from '../../models/Subscription';
import Reel from '../../models/Reel';
import { isPremiumActive } from '../subscription';
import { getSupabaseAdminClient } from '../supabaseServer';
import { REEL_GENERATOR } from './constants';
import { buildReelPrompt } from './prompt';
import { generateCaptionsFromScript } from './captions';
import { generateScriptWithOpenAI, generateSpeechWithOpenAI } from './openai';

function enforceWordLimit(script, maxWords) {
  const words = String(script || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) {
    return String(script || '').trim();
  }
  return `${words.slice(0, maxWords).join(' ')}.`;
}

function getTodayBounds() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

async function countTodaysReelsForUser(userId) {
  const { start, end } = getTodayBounds();
  const supabase = getSupabaseAdminClient();
  const { count, error } = await supabase
    .from('reels')
    .select('id', { count: 'exact', head: true })
    .eq('userId', userId)
    .gte('createdAt', start.toISOString())
    .lte('createdAt', end.toISOString());

  if (error) {
    throw error;
  }

  return Number(count || 0);
}

async function uploadAudioForReel({ userId, audioBuffer }) {
  const supabase = getSupabaseAdminClient();
  const filePath = `${userId}/${Date.now()}-${randomUUID()}.mp3`;

  const { error: uploadError } = await supabase
    .storage
    .from(REEL_GENERATOR.storageBucket)
    .upload(filePath, audioBuffer, {
      contentType: 'audio/mpeg',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(REEL_GENERATOR.storageBucket).getPublicUrl(filePath);

  return {
    audioPath: filePath,
    audioUrl: data?.publicUrl || '',
  };
}

export async function generateReelForUser({ user, topic, duration, style }) {
  const subscription = await Subscription.findOne({ userId: user._id });
  const premiumActive = isPremiumActive(subscription);

  if (!premiumActive) {
    const todayCount = await countTodaysReelsForUser(user._id);
    if (todayCount >= REEL_GENERATOR.freeDailyLimit) {
      throw new Error('Daily limit reached for free plan. Upgrade to Premium for unlimited reels.');
    }
  }

  const prompt = buildReelPrompt({ topic, duration, style });
  const rawScript = await generateScriptWithOpenAI(prompt);
  const script = enforceWordLimit(rawScript, REEL_GENERATOR.maxScriptWords);
  const captions = generateCaptionsFromScript(script, duration);
  const audioBuffer = await generateSpeechWithOpenAI(script);
  const { audioPath, audioUrl } = await uploadAudioForReel({ userId: user._id, audioBuffer });

  const reel = await Reel.create({
    userId: user._id,
    topic,
    style,
    durationSeconds: duration,
    script,
    captions,
    audioPath,
    audioUrl,
    status: 'ready',
    renderStatus: 'not_started',
    metadata: {
      pipeline: 'script_tts',
      allowsVideoRender: true,
    },
  });

  return {
    reelId: reel?._id || reel?.id || null,
    script,
    captions,
    audio_url: audioUrl,
    plan: premiumActive ? 'premium' : 'free',
  };
}
