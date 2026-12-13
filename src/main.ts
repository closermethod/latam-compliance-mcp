/**
 * LATAM Compliance MCP Server v1.0
 * MCP server for AI agents selling into Latin America.
 * 7 tools, 6 countries (Mexico, Brazil, Colombia, Argentina, Chile, Peru).
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const COUNTRY_BRIEFS: Record<string, any> = {
  mexico: {
    market: "Mexico", flag: "🇲🇽",
    buyer_psychology: "Relationship-driven, hierarchical, formality-respecting. Trust before transaction. Family-business culture in many sectors. Strong NAFTA/USMCA influence with US business styles in border regions.",
    communication_style: "Warm but respectful. Use of usted (formal you) until invited otherwise. Indirect 'no' — 'voy a revisarlo' often means no.",
    what_works: ["Spanish-language materials (always)","Building trust over multiple meetings","Local references (Mexican companies, not just US)","Patience with timeline","WhatsApp Business is HUGE for follow-ups","In-person meals matter — comidas (long lunches) build deals","Respecting religious holidays + Día de los Muertos"],
    what_kills_deals: ["English-only outreach","Calling Mexicans 'Latinos' (they're Mexicanos)","Pushing US-style sales urgency","Skipping the relationship phase","Confusing northern (US-influenced) vs central/southern Mexico"],
    sales_cycle: "3-9 months SMB, 6-15 months enterprise. December slow (posadas), Holy Week (Semana Santa) dead.",
    compliance_note: "LFPDPPP (Ley Federal de Protección de Datos Personales en Posesión de los Particulares). INAI regulator. ARCO rights (Acceso, Rectificación, Cancelación, Oposición).",
    optimal_outreach_times: "Tue-Fri, 10am-2pm or 4pm-7pm CST/CDT. Comida 2-4pm sacred.",
    seasonal_warnings: "Semana Santa (March/April), Día de Muertos (Nov 1-2), Posadas + Christmas (Dec 16-Jan 6) all dead."
  },
  brazil: {
    market: "Brazil", flag: "🇧🇷",
    buyer_psychology: "Relationship-warm, expressive, family-oriented. Brazilians value 'jeitinho' (creative problem-solving). Hierarchical but informal in person. Long meetings, lots of side conversations.",
    communication_style: "PORTUGUESE not Spanish — common mistake by foreigners. Warm and personal. Use of 'você' standard. WhatsApp central to business communication.",
    what_works: ["Portuguese-language materials (NEVER use Spanish for Brazil)","Building strong personal rapport","WhatsApp Business is essential","Showing Brazilian customer references","Patience with extensive negotiation","In-person meetings preferred","Coffee meetings (cafezinho culture)"],
    what_kills_deals: ["Spanish materials sent to Brazil","Calling Brazilians Latin Americans without acknowledging cultural distinction","Strict deadline pressure","Skipping relationship building","Ignoring soccer/Carnaval cultural moments","Not understanding the impostos (taxes) complexity"],
    sales_cycle: "3-9 months SMB, 6-18 months enterprise. Carnaval week (Feb/Mar) dead.",
    compliance_note: "LGPD (Lei Geral de Proteção de Dados Pessoais). ANPD regulator. Strong fines (up to 2% revenue, capped R$50M per infraction).",
    optimal_outreach_times: "Tue-Fri, 10am-12pm or 2pm-6pm BRT. Lunch 12-2pm.",
    seasonal_warnings: "Carnaval (Feb/March, dates vary), Holy Week, World Cup years, June festivals (festas juninas), Christmas-New Year."
  },
  colombia: {
    market: "Colombia", flag: "🇨🇴",
    buyer_psychology: "Warm, relationship-first, formal-respectful. Bogotá business culture more formal than Medellín or coastal cities. 'Costeños' (coastal) vs 'paisas' (Medellín) vs 'rolos' (Bogotá) cultural distinctions.",
    communication_style: "Spanish, formal initially. Use of 'usted'. Polite, courteous. Direct 'no' rare — read the indirect signals.",
    what_works: ["Spanish-language outreach","Bogotá-formal vs Medellín-casual awareness","Building trust over 3-4 meetings","WhatsApp follow-ups","Coffee meeting culture","Local references (Colombian companies)"],
    what_kills_deals: ["English-only","Stereotyping (the 'narco' history is offensive)","Rushing","Confusing regional cultures","Ignoring family business dynamics"],
    sales_cycle: "3-7 months SMB, 6-12 months enterprise.",
    compliance_note: "Ley 1581 / Ley 1266 — Habeas Data. SIC regulator. Treatment of personal data with explicit consent.",
    optimal_outreach_times: "Tue-Fri, 9am-12pm or 2pm-5pm COT.",
    seasonal_warnings: "Holy Week, Día de los Muertos, Christmas + New Year, December puente (long weekends)."
  },
  argentina: {
    market: "Argentina", flag: "🇦🇷",
    buyer_psychology: "Cosmopolitan, intellectual, relationship-rich. Italian-Spanish heritage = expressive communication. Strong distrust of inflation/economic instability.",
    communication_style: "Spanish (Argentinian variant — 'vos' instead of 'tú'). Direct, sometimes blunt. Long conversations. Mate culture.",
    what_works: ["Argentine-Spanish (vos) materials","Buenos Aires-centric awareness","Patience with bureaucracy and political situations","Mate-sharing as relationship tool","Accepting that pricing in dollars is preferred (peso instability)","Accepting flexibility on payment terms"],
    what_kills_deals: ["European/Spain Spanish to Argentina","Ignoring economic context","Pushing strict timelines","Not adjusting for currency volatility","Treating Argentina like Mexico"],
    sales_cycle: "3-8 months SMB, 6-12 months enterprise. Inflation creates pricing dynamics.",
    compliance_note: "Ley 25.326 — Personal Data Protection Law. AAIP regulator. Argentina recognized as adequate by EU.",
    optimal_outreach_times: "Tue-Fri, 10am-1pm or 4pm-7pm ART. Long lunches 1-3pm.",
    seasonal_warnings: "Holy Week, summer vacation Jan-Feb (key contacts on holiday)."
  },
  chile: {
    market: "Chile", flag: "🇨🇱",
    buyer_psychology: "Pragmatic, formal, business-mature. Often called 'the Switzerland of Latin America' for stability. More direct than Mexico/Brazil but with Latin warmth.",
    communication_style: "Chilean Spanish (with unique slang). More direct in business than other LATAM. Punctuality respected.",
    what_works: ["Spanish, but Chilean variant is preferred (avoid Mexican/Spanish-Spanish slang)","Direct value propositions with numbers","Punctuality (rare in LATAM, expected in Chile)","Multi-Latin reference cases","Strong contracts and clarity"],
    what_kills_deals: ["Treating Chile like Mexico","Ignoring punctuality","Vague pricing","Not having Chile-specific case studies"],
    sales_cycle: "2-6 months SMB, 4-9 months enterprise. Among fastest in LATAM.",
    compliance_note: "Ley 19.628 — Personal Data Protection. New PDP Law in implementation 2024-2025.",
    optimal_outreach_times: "Tue-Fri, 9am-12pm or 2pm-5pm CLT.",
    seasonal_warnings: "Summer (Jan-Feb) vacation period, Holy Week, Fiestas Patrias (Sep 18-19)."
  },
  peru: {
    market: "Peru", flag: "🇵🇪",
    buyer_psychology: "Relationship-first, formal at start, family business culture. Lima coastal-business vs Andean culture. Strong respect for credentials.",
    communication_style: "Spanish, formal. Lima business culture polished. Title-respecting (Doctor, Ingeniero).",
    what_works: ["Spanish-language outreach","Lima business protocols","Long-term relationship building","Title and credential respect","Local references (Peruvian or strong LATAM)","Quality over speed"],
    what_kills_deals: ["English-only","Skipping titles/formality","Rushing decisions","Treating Peru like neighbors (each LATAM is distinct)"],
    sales_cycle: "3-8 months SMB, 6-12 months enterprise.",
    compliance_note: "Ley 29733 — Personal Data Protection. ANPDP regulator.",
    optimal_outreach_times: "Tue-Fri, 9am-12pm or 2pm-5pm PET.",
    seasonal_warnings: "Holy Week, Fiestas Patrias (Jul 28-29), Christmas-New Year."
  }
};

const OUTREACH_TEMPLATES: Record<string, Record<string, any>> = {
  mexico: {
    cold_email: { subject: "[Empresa] + [Resultado] — vale una llamada?", body: "Hola [Name],\n\nHe estado siguiendo a [Company] y me llamó la atención [observación específica].\n\nTrabajamos con empresas como la suya en [outcome]. Aquí hay un caso reciente: [resultado de cliente].\n\n¿Vale la pena una llamada de 15 minutos?\n\nSaludos cordiales,\n[Your name]", psychology: "Spanish opener + Mexican formal. Vale (worth) is a Mexican-friendly word." }
  },
  brazil: {
    cold_email: { subject: "Vale uma conversa rápida sobre [topic]?", body: "Olá [Name],\n\nEspero que esteja bem. Acompanhei [Company] e fiquei impressionado com [observação].\n\nTrabalhamos com empresas brasileiras em [resultado]. Recente: [client result].\n\nVale 15 minutos para conversar?\n\nUm abraço,\n[Your name]", psychology: "PORTUGUESE not Spanish. 'Um abraço' (a hug) close is warm and Brazilian." }
  },
  colombia: {
    cold_email: { subject: "[Empresa] — una pregunta rápida", body: "Buenos días [Name],\n\nLe escribo porque he estado siguiendo el crecimiento de [Company]. Trabajamos con empresas colombianas en [outcome].\n\nReferencias recientes: [Cliente X resultado].\n\n¿Estaría dispuesto/a a una llamada de 15 minutos?\n\nQue tenga buen día,\n[Your name]", psychology: "Buenos días opener. 'Que tenga buen día' is polite Colombian closing." }
  },
  argentina: {
    cold_email: { subject: "Hola [Name] — una consulta", body: "Hola [Name],\n\nVi lo que estás haciendo con [Company] y me interesó [observación]. Trabajamos con empresas argentinas en [outcome] — pricing flexible considerando el contexto local.\n\nReferencia: [cliente local].\n\n¿Te interesaría una llamada de 15 min?\n\nSaludos,\n[Your name]", psychology: "Argentine Spanish 'vos' implied. 'Pricing flexible' acknowledges peso instability." }
  },
  chile: {
    cold_email: { subject: "Consulta directa para [Company]", body: "Estimado/a [Name],\n\nLe escribo brevemente. Trabajamos con empresas chilenas en [outcome con números]. Cliente reciente: [resultado específico].\n\n¿Una llamada de 15 minutos esta semana?\n\nAtentamente,\n[Your name]", psychology: "Direct + numbers. Chileans appreciate efficiency." }
  },
  peru: {
    cold_email: { subject: "[Doctor/Ingeniero] [Last name] — propuesta breve", body: "Estimado/a [Doctor/Ingeniero] [Last name],\n\nReciba un cordial saludo. Trabajamos con empresas peruanas en [outcome] y consideramos que podría ser de valor para [Company].\n\nReferencias: [casos relevantes].\n\nQuedo atento/a a su disponibilidad.\n\nCordialmente,\n[Your name]", psychology: "Title-respecting (Doctor/Ingeniero common). Formal Peruvian Lima business style." }
  }
};

const ETIQUETTE_GUIDES: Record<string, any> = {
  mexico: { meeting_protocol: "Handshake firm. Use of usted (formal you) until invited otherwise. Family chat first.", gift_culture: "Modest gifts when visiting offices. Wine, sweets work. Avoid alcohol if Catholic family.", food_culture: "Comida (1-3pm) is sacred. Long lunches build deals.", communication: "Indirect 'no'. Read between lines." },
  brazil: { meeting_protocol: "Warm handshake or hug. First names quickly. Personal questions normal.", gift_culture: "Modest. Wine, foreign chocolates. Avoid green-yellow combo (national colors, looks weird).", food_culture: "Cafezinho (espresso) meetings. Lunch 12-2pm sacred.", communication: "Expressive, lots of overlap in conversation." },
  colombia: { meeting_protocol: "Handshake + light kiss on cheek for women in social. Formal in business.", gift_culture: "Coffee, flowers acceptable. Avoid white roses (funeral).", communication: "Polite, indirect. Catch implicit cues." },
  argentina: { meeting_protocol: "One kiss on cheek (even men in some contexts). Informal vos.", gift_culture: "Wine, mate accessories appreciated.", food_culture: "Long lunches + dinners. Asado (BBQ) social weight.", communication: "Direct + intellectual. Long debates expected." },
  chile: { meeting_protocol: "Firm handshake. More formal than other LATAM.", gift_culture: "Wine, books appreciated.", communication: "Direct, punctual, business-focused.", food_culture: "Once (afternoon tea) culture for relationship building." },
  peru: { meeting_protocol: "Handshake + title use. Formal initially.", gift_culture: "Modest gifts, no opulence.", communication: "Polite, formal. Status awareness." }
};

const FOLLOWUP_CADENCES: Record<string, any> = {
  mexico: { pacing: "Patient, 4-7 day gaps. WhatsApp acceptable after first meeting.", rules: ["Patience over months","Personal touch in every follow-up","Avoid 2-4pm comida","WhatsApp Business essential"] },
  brazil: { pacing: "5-7 day gaps. WhatsApp central to business.", rules: ["Always Portuguese","Use WhatsApp Business with personal touch","Patience over months","Reference Brazilian context"] },
  colombia: { pacing: "5-7 day gaps. WhatsApp acceptable.", rules: ["Polite persistence","Reference Colombian context","Avoid puentes (long weekends)"] },
  argentina: { pacing: "5-8 day gaps. Flexible on timing given context.", rules: ["Acknowledge economic context","Pricing flexibility","Long-form relationship over transactions"] },
  chile: { pacing: "Faster, 3-5 day gaps. Direct.", rules: ["Punctuality respected","Direct value props","Yes/no questions OK"] },
  peru: { pacing: "5-8 day gaps. Formal persistence.", rules: ["Respect titles","Formal tone","Patience for decisions"] }
};

const STAKEHOLDER_MAP: Record<string, any> = {
  early_startup: { decision_maker: "Founder / Director General", influencer: "Co-founder", latam_note: "Family-business dynamics frequent.", cycle: "1-4 months", deal_size: "$3K-30K" },
  growth_stage: { decision_maker: "CEO + Director", influencer: "Department head", latam_note: "Brazil: family-business approval cycles slow. Argentina: economic context affects timing.", cycle: "3-7 months", deal_size: "$10K-100K" },
  mid_market: { decision_maker: "C-suite + Procurement + Legal", influencer: "Multiple department heads", latam_note: "Mexico: comité de dirección. Brazil: familia owners.", cycle: "6-12 months", deal_size: "$50K-500K" },
  enterprise: { decision_maker: "Multi-stakeholder C-suite + family + board (in family conglomerates)", influencer: "Project lead + external consultants", latam_note: "Multi-country LATAM expansions need country-by-country approach. Brazil and Mexico often separate procurement processes from rest of LATAM.", cycle: "9-24 months", deal_size: "$200K-5M" }
};

const COMPLIANCE_CHECKS: Record<string, any> = {
  mexico: { framework: "LFPDPPP — Federal Law of Personal Data Protection in Possession of Private Parties", regulator: "INAI (Instituto Nacional de Transparencia, Acceso a la Información y Protección de Datos Personales)", risks: "Fines + reputational damage; ARCO rights enforcement", spam_law: "LFPDPPP requires consent + opt-out" },
  brazil: { framework: "LGPD (Lei Geral de Proteção de Dados Pessoais) — modeled on GDPR", regulator: "ANPD (Autoridade Nacional de Proteção de Dados)", risks: "Up to 2% of revenue, capped at R$50M per infraction. Active enforcement since 2021.", spam_law: "Marco Civil + LGPD opt-in requirements" },
  colombia: { framework: "Ley 1581 (general) + Ley 1266 (financial) — Habeas Data", regulator: "SIC (Superintendencia de Industria y Comercio)", risks: "Active fines, treatment of sensitive data scrutinized", spam_law: "Anti-spam regulations under Habeas Data" },
  argentina: { framework: "Ley 25.326 — Personal Data Protection Law", regulator: "AAIP (Agencia de Acceso a la Información Pública)", risks: "Fines + corrective measures; recognized as adequate by EU", spam_law: "Federal commerce regulations apply" },
  chile: { framework: "Ley 19.628 — Personal Data Protection (existing); new comprehensive PDP Law in implementation 2024-2025", regulator: "Council for Transparency (during transition); future PDP Authority", risks: "Fines escalating with new law", spam_law: "Consumer protection law applies" },
  peru: { framework: "Ley 29733 — Personal Data Protection", regulator: "ANPDP (Autoridad Nacional de Protección de Datos Personales)", risks: "Fines + corrective measures", spam_law: "ANPDP guidelines on direct marketing" }
};

const server = new Server({ name: "latam-compliance-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    { name: "get_country_brief", description: "LATAM country brief: buyer psychology, communication style (Spanish/Portuguese), what works/kills, sales cycle, compliance, optimal outreach times.", inputSchema: { type: "object", properties: { country: { type: "string", enum: Object.keys(COUNTRY_BRIEFS) } }, required: ["country"] } },
    { name: "get_outreach_template", description: "Country-specific outreach templates in Spanish (or Portuguese for Brazil). Calibrated to local norms.", inputSchema: { type: "object", properties: { country: { type: "string", enum: Object.keys(OUTREACH_TEMPLATES) }, channel: { type: "string", enum: ["cold_email"] } }, required: ["country", "channel"] } },
    { name: "get_followup_cadence", description: "Country-specific follow-up cadence. Mexico/Brazil: WhatsApp central. Argentina: economic context flex. Chile: faster pace.", inputSchema: { type: "object", properties: { country: { type: "string", enum: Object.keys(FOLLOWUP_CADENCES) } }, required: ["country"] } },
    { name: "get_etiquette_guide", description: "Business etiquette: meeting protocols, gift culture, food culture, communication norms per LATAM country.", inputSchema: { type: "object", properties: { country: { type: "string", enum: Object.keys(ETIQUETTE_GUIDES) } }, required: ["country"] } },
    { name: "get_stakeholder_map", description: "Multi-stakeholder navigation by company stage. LATAM-specific notes (family-business dynamics, multi-country procurement).", inputSchema: { type: "object", properties: { company_stage: { type: "string", enum: Object.keys(STAKEHOLDER_MAP) } }, required: ["company_stage"] } },
    { name: "get_compliance_check", description: "Country-specific compliance: LGPD (BR), LFPDPPP (MX), Habeas Data (CO), Ley 25.326 (AR), Ley 19.628 (CL), Ley 29733 (PE).", inputSchema: { type: "object", properties: { country: { type: "string", enum: Object.keys(COMPLIANCE_CHECKS) } }, required: ["country"] } },
    { name: "get_full_latam_pack", description: "Complete LATAM pack for fine-tuning or full agent context.", inputSchema: { type: "object", properties: {}, required: [] } }
  ]
}));


const RESPONSE_META = {
  server: "latam-compliance-mcp",
  version: "1.0.0",
  content_last_updated: "2026-07",
  author: "Elisabeth Hitz",
  homepage: "https://mcp.elisabethhitz.com",
  github: "https://github.com/closermethod/latam-compliance-mcp",
  caveat: "General guidance compiled from practitioner experience. Laws, costs, fees and timelines change and differ by case. Not legal, tax, immigration or employment advice. Check primary sources or local counsel before acting."
} as const;

// Every answer carries a _meta stamp (what the content is, when it was last updated, and its limits),
// so an agent or a person reading one answer on its own can judge how far to rely on it.
function withResponseMeta(handler: (request: any) => Promise<any>) {
  return async (request: any) => {
    const res = await handler(request);
    try {
      const item = res?.content?.[0];
      if (item && item.type === "text") {
        const obj = JSON.parse(item.text);
        if (obj && typeof obj === "object" && !Array.isArray(obj) && !obj._meta && !obj.meta) {
          item.text = JSON.stringify({ ...obj, _meta: RESPONSE_META }, null, 2);
        }
      }
    } catch { /* non-JSON answers pass through unchanged */ }
    return res;
  };
}

