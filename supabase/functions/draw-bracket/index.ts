// Supabase Edge Function: draw-bracket
// Zapisuje wylosowane pary do public.matches (status = 'pairing') i wysyła Embed na Discord Webhook.
// Wymagane zmienne środowiskowe w Supabase Edge Functions:
// - SUPABASE_URL (domyślnie ustawiane przez Supabase)
// - SUPABASE_SERVICE_ROLE_KEY (domyślnie ustawiane przez Supabase)
// - DISCORD_WEBHOOK_URL (ustaw w Supabase Dashboard -> Edge Functions -> Secrets)

interface DrawPairInput {
  team1_id: number;
  team2_id: number | null;
}

interface DrawRequestBody {
  round_label?: string;
  mode?: "random" | "seeded";
  replace_round?: boolean;
  send_discord?: boolean;
  pairs?: DrawPairInput[];
}

interface TeamRow {
  id: number;
  name: string;
  tag: string;
  logo_url: string | null;
  status: string;
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function teamLabel(t: TeamRow): string {
  return t.tag ? `[${t.tag}] ${t.name}` : t.name;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return json(405, { error: "Niedozwolona metoda." });
  }

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "").trim();
  const webhookUrl = (Deno.env.get("DISCORD_WEBHOOK_URL") ?? "").trim();

  if (!supabaseUrl || !serviceKey) {
    return json(500, { error: "Brak konfiguracji SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY." });
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const tokenMatch = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!tokenMatch) {
    return json(401, { error: "Brak tokenu autoryzacji." });
  }
  const userJwt = tokenMatch[1].trim();

  // 1. Weryfikacja zalogowanego użytkownika po stronie Supabase Auth
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${userJwt}`,
    },
  });
  if (!userRes.ok) {
    return json(401, { error: "Sesja wygasła lub token jest nieprawidłowy." });
  }
  const userJson = (await userRes.json()) as { email?: string };
  const email = String(userJson.email ?? "").trim().toLowerCase();
  if (!email) {
    return json(403, { error: "Konto nie posiada zweryfikowanego adresu e-mail." });
  }

  // 2. Sprawdzenie uprawnień w tabeli public.admins
  const serviceHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };
  const adminRes = await fetch(
    `${supabaseUrl}/rest/v1/admins?email=eq.${encodeURIComponent(email)}&select=email`,
    { headers: serviceHeaders },
  );
  if (!adminRes.ok) {
    return json(500, { error: "Nie udało się zweryfikować uprawnień administratora." });
  }
  const adminRows = (await adminRes.json()) as Array<{ email: string }>;
  if (!Array.isArray(adminRows) || adminRows.length === 0) {
    return json(403, { error: "Brak uprawnień administratora." });
  }

  // 3. Parsowanie i walidacja żądania
  let payload: DrawRequestBody;
  try {
    payload = (await req.json()) as DrawRequestBody;
  } catch {
    return json(400, { error: "Niepoprawny format JSON." });
  }

  const roundLabel = String(payload.round_label ?? "Ćwierćfinał").trim().slice(0, 60) || "Ćwierćfinał";
  const mode = payload.mode === "seeded" ? "seeded" : "random";
  const replaceRound = payload.replace_round !== false;
  const sendDiscord = payload.send_discord !== false;
  const pairs = Array.isArray(payload.pairs) ? payload.pairs : [];

  if (pairs.length === 0 || pairs.length > 32) {
    return json(400, { error: "Lista par musi zawierać od 1 do 32 meczów." });
  }

  // 4. Pobranie zatwierdzonych drużyn i walidacja ID
  const teamsRes = await fetch(
    `${supabaseUrl}/rest/v1/teams?status=eq.approved&select=id,name,tag,logo_url,status`,
    { headers: serviceHeaders },
  );
  if (!teamsRes.ok) {
    return json(500, { error: "Nie udało się pobrać listy zatwierdzonych drużyn." });
  }
  const teams = (await teamsRes.json()) as TeamRow[];
  const teamMap = new Map<number, TeamRow>();
  for (const t of teams) {
    teamMap.set(Number(t.id), t);
  }

  const seenTeamIds = new Set<number>();
  const cleanPairs: Array<{ t1: TeamRow; t2: TeamRow | null }> = [];
  for (const pair of pairs) {
    const id1 = Number(pair?.team1_id);
    const id2 = pair?.team2_id === null || pair?.team2_id === undefined ? null : Number(pair.team2_id);
    if (!Number.isInteger(id1) || !teamMap.has(id1)) {
      return json(400, { error: `Nieprawidłowe lub niezatwierdzone team1_id: ${pair?.team1_id}` });
    }
    if (seenTeamIds.has(id1)) {
      return json(400, { error: `Drużyna #${id1} powtarza się w losowaniu.` });
    }
    seenTeamIds.add(id1);

    let t2: TeamRow | null = null;
    if (id2 !== null) {
      if (!Number.isInteger(id2) || !teamMap.has(id2)) {
        return json(400, { error: `Nieprawidłowe lub niezatwierdzone team2_id: ${pair?.team2_id}` });
      }
      if (id2 === id1) {
        return json(400, { error: "Drużyna nie może grać sama ze sobą." });
      }
      if (seenTeamIds.has(id2)) {
        return json(400, { error: `Drużyna #${id2} powtarza się w losowaniu.` });
      }
      seenTeamIds.add(id2);
      t2 = teamMap.get(id2) ?? null;
    }
    cleanPairs.push({ t1: teamMap.get(id1)!, t2 });
  }

  // 5. Opcjonalne usunięcie starych par 'pairing' dla tej rundy (nie usuwa zatwierdzonych/zakończonych meczów)
  if (replaceRound) {
    const delRes = await fetch(
      `${supabaseUrl}/rest/v1/matches?round_label=eq.${encodeURIComponent(roundLabel)}&status=eq.pairing`,
      { method: "DELETE", headers: serviceHeaders },
    );
    if (!delRes.ok) {
      const msg = await delRes.text();
      return json(500, { error: `Nie udało się wyczyścić poprzednich par (${delRes.status}): ${msg.slice(0, 180)}` });
    }
  }

  // 6. Wstawienie nowych par do public.matches ze statusem 'pairing'
  // Zakres ID oparty o timestamp (ms * 100 + index), żeby nie kolidował z ID z SQLite bota.
  const baseId = Date.now() * 100;
  const nowIso = new Date().toISOString();
  const rowsToInsert = cleanPairs.map((p, idx) => ({
    id: baseId + idx + 1,
    team1_id: Number(p.t1.id),
    team2_id: p.t2 ? Number(p.t2.id) : null,
    round_label: roundLabel,
    scheduled_at: null,
    scheduled_label: p.t2 ? "Do ustalenia" : "Wolny los (BYE)",
    team1_confirmed: false,
    team2_confirmed: false,
    status: "pairing",
    note: p.t2 ? (mode === "seeded" ? "Koszyki ELO" : "Losowanie otwarte") : "BYE",
    created_at: nowIso,
    updated_at: nowIso,
  }));

  const insertRes = await fetch(`${supabaseUrl}/rest/v1/matches`, {
    method: "POST",
    headers: {
      ...serviceHeaders,
      Prefer: "return=representation",
    },
    body: JSON.stringify(rowsToInsert),
  });

  if (!insertRes.ok) {
    const errText = await insertRes.text();
    return json(500, { error: `Błąd zapisu do public.matches (${insertRes.status}): ${errText.slice(0, 220)}` });
  }
  const inserted = (await insertRes.json()) as Array<Record<string, unknown>>;

  // 7. Wysyłka pięknego Embeda na Discord Webhook (wyłącznie z serwera)
  let discordSent = false;
  let discordWarning: string | null = null;

  if (sendDiscord) {
    if (!webhookUrl) {
      discordWarning = "Zapisano w bazie, ale brak DISCORD_WEBHOOK_URL w sekretach Edge Function.";
    } else {
      const lines = cleanPairs.map((p, i) => {
        const left = `**${teamLabel(p.t1)}**`;
        if (!p.t2) {
          return `\`Mecz ${i + 1}\` · ${left} — 🎟️ **WOLNY LOS (BYE)**`;
        }
        const right = `**${teamLabel(p.t2)}**`;
        return `\`Mecz ${i + 1}\` · ${left}  🆚  ${right}`;
      });

      const embedPayload = {
        username: "PIG TOURNAMENT",
        embeds: [
          {
            title: `🎲 Wyniki losowania — ${roundLabel}`,
            description:
              lines.join("\n") +
              "\n\n📅 Terminy meczów ustalacie między sobą na `#umawianie-terminów` (lub komendą `/termin-meczu`).",
            color: 0xef8fb8,
            fields: [
              {
                name: "Tryb losowania",
                value: mode === "seeded" ? "Koszyki (wg śr. ELO)" : "Pełne losowanie",
                inline: true,
              },
              {
                name: "Liczba meczów",
                value: String(cleanPairs.length),
                inline: true,
              },
              {
                name: "Drabinka na żywo",
                value: "[pigtournament.podu.dev/drabinka](https://pigtournament.podu.dev/drabinka)",
                inline: true,
              },
            ],
            footer: {
              text: `PIG TOURNAMENT CS2 • Opublikował: ${email}`,
            },
            timestamp: nowIso,
          },
        ],
      };

      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(embedPayload),
      });
      if (whRes.ok) {
        discordSent = true;
      } else {
        const whErr = await whRes.text();
        discordWarning = `Zapisano mecze, ale Discord Webhook zwrócił błąd (${whRes.status}): ${whErr.slice(0, 140)}`;
      }
    }
  }

  return json(200, {
    ok: true,
    saved_count: inserted.length,
    matches: inserted,
    discord_sent: discordSent,
    warning: discordWarning,
  });
});
