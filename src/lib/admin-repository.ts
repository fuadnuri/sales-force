import "server-only";

import type { QueryResultRow } from "pg";
import { getDatabasePool } from "@/lib/db";

export interface AdminLeadRecord extends QueryResultRow {
  id: string;
  kind: "general" | "viewing";
  subject: string;
  full_name: string;
  phone: string;
  email: string | null;
  property_title: string;
  reference_number: string;
  preferred_contact: "phone_call" | "whatsapp" | "email";
  message: string;
  status: string;
  created_at: Date | string;
}

export interface AdminReportRecord extends QueryResultRow {
  id: string;
  property_title: string;
  reference_number: string;
  full_name: string;
  phone: string;
  issue: string;
  details: string;
  status: string;
  created_at: Date;
}

export interface AdminLeadNote {
  id: string;
  note: string;
  author_email: string;
  created_at: string;
}

export interface AdminFollowUp {
  id: string;
  note: string;
  due_at: string;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface AdminLeadWithHistory extends AdminLeadRecord {
  notes: AdminLeadNote[];
  follow_ups: AdminFollowUp[];
}

export async function listAdminLeads(): Promise<AdminLeadRecord[]> {
  const result = await getDatabasePool().query<AdminLeadRecord>(
    `SELECT id, kind, subject, full_name, phone, email, property_title,
            reference_number, preferred_contact, message, status, created_at
     FROM leads
     ORDER BY created_at DESC
     LIMIT 100`,
  );
  return result.rows;
}

export async function listAdminLeadsWithHistory(): Promise<AdminLeadWithHistory[]> {
  const leads = await listAdminLeads();
  if (!leads.length) return [];
  const ids = leads.map((lead) => lead.id);
  const [notes, followUps] = await Promise.all([
    getDatabasePool().query<AdminLeadNote & { lead_id: string }>(
      `SELECT n.id, n.lead_id, n.note, u.email AS author_email, n.created_at::text
       FROM lead_notes n
       JOIN users u ON u.id = n.author_id
       WHERE n.lead_id = ANY($1::uuid[])
       ORDER BY n.created_at ASC`,
      [ids],
    ),
    getDatabasePool().query<AdminFollowUp & { lead_id: string }>(
      `SELECT id, lead_id, note, due_at::text, completed_at::text, cancelled_at::text, created_at::text
       FROM follow_ups
       WHERE lead_id = ANY($1::uuid[])
       ORDER BY due_at ASC`,
      [ids],
    ),
  ]);
  const notesByLead = new Map<string, AdminLeadNote[]>();
  const followUpsByLead = new Map<string, AdminFollowUp[]>();
  for (const note of notes.rows) {
    const { lead_id, ...entry } = note;
    notesByLead.set(lead_id, [...(notesByLead.get(lead_id) ?? []), entry]);
  }
  for (const followUp of followUps.rows) {
    const { lead_id, ...entry } = followUp;
    followUpsByLead.set(lead_id, [...(followUpsByLead.get(lead_id) ?? []), entry]);
  }
  return leads.map((lead) => ({
    ...lead,
    notes: notesByLead.get(lead.id) ?? [],
    follow_ups: followUpsByLead.get(lead.id) ?? [],
  }));
}

export async function listAdminReports(): Promise<AdminReportRecord[]> {
  const result = await getDatabasePool().query<AdminReportRecord>(
    `SELECT id, property_title, reference_number, full_name, phone,
            issue, details, status, created_at
     FROM listing_reports
     ORDER BY created_at DESC
     LIMIT 100`,
  );
  return result.rows;
}