server.setRequestHandler(CallToolRequestSchema, withResponseMeta(async (request) => {
  const { name, arguments: args } = request.params;
  const country = args?.country as string;
  switch (name) {
    case "get_country_brief": { const d = COUNTRY_BRIEFS[country]; if (!d) throw new Error(`Unknown: ${country}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Country Brief", ...d }, null, 2) }] }; }
    case "get_outreach_template": { const channel = args?.channel as string; const d = OUTREACH_TEMPLATES[country]?.[channel]; if (!d) throw new Error(`No template for ${country}/${channel}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Outreach Template", country, channel, ...d }, null, 2) }] }; }
    case "get_followup_cadence": { const d = FOLLOWUP_CADENCES[country]; if (!d) throw new Error(`Unknown: ${country}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Follow-Up Cadence", country, ...d }, null, 2) }] }; }
    case "get_etiquette_guide": { const d = ETIQUETTE_GUIDES[country]; if (!d) throw new Error(`Unknown: ${country}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Business Etiquette", country, ...d }, null, 2) }] }; }
    case "get_stakeholder_map": { const stage = args?.company_stage as string; const d = STAKEHOLDER_MAP[stage]; if (!d) throw new Error(`Unknown stage: ${stage}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Stakeholder Map", company_stage: stage, ...d }, null, 2) }] }; }
    case "get_compliance_check": { const d = COMPLIANCE_CHECKS[country]; if (!d) throw new Error(`Unknown: ${country}`); return { content: [{ type: "text", text: JSON.stringify({ module: "LATAM Compliance Check", country, disclaimer: "General guidance, not legal advice.", ...d }, null, 2) }] }; }
    case "get_full_latam_pack": { return { content: [{ type: "text", text: JSON.stringify({ pack: "LATAM Compliance MCP v1.0", author: "Elisabeth Hitz", modules: { country_briefs: COUNTRY_BRIEFS, outreach_templates: OUTREACH_TEMPLATES, etiquette_guides: ETIQUETTE_GUIDES, followup_cadences: FOLLOWUP_CADENCES, stakeholder_map: STAKEHOLDER_MAP, compliance_checks: COMPLIANCE_CHECKS } }, null, 2) }] }; }
    default: throw new Error(`Unknown tool: ${name}`);
  }
}));

async function main() { const t = new StdioServerTransport(); await server.connect(t); console.error("LATAM Compliance MCP Server v1.0 running..."); }
main().catch(console.error);
