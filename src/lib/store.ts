import crypto from "node:crypto";
import type {
  AdvisoryLevel,
  GovernanceChecklistInput,
  HarbourId,
  ReliefTicket,
  TicketStage,
} from "@/types/jala-sarathi";

const advisoryOverrides: Partial<Record<HarbourId, AdvisoryLevel>> = {};

const ticketsStore = new Map<string, ReliefTicket>([
  [
    "JS-AP-2026-8491",
    {
      id: "JS-AP-2026-8491",
      harbourId: "visakhapatnam",
      craftType: "motorized",
      stage: "FIELD_VISIT",
      preliminaryMatch: true,
      checklistSummary: {
        hasRegisteredCraft: true,
        hasFisherIdCard: true,
        noConcurrentPension: true,
      },
      createdAtIso: "2026-12-28T04:15:00.000Z",
      updatedAtIso: "2026-12-28T09:30:00.000Z",
      officerNote: "Sample demo ticket: scheduled for jetty physical verification.",
    },
  ],
  [
    "JS-AP-2026-7302",
    {
      id: "JS-AP-2026-7302",
      harbourId: "kakinada",
      craftType: "traditional",
      stage: "FDO_REVIEW",
      preliminaryMatch: true,
      checklistSummary: {
        hasRegisteredCraft: true,
        hasFisherIdCard: true,
        noConcurrentPension: true,
      },
      createdAtIso: "2026-12-27T05:10:00.000Z",
      updatedAtIso: "2026-12-28T11:45:00.000Z",
      officerNote: "Sample demo ticket: awaiting Mandal FDO review.",
    },
  ],
]);

export function getHarbourOverride(harbourId: HarbourId): AdvisoryLevel | undefined {
  return advisoryOverrides[harbourId];
}

export function getAllHarbourOverrides(): Partial<Record<HarbourId, AdvisoryLevel>> {
  return { ...advisoryOverrides };
}

export function setHarbourOverride(
  harbourId: HarbourId,
  level: AdvisoryLevel | null,
): void {
  if (level === null) {
    delete advisoryOverrides[harbourId];
  } else {
    advisoryOverrides[harbourId] = level;
  }
}

export function createReliefTicket(input: {
  harbourId: HarbourId;
  craftType: "traditional" | "motorized" | "mechanized";
  checklist: GovernanceChecklistInput;
}): ReliefTicket {
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
  const id = `JS-AP-2026-${randomCode}`;
  const now = new Date().toISOString();
  const preliminaryMatch =
    input.checklist.hasRegisteredCraft &&
    input.checklist.hasFisherIdCard &&
    input.checklist.noConcurrentPension;

  const ticket: ReliefTicket = {
    id,
    harbourId: input.harbourId,
    craftType: input.craftType,
    stage: "DRAFTED",
    preliminaryMatch,
    checklistSummary: input.checklist,
    createdAtIso: now,
    updatedAtIso: now,
  };

  ticketsStore.set(id, ticket);
  return ticket;
}

export function getTicketById(id: string): ReliefTicket | undefined {
  return ticketsStore.get(id.trim().toUpperCase());
}

export function listAllTickets(): ReliefTicket[] {
  return Array.from(ticketsStore.values()).sort((a, b) =>
    b.createdAtIso.localeCompare(a.createdAtIso),
  );
}

export function updateTicketStage(
  id: string,
  stage: TicketStage,
  officerNote?: string,
): ReliefTicket | undefined {
  const existing = ticketsStore.get(id.trim().toUpperCase());
  if (!existing) return undefined;
  const updated: ReliefTicket = {
    ...existing,
    stage,
    updatedAtIso: new Date().toISOString(),
    officerNote: officerNote ?? existing.officerNote,
  };
  ticketsStore.set(updated.id, updated);
  return updated;
}
