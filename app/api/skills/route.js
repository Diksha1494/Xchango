import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "../../../lib/supabaseServer";
import { getSupabaseUserFromCookieRequest } from "../../../lib/supabaseAuthCompat";

export const dynamic = "force-dynamic";

async function getFallbackUserId(admin) {
  const { data } = await admin.from('profiles').select('id').limit(1).maybeSingle();
  return data?.id || null;
}

export async function GET() {
  try {
    const admin = getSupabaseAdminClient();
    const { data, error } = await admin
      .from("skills")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("GET skills error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const creatorIds = [...new Set((data || []).map(s => s.posted_by).filter(Boolean))];
    let profilesMap = {};
    if (creatorIds.length > 0) {
      const { data: profiles } = await admin.from('profiles').select('*').in('id', creatorIds);
      (profiles || []).forEach(p => { profilesMap[p.id] = p; });
    }

    const enriched = (data || []).map(skill => ({
      ...skill,
      posted_by_profile: profilesMap[skill.posted_by] || { id: skill.posted_by, name: 'User' }
    }));

    return NextResponse.json({ success: true, skills: enriched });
  } catch (err) {
    console.error("Server error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { user } = await getSupabaseUserFromCookieRequest(req);
    const admin = getSupabaseAdminClient();
    
    let userId = user?.id;
    if (!userId) {
      userId = await getFallbackUserId(admin);
    }
    
    if (!userId) {
      return NextResponse.json({ error: "No user found in system to attach to skill." }, { status: 400 });
    }

    const body = await req.json();
    console.log('[API/skills] Incoming request body:', body);

    const { title, category, description, level, mode, availability, xpointsRequired } = body;

    // VALIDATION
    if (!title || !category || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data, error } = await admin.from("skills").insert([
      {
        posted_by: userId,
        title,
        category,
        description,
        level: level || 'Beginner',
        mode: mode || 'Online',
        availability: availability || 'Flexible',
        token_cost: Number(xpointsRequired) || 10,
      },
    ]).select().single();

    if (error) {
      console.error("Insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Skill posted successfully", data }, { status: 201 });
  } catch (err) {
    console.error("POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}