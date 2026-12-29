import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as askPost } from "@/app/api/ask/route";
import { GET as marineGet } from "@/app/api/marine/route";
import { GET as marketGet } from "@/app/api/market/route";
import { POST as governancePost } from "@/app/api/governance/route";
import { GET as ticketsGet, POST as ticketsPost } from "@/app/api/tickets/route";
import { POST as officerPost, PATCH as officerPatch } from "@/app/api/officer/route";
import { POST as ttsPost } from "@/app/api/voice/tts/route";
import { POST as sttPost } from "@/app/api/voice/stt/route";
import { GET as sosGet } from "@/app/api/sos/route";

function jsonReq(url: string, method: string, body?: unknown, headers?: Record<string, string>) {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "10.0.0.1",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Jala Sarathi API routes", () => {
  const originalOfficerPwd = process.env.OFFICER_PASSWORD;
  const originalDemoUser = process.env.OFFICER_DEMO_USER;
  const originalDemoPwd = process.env.OFFICER_DEMO_PASSWORD;

  beforeEach(() => {
    delete process.env.OFFICER_PASSWORD;
    delete process.env.OFFICER_DEMO_USER;
    delete process.env.OFFICER_DEMO_PASSWORD;
  });

  afterEach(() => {
    if (originalOfficerPwd !== undefined) {
      process.env.OFFICER_PASSWORD = originalOfficerPwd;
    } else {
      delete process.env.OFFICER_PASSWORD;
    }
    if (originalDemoUser !== undefined) {
      process.env.OFFICER_DEMO_USER = originalDemoUser;
    } else {
      delete process.env.OFFICER_DEMO_USER;
    }
    if (originalDemoPwd !== undefined) {
      process.env.OFFICER_DEMO_PASSWORD = originalDemoPwd;
    } else {
      delete process.env.OFFICER_DEMO_PASSWORD;
    }
  });

  it("returns health status with demoMode and voiceMode", async () => {
    const res = await healthGet(new Request("http://localhost:3000/api/health"));
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      ok: boolean;
      team: string;
      demoMode: boolean;
      voiceMode: string;
    };
    expect(data.ok).toBe(true);
    expect(data.team).toContain("AG-116");
    expect(typeof data.demoMode).toBe("boolean");
    expect(["sarvam", "gemini-fallback", "browser-fallback"]).toContain(
      data.voiceMode,
    );
  });

  it("routes ask across all 3 languages and 3 specialists", async () => {
    const cases = [
      { language: "te", query: "ఈరోజు విశాఖపట్నం నుండి సముద్రానికి వెళ్లవచ్చా?", expected: "marine" },
      { language: "teng", query: "Eeroju Vanjaram rate entha? 620 offer", expected: "market" },
      { language: "en", query: "Check Matsyakarula Sevalo 20000 fishing ban relief eligibility", expected: "governance" },
    ] as const;

    for (const c of cases) {
      const res = await askPost(
        jsonReq("http://localhost:3000/api/ask", "POST", {
          query: c.query,
          language: c.language,
          harbourId: "visakhapatnam",
        }),
      );
      expect(res.status).toBe(200);
      const data = (await res.json()) as { specialist: string; replyText: string };
      expect(data.specialist).toBe(c.expected);
      expect(data.replyText.length).toBeGreaterThan(10);
    }
  });

  it("rejects short/invalid ask queries", async () => {
    const res = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "a",
        language: "en",
        harbourId: "visakhapatnam",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("validates marine harbour and trip times", async () => {
    const badRes = await marineGet(
      new Request("http://localhost:3000/api/marine?harbour=unknown"),
    );
    expect(badRes.status).toBe(400);

    const okRes = await marineGet(
      new Request(
        "http://localhost:3000/api/marine?harbour=kakinada&departure=04:30&returnTime=11:30",
      ),
    );
    expect(okRes.status).toBe(200);
    const data = (await okRes.json()) as {
      harbourId: string;
      timeValidation: { valid: boolean };
      disclaimer: { en: string };
    };
    expect(data.harbourId).toBe("kakinada");
    expect(data.timeValidation.valid).toBe(true);
    expect(data.disclaimer.en.toLowerCase()).toContain("never");
  });

  it("returns simulated demo market data and validates buyer offer", async () => {
    const res = await marketGet(
      new Request("http://localhost:3000/api/market?harbour=visakhapatnam&fish=vanjaram&offer=620"),
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      isDemoData: boolean;
      evaluation?: { offeredPriceInr: number };
    };
    expect(data.isDemoData).toBe(true);
    expect(data.evaluation?.offeredPriceInr).toBe(620);

    const badRes = await marketGet(
      new Request("http://localhost:3000/api/market?harbour=visakhapatnam&offer=-5"),
    );
    expect(badRes.status).toBe(400);
  });

  it("returns governance checklist and non-eligibility disclaimer", async () => {
    const res = await governancePost(
      jsonReq("http://localhost:3000/api/governance", "POST", {
        hasRegisteredCraft: true,
        hasFisherIdCard: true,
        noConcurrentPension: true,
      }),
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { reliefAmountInr: number; summary: { en: string } };
    expect(data.reliefAmountInr).toBe(20000);
    expect(data.summary.en).toContain("Never officially eligible");
  });

  it("creates and tracks non-PII draft tickets and rejects PII", async () => {
    const piiRes = await ticketsPost(
      jsonReq("http://localhost:3000/api/tickets", "POST", {
        harbourId: "visakhapatnam",
        aadhaar: "1234",
      }),
    );
    expect(piiRes.status).toBe(400);

    const createRes = await ticketsPost(
      jsonReq("http://localhost:3000/api/tickets", "POST", {
        harbourId: "visakhapatnam",
        craftType: "motorized",
        checklist: {
          hasRegisteredCraft: true,
          hasFisherIdCard: true,
          noConcurrentPension: true,
        },
      }),
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { ticket: { id: string } };
    expect(created.ticket.id).toMatch(/^JS-AP-2026-[A-F0-9]{6}$/);

    const trackRes = await ticketsGet(
      new Request(`http://localhost:3000/api/tickets?id=${created.ticket.id}`),
    );
    expect(trackRes.status).toBe(200);
  });

  it("fails closed on officer login when OFFICER_PASSWORD is unset, and succeeds when set", async () => {
    const unsetRes = await officerPost(
      jsonReq("http://localhost:3000/api/officer", "POST", { password: "any" }),
    );
    expect(unsetRes.status).toBe(503);

    process.env.OFFICER_PASSWORD = "test-strong-password-99";
    const wrongRes = await officerPost(
      jsonReq("http://localhost:3000/api/officer", "POST", { password: "wrong" }),
    );
    expect(wrongRes.status).toBe(401);

    const okRes = await officerPost(
      jsonReq("http://localhost:3000/api/officer", "POST", {
        password: "test-strong-password-99",
      }),
    );
    expect(okRes.status).toBe(200);
    const setCookie = okRes.headers.get("set-cookie");
    expect(setCookie).toContain("js_officer_session=");

    const patchRes = await officerPatch(
      jsonReq(
        "http://localhost:3000/api/officer",
        "PATCH",
        { type: "advisory", harbourId: "visakhapatnam", level: "YELLOW" },
        { cookie: setCookie ?? "" },
      ),
    );
    expect(patchRes.status).toBe(200);
  });

  it("falls back cleanly on voice TTS and STT when Sarvam keys are unset", async () => {
    const ttsRes = await ttsPost(
      jsonReq("http://localhost:3000/api/voice/tts", "POST", {
        text: "Hello",
        language: "en",
      }),
    );
    expect(ttsRes.status).toBe(200);
    const ttsData = (await ttsRes.json()) as { fallback: boolean };
    expect(ttsData.fallback).toBe(true);

    const fd = new FormData();
    fd.append("audio", new Blob(["demo-bytes"], { type: "audio/webm" }), "voice.webm");
    fd.append("language", "te");
    const sttRes = await sttPost(
      new Request("http://localhost:3000/api/voice/stt", {
        method: "POST",
        body: fd,
      }),
    );
    expect(sttRes.status).toBe(200);
    const sttData = (await sttRes.json()) as { fallback: boolean };
    expect(sttData.fallback).toBe(true);
  });

  it("supports voice clarification and voice-driven draft ticket creation", async () => {
    const clarifyRes = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "Raise draft relief ticket by voice",
        language: "en",
        harbourId: "machilipatnam",
      }),
    );
    expect(clarifyRes.status).toBe(200);
    const clarifyData = (await clarifyRes.json()) as {
      clarificationNeeded?: boolean;
      nextPendingIntent?: string;
      createdTicket?: { id: string };
    };
    expect(clarifyData.clarificationNeeded).toBe(true);
    expect(clarifyData.nextPendingIntent).toBe("create_ticket");
    expect(clarifyData.createdTicket).toBeUndefined();

    const confirmRes = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "Motorized boat, I have Boat RC and Fisher ID card",
        language: "en",
        harbourId: "machilipatnam",
        pendingIntent: "create_ticket",
      }),
    );
    expect(confirmRes.status).toBe(200);
    const confirmData = (await confirmRes.json()) as {
      createdTicket?: { id: string; harbourId: string; craftType: string };
      replyText: string;
    };
    expect(confirmData.createdTicket?.id).toMatch(/^JS-AP-2026-[A-F0-9]{6}$/);
    expect(confirmData.createdTicket?.harbourId).toBe("machilipatnam");
    expect(confirmData.createdTicket?.craftType).toBe("motorized");
    expect(confirmData.replyText).toContain(confirmData.createdTicket?.id ?? "");
  });

  it("tracks an existing ticket via voice/ask query", async () => {
    const res = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "Track ticket JS-AP-2026-8491",
        language: "en",
        harbourId: "visakhapatnam",
      }),
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      trackedTicket?: { id: string; stage: string };
      replyText: string;
    };
    expect(data.trackedTicket?.id).toBe("JS-AP-2026-8491");
    expect(data.replyText).toContain("JS-AP-2026-8491");
  });

  it("returns SOS guidance on GET /api/sos and voice SOS command", async () => {
    const sosRes = await sosGet(new Request("http://localhost:3000/api/sos"));
    expect(sosRes.status).toBe(200);
    const sosData = (await sosRes.json()) as {
      helplines: Array<{ number: string }>;
      steps: { en: string[] };
    };
    expect(sosData.helplines.some((h) => h.number === "112")).toBe(true);
    expect(sosData.helplines.some((h) => h.number === "1554")).toBe(true);
    expect(sosData.steps.en.length).toBeGreaterThanOrEqual(5);

    const askSosRes = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "samudram lo irukkupoyanu SOS",
        language: "teng",
        harbourId: "visakhapatnam",
      }),
    );
    expect(askSosRes.status).toBe(200);
    const askSosData = (await askSosRes.json()) as {
      specialist: string;
      sosData?: { dataLabel: string };
    };
    expect(askSosData.specialist).toBe("sos");
    expect(askSosData.sosData?.dataLabel).toBe("STATIC OFFLINE GUIDANCE");
  });

  it("recalls previous question and answer from conversation history", async () => {
    const res = await askPost(
      jsonReq("http://localhost:3000/api/ask", "POST", {
        query: "Mundhu adiganu kadha daniki samadhanam cheppu",
        language: "teng",
        harbourId: "machilipatnam",
        history: [
          {
            role: "user",
            text: "Repu samudram ki vellacha?",
            harbourId: "machilipatnam",
          },
          {
            role: "agent",
            text: "Machilipatnam lo YELLOW caution undi.",
            specialist: "marine",
            harbourId: "machilipatnam",
          },
        ],
      }),
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { replyText: string; dataLabel: string };
    expect(data.dataLabel).toBe("CONVERSATION MEMORY");
    expect(data.replyText).toContain("Repu samudram ki vellacha?");
    expect(data.replyText).toContain("YELLOW caution");
  });
});
