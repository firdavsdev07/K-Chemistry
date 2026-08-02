import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { getIdolRefDataUri, getUserPhotoDataUri, idolSlug, CARD_WIDTH, CARD_HEIGHT, CARD_HALF_WIDTH } from "$lib/server/idol-refs";
import { hasReplicateKey, fetchWithRetry } from "$lib/server/replicate";
import { stylizePhoto, type ColorGrade } from "$lib/server/card-stylize";
import { composeMockupCard, composePremiumCard } from "$lib/server/card-composer";
import { getSupabaseAdmin } from "$lib/server/supabase";
import { checkIsPremium } from "$lib/server/premium";

export const config = { maxDuration: 90 };

const DUO_STYLES: Record<string, { prompt: string; grade: ColorGrade }> = {
  fantasy: {
    prompt:
      "Disney/Pixar-style animated movie illustration, soft painterly 3D-cartoon rendering, whimsical storybook fairy-tale scene; " +
      "wearing an elegant flowing fantasy tunic and cloak with leaf and vine embroidery and delicate gold trim; " +
      "a flower crown with tiny glowing blossoms woven into the hair, soft luminous skin; " +
      "standing in an ancient glowing forest clearing with giant softly-lit mushrooms, drifting fireflies, and a crystal pond reflecting starlight",
    grade: { saturation: 1.15, brightness: 1.05 },
  },
  anime: {
    prompt:
      "2D Japanese anime screenshot style, bold clean linework, flat cel-shaded coloring, exaggerated large sparkling anime eyes, clear flawless skin; " +
      "wearing an anime-style idol stage outfit — a cropped jacket with a bold graphic emblem over a fitted top, layered chain accessories; " +
      "vivid pink-to-cyan gradient anime hair; " +
      "standing on a rooftop at golden sunset with a neon Tokyo skyline, cherry blossom petals drifting past, dynamic manga speed-line energy in the background",
    grade: { saturation: 1.35 },
  },
  cyberpunk: {
    prompt:
      "bright playful futuristic cartoon style, glossy candy-colored cel-shading; " +
      "wearing a cute pastel-tech jacket with soft glowing trim and fun holographic sticker patches; " +
      "bubblegum-pink and sky-blue glowing hair streaks, a cute round holographic visor pushed up on the head; " +
      "standing in a colorful futuristic city plaza at golden dusk with soft glowing pastel neon signs and floating light orbs",
    grade: {
      tint: { r: 180, g: 210, b: 255 },
      saturation: 1.25,
      brightness: 1.1,
    },
  },
  webtoon: {
    prompt:
      "Korean romantic webtoon manhwa illustration, beautiful soft webtoon anime style, detailed clean digital drawing, highly aesthetic K-beauty look; " +
      "wearing matching stylish modern Korean casual outfit; " +
      "sparkling beautiful eyes, smooth soft glowing skin, elegant hair flow; " +
      "standing in a dreamy flower cafe at night, warm string lights, pink petals floating, romantic cherry blossom background",
    grade: { saturation: 1.1, brightness: 1.05 },
  },
  concept_photo: {
    prompt:
      "dreamy Y2K aesthetic K-pop concept photo, highly aesthetic polaroid film portrait look, warm soft vintage lighting, light grain, high fashion editorial; " +
      "wearing stylish colorful retro-chic Y2K clothing; " +
      "glitter highlighter makeup, soft sparkles, glossy skin; " +
      "standing in a dreamy room filled with pastel lavender clouds, retro arcade machines, and sparkling starry disco-ball lights",
    grade: { saturation: 1.2, brightness: 1.05 },
  },
  chibi: {
    prompt:
      "cute 3D chibi toy figurine style, Popmart-style collectible miniature vinyl doll rendering, soft glossy plastic texture, oversized cute head and big round eyes; " +
      "wearing matching adorable tiny pastel hoodies; " +
      "soft pastel hair colors, cute chubby cheeks; " +
      "standing in a tiny stylized miniature scene box with pastel bubbles, cute toy stars, and tiny glowing heart balloons",
    grade: { saturation: 1.25, brightness: 1.1 },
  },
  dark_gothic: {
    prompt:
      "dark gothic K-pop aesthetic, vampire concept portrait, dramatic lighting with soft candle-light glow, high fashion elegance; " +
      "wearing sophisticated black lace and velvet outfits with dark silver accents; " +
      "dark ruby-red lipstick, sharp styling, pale flawless skin; " +
      "standing in an elegant gothic stone hall with candelabras, dark red roses, and stained glass windows reflecting moonlight",
    grade: { tint: { r: 200, g: 180, b: 220 }, saturation: 0.85, brightness: 0.95 },
  },
  crayon_sketch: {
    prompt:
      "cozy colored-pencil sketch illustration, soft crayon drawing on textured canvas paper, warm hand-drawn linework, artistic and organic style; " +
      "wearing cozy oversized pastel sweaters; " +
      "soft pencil highlights, warm friendly expressions; " +
      "standing in a cozy library background with warm wooden shelves, books, and soft sunlight streaming through a window",
    grade: { saturation: 1.0, brightness: 1.02 },
  },
  watercolor: {
    prompt:
      "dreamy watercolor painting, soft pigment bleeding, artistic watercolor splatters on wet paper texture, pastel wash illustration; " +
      "wearing elegant light-colored linen outfits; " +
      "flawless skin, soft floral highlights, graceful expressions; " +
      "standing in a dreamy garden with blooming pink and purple flowers, soft glowing aura, and light watercolor textures",
    grade: { saturation: 1.1, brightness: 1.05 },
  },
  claymation: {
    prompt:
      "claymation 3D clay style, cute sculpted clay dolls rendering, soft matte clay plasticine texture, handcrafted look; " +
      "wearing thick clay-molded winter jackets with soft buttons; " +
      "round clay cheeks, cute styled clay hair; " +
      "standing in a miniature clay-molded street scene with clay trees, clay clouds, and tiny glowing toy streetlights",
    grade: { saturation: 1.2, brightness: 1.05 },
  },
};

