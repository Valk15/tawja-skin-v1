import { NextResponse } from "next/server";

// --- CONFIGURATION ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const SHEET_WEBHOOK_URL = process.env.SHEET_WEBHOOK_URL;

// --- 1. DATA SAVER ---
async function saveToGoogleSheet(data: any) {
  if (SHEET_WEBHOOK_URL) {
    try {
      fetch(SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        mode: "no-cors"
      }).catch(err => console.error(err));
    } catch (e) { console.error("Sheet Error"); }
  }
}

// --- 2. SURGICAL JSON EXTRACTOR ---
function extractJSON(text: string) {
  try {
    let clean = text.replace(/```json/g, "").replace(/```/g, "");
    const firstOpen = clean.indexOf("{");
    const lastClose = clean.lastIndexOf("}");
    if (firstOpen !== -1 && lastClose !== -1) {
      clean = clean.substring(firstOpen, lastClose + 1);
    }
    return JSON.parse(clean);
  } catch (e) {
    throw new Error("Invalid JSON format");
  }
}

// --- 3. THE "TEASER" PROMPT (No Brands, Just Categories) ---
const SYSTEM_PROMPT = `
ROLE: Tu es un expert dermo-cosmétique neutre.
OBJECTIF: Analyser la peau et donner une "Ordonnance Type" SANS citer de marques.
BUT BUSINESS: Le client DOIT cliquer sur WhatsApp pour avoir les marques exactes et les prix.

RÈGLES STRICTES:
1. INTERDIT: Ne cite JAMAIS de marques (Pas de SVR, Pas de La Roche-Posay, etc.).
2. UTILISE DES TERMES GÉNÉRIQUES: Dis "Gel Nettoyant Purifiant", "Sérum à la Vitamine C", "Crème Hydratante Légère".
3. EXPLIQUE LE "POURQUOI": Dis pourquoi ce *type* de produit est nécessaire (ex: "Pour réguler le sébum").

FORMAT JSON OBLIGATOIRE:
{
  "diagnosis": "Analyse brève du problème (ex: Barrière cutanée fragilisée).",
  "routine_steps": [
    { "time": "MATIN", "step": "Nettoyant", "product": "TYPE DE PRODUIT (ex: Gel Moussant Doux)", "advice": "Pourquoi ce type de produit ?" },
    { "time": "MATIN", "step": "Protection", "product": "TYPE DE PRODUIT (ex: Écran Solaire Invisible)", "advice": "Indispensable pour éviter les taches." },
    { "time": "SOIR", "step": "Traitement", "product": "TYPE DE PRODUIT (ex: Soin Kératolytique)", "advice": "Pour désincruster les pores la nuit." }
  ],
  "local_advice": "Conseil climat Agadir (ex: L'humidité augmente le sébum).",
  "summary": "J'ai sélectionné les meilleures marques (SVR/LRP) pour cette routine. Cliquez sur WhatsApp pour voir les produits et les prix."
}
`;

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
    saveToGoogleSheet(body); 

    if (!GROQ_API_KEY) {
      return NextResponse.json({ diagnosis: "Erreur Clé", routine_steps: [], summary: "Contactez WhatsApp" });
    }

    console.log("👉 Asking Groq (Teaser Mode)...");

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant", 
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Client: ${body.name}, Peau: ${body.skinType}, Problème: "${body.problem}"` }
        ],
        temperature: 0.6 // Balanced creativity
      })
    });

    if (response.ok) {
      const data = await response.json();
      let rawText = data.choices?.[0]?.message?.content;
      if (rawText) {
          const cleanData = extractJSON(rawText);
          console.log("✅ Teaser Routine Generated!");
          return NextResponse.json(cleanData, { status: 200 });
      }
    }

    throw new Error("Groq No Response");

  } catch (error: any) {
    console.error("❌ ERROR:", error);
    return NextResponse.json({
      diagnosis: "Votre routine personnalisée est prête.",
      routine_steps: [],
      local_advice: "Passez sur WhatsApp.",
      summary: "Cliquez pour voir les marques et prix."
    }, { status: 200 });
  }
}