const POSE_FAN =
  "head tilted slightly back, laughing heartily with genuine bright joy, warm open candid expression";
const POSE_IDOL =
  'calm confident close-lipped smile, chin slightly tilted down, cool composed expression, effortlessly confident "main character" energy';

async function getCustomTargetDataUri(userId: string): Promise<string | null> {
  const db = getSupabaseAdmin();
  const { data, error: err } = await db.storage
    .from("user-photos")
    .download(`${userId}/custom_target.jpg`);
  if (err || !data) return null;
  const buf = Buffer.from(await data.arrayBuffer());
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

// Card layout composition and SVG border elements have been extracted to $lib/server/card-composer.ts

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.session) throw error(401, "Sign in required");
  const userId = locals.session.user.id;

  let body: {
    stageName?: string;
    idolName?: string;
    idolGroup?: string;
    artStyle?: string;
    useCustomTarget?: boolean;
    customPrompt?: string;
    score?: number | null;
  };
  try {
    body = await request.json();
  } catch {
    throw error(400, "Invalid JSON");
  }
  const { stageName, idolName, idolGroup, artStyle, useCustomTarget, customPrompt, score } = body;
  
  const db = getSupabaseAdmin();
  const { data: profile } = await db
    .from("profiles")
    .select("is_premium, premium_until, photo_url, ai_credits, plan_tier")
    .eq("id", userId)
    .single();

  if (!profile?.photo_url) throw error(400, "Upload your photo first");
  const isPremium = checkIsPremium(profile);
  const isGalaxyVIP = profile.plan_tier === "galaxy";
  
  const finalUseCustomTarget = useCustomTarget && isGalaxyVIP;
  
  if (!stageName && !finalUseCustomTarget) {
    throw error(400, "Missing stageName or custom target configuration");
  }

  // Check if AI generation is globally enabled by admin
  let aiEnabledGlobal = true;
  try {
    const { data: configRow } = await db
      .from("app_config")
      .select("value")
      .eq("key", "ai_generation_enabled")
      .single();
    if (configRow) {
      aiEnabledGlobal = configRow.value === true;
    }
  } catch (cfgErr) {
    console.warn("[generate-ai-card] failed to load global AI config, defaulting to enabled:", cfgErr);
  }

  const fullIdolName = finalUseCustomTarget ? "Custom Partner" : (idolName ?? `${idolGroup ?? ""} ${stageName}`);
  const cardFileName = `${idolSlug(fullIdolName)}_${artStyle ?? "fantasy"}.webp`;
  const cardPath = `ai-cards/${userId}/${cardFileName}`;

  const hasCredits = (profile.ai_credits ?? 0) >= 10;

  // Check if this card was already generated with the current profile photo to save API costs
  try {
    const [cardFilesRes, userPhotoRes] = await Promise.all([
      db.storage.from("user-photos").list(`ai-cards/${userId}`),
      db.storage.from("user-photos").list(userId),
    ]);

    const existingCard = cardFilesRes.data?.find((f) => f.name === cardFileName);
    const userPhoto = userPhotoRes.data?.find((f) => f.name === "photo.webp");

    if (existingCard && userPhoto) {
      const cardTime = new Date(existingCard.created_at || existingCard.updated_at || 0).getTime();
      const photoTime = new Date(userPhoto.created_at || userPhoto.updated_at || 0).getTime();

      if (cardTime > photoTime) {
        console.log(`[generate-ai-card] returning cached card for ${fullIdolName} in ${artStyle} style`);
        const { data: cachedBlob } = await db.storage
          .from("user-photos")
          .download(cardPath);

        if (cachedBlob) {
          const cachedBuf = Buffer.from(await cachedBlob.arrayBuffer());
          return json({
            success: true,
            url: `data:image/webp;base64,${cachedBuf.toString("base64")}`,
            mode: "cache",
          });
        }
      }
    }
  } catch (cacheErr) {
    console.warn("[generate-ai-card] caching check failed, proceeding to generate:", cacheErr);
  }

  // Load User Photo & Target Photo (pre-defined idol or custom target)
  const userPhoto = await getUserPhotoDataUri(profile.photo_url);
  if (!userPhoto) throw error(400, "Upload your photo first");

  let idolRef: string | null = null;
  if (finalUseCustomTarget) {
    idolRef = await getCustomTargetDataUri(userId);
  } else {
    let gender: string | undefined = undefined;
    try {
      const { data: idolRow } = await db
        .from("idols")
        .select("gender")
        .eq("name", idolName ?? "")
        .single();
      if (idolRow) {
        gender = idolRow.gender;
      }
    } catch (dbErr) {
      console.warn("[generate-ai-card] failed to load idol gender from database:", dbErr);
    }
    idolRef = await getIdolRefDataUri(fullIdolName, gender);
  }
  if (!idolRef) throw error(404, "Target reference portrait not found");

  const styleDef = DUO_STYLES[artStyle ?? ""] ?? DUO_STYLES.fantasy;
  // Use pre-defined card layout dimensions from idol-refs
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const half = CARD_HALF_WIDTH;

  const finalScore = score !== undefined && score !== null ? Number(score) : null;

  // --- FREE TRIAL / NO CREDITS MOCKUP GENERATION ---
  if (!hasCredits || !aiEnabledGlobal) {
    try {
      console.log(`[generate-ai-card] generating mockup preview for user ${userId} with ${fullIdolName}`);
      const userPhotoBuffer = Buffer.from(userPhoto.split(",")[1], "base64");
      const idolPhotoBuffer = Buffer.from(idolRef.split(",")[1], "base64");

      const final = await composeMockupCard(userPhotoBuffer, idolPhotoBuffer, finalScore, styleDef.grade);

      return json({
        success: true,
        url: `data:image/webp;base64,${final.toString("base64")}`,
        mode: "mockup",
      });
    } catch (mockErr) {
      console.error("[generate-ai-card] mockup composition failed:", mockErr);
      throw error(500, "Failed to generate mockup preview");
    }
  }

  // --- PREMIUM INSTANTID AI GENERATION (REPLICATE) ---
  if (!hasReplicateKey()) {
    return json(
      { success: false, error: "Generation unavailable" },
      { status: 502 },
    );
  }

  try {
    const promptTemplate = (customPrompt && isGalaxyVIP) ? customPrompt : styleDef.prompt;

    const [leftStylized, rightStylized] = await Promise.all([
      stylizePhoto(userPhoto, `${promptTemplate}, ${POSE_FAN}`),
      stylizePhoto(idolRef, `${promptTemplate}, ${POSE_IDOL}`),
    ]);
    if (!leftStylized || !rightStylized) throw new Error("stylize failed");

    const [leftBuf, rightBuf] = await Promise.all([
      fetchWithRetry(leftStylized).then((r) => r.arrayBuffer()),
      fetchWithRetry(rightStylized).then((r) => r.arrayBuffer()),
    ]);

    const final = await composePremiumCard(
      Buffer.from(leftBuf),
      Buffer.from(rightBuf),
      finalScore,
      styleDef.grade
    );

    // Deduct 10 AI credits
    await db
      .from("profiles")
      .update({ ai_credits: Math.max(0, profile.ai_credits - 10) })
      .eq("id", userId);

    // Save generated card to Supabase storage with deterministic name
    await db.storage
      .from("user-photos")
      .upload(cardPath, final, { contentType: "image/webp", upsert: true });

    return json({
      success: true,
      url: `data:image/webp;base64,${final.toString("base64")}`,
      mode: "replicate",
    });
  } catch (e) {
    console.error("[generate-ai-card] duo pipeline failed:", e);
    return json(
      { success: false, error: "Generation failed" },
      { status: 502 },
    );
  }
};
