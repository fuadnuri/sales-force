"use client";

import { useState, type FormEvent } from "react";
import type { AdminFollowUp, AdminLeadWithHistory } from "@/lib/admin-repository";

const leadStatuses = [
  ["new_inquiry", "New inquiry"],
  ["contacted", "Contacted"],
  ["interested", "Interested"],
  ["viewing_scheduled", "Viewing scheduled"],
  ["viewing_completed", "Viewing completed"],
  ["negotiation", "Negotiation"],
  ["successfully_sold_rented", "Successfully sold / rented"],
  ["follow_up_required", "Follow-up required"],
  ["not_interested", "Not interested"],
] as const;

type LeadFilter = "all" | "overdue" | "upcoming";

function isActive(followUp: AdminFollowUp): boolean {
  return !followUp.completed_at && !followUp.cancelled_at;
}

function dueState(followUp: AdminFollowUp, now: number): "overdue" | "upcoming" | "closed" {
  if (!isActive(followUp)) return "closed";
  return new Date(followUp.due_at).getTime() < now ? "overdue" : "upcoming";
}

function dateLabel(value: string | Date): string {
  return new Intl.DateTimeFormat("en-ET", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function LeadManager({ initialLeads }: { initialLeads: AdminLeadWithHistory[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState<LeadFilter>("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function refresh() {
    const response = await fetch("/api/admin/leads/management", { cache: "no-store" });
    if (!response.ok) throw new Error("Lead records could not be refreshed.");
    setLeads(await response.json() as AdminLeadWithHistory[]);
  }

  async function updateLeadStatus(leadId: string, status: string) {
    setError("");
    setNotice("");
    setBusyId(leadId);
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Lead status could not be updated.");
        return;
      }
      await refresh();
      setNotice("Lead status updated.");
    } catch (requestError) {
      console.error("Could not update lead status.", requestError);
      setError("Lead status could not be updated.");
    } finally {
      setBusyId("");
    }
  }

  async function addNote(event: FormEvent<HTMLFormElement>, leadId: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setBusyId(leadId);
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: data.get("note") }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Note could not be saved.");
        return;
      }
      form.reset();
      await refresh();
      setNotice("Communication note saved.");
    } catch (requestError) {
      console.error("Could not add lead note.", requestError);
      setError("Communication note could not be saved.");
    } finally {
      setBusyId("");
    }
  }

  async function scheduleFollowUp(event: FormEvent<HTMLFormElement>, leadId: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const due = new Date(String(data.get("dueAt") || ""));
    if (Number.isNaN(due.getTime())) {
      setError("Choose a valid follow-up date.");
      return;
    }
    setError("");
    setBusyId(leadId);
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}/follow-ups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: data.get("note"), dueAt: due.toISOString() }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Follow-up could not be scheduled.");
        return;
      }
      form.reset();
      await refresh();
      setNotice("Follow-up scheduled.");
    } catch (requestError) {
      console.error("Could not schedule lead follow-up.", requestError);
      setError("Follow-up could not be scheduled.");
    } finally {
      setBusyId("");
    }
  }

  async function closeFollowUp(followUpId: string, action: "complete" | "cancel", leadId: string) {
    setError("");
    setBusyId(leadId);
    try {
      const response = await fetch(`/api/admin/follow-ups/${encodeURIComponent(followUpId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Follow-up could not be updated.");
        return;
      }
      await refresh();
    } catch (requestError) {
      console.error("Could not update follow-up.", requestError);
      setError("Follow-up could not be updated.");
    } finally {
      setBusyId("");
    }
  }

  const now = Date.now();
  const visibleLeads = leads.filter((lead) => {
    if (filter === "all") return true;
    return lead.follow_ups.some((followUp) => dueState(followUp, now) === filter);
  });

  return (
    <section className="admin-management">
      <div className="admin-management-toolbar">
        <label>Follow-up filter
          <select value={filter} onChange={(event) => setFilter(event.target.value as LeadFilter)}>
            <option value="all">All leads</option>
            <option value="overdue">Overdue follow-ups</option>
            <option value="upcoming">Upcoming follow-ups</option>
          </select>
        </label>
        <span>{visibleLeads.length} leads</span>
      </div>
      {notice && <p className="admin-feedback" role="status">{notice}</p>}
      {error && <p className="admin-auth-error" role="alert">{error}</p>}
      {visibleLeads.length ? (
        <div className="admin-lead-list">
          {visibleLeads.map((lead) => (
            <article className="admin-record admin-lead-card" key={lead.id}>
              <div className="admin-lead-heading">
                <div>
                  <p className="admin-record-kicker">{lead.kind === "viewing" ? "Viewing request" : "Inquiry"} · {lead.reference_number}</p>
                  <h2>{lead.full_name}</h2>
                  <p>{lead.property_title} · {dateLabel(lead.created_at)}</p>
                </div>
                <label>Status<select value={lead.status} disabled={busyId === lead.id} onChange={(event) => void updateLeadStatus(lead.id, event.target.value)}>
                  {leadStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                </select></label>
              </div>
              <dl className="admin-lead-contact">
                <div><dt>Phone</dt><dd><a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>{lead.phone}</a></dd></div>
                {lead.email && <div><dt>Email</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div>}
                <div><dt>Preferred contact</dt><dd>{lead.preferred_contact.replaceAll("_", " ")}</dd></div>
              </dl>
              {lead.message && <p className="admin-record-message">{lead.message}</p>}

              <section className="admin-history">
                <h3>Communication history</h3>
                {lead.notes.length ? (
                  <ol>{lead.notes.map((note) => <li key={note.id}><p>{note.note}</p><small>{note.author_email} · {dateLabel(note.created_at)}</small></li>)}</ol>
                ) : <p>No notes yet.</p>}
                <form className="admin-inline-form" onSubmit={(event) => void addNote(event, lead.id)}>
                  <label>Add a call or communication note<textarea name="note" required maxLength={5000} rows={2} /></label>
                  <button className="button button-outline" disabled={busyId === lead.id}>Add note</button>
                </form>
              </section>

              <section className="admin-history">
                <h3>Follow-ups</h3>
                {lead.follow_ups.length ? (
                  <ul className="admin-followup-list">
                    {lead.follow_ups.map((followUp) => {
                      const status = dueState(followUp, now);
                      return <li key={followUp.id} data-status={status === "overdue" ? "overdue_follow_up" : status}>
                        <div><strong>{followUp.note}</strong><span>Due {dateLabel(followUp.due_at)}</span></div>
                        {status === "overdue" && <span className="admin-overdue-pill">Overdue</span>}
                        {status === "upcoming" && <div className="admin-followup-actions">
                          <button type="button" disabled={busyId === lead.id} onClick={() => void closeFollowUp(followUp.id, "complete", lead.id)}>Complete</button>
                          <button type="button" disabled={busyId === lead.id} onClick={() => void closeFollowUp(followUp.id, "cancel", lead.id)}>Cancel</button>
                        </div>}
                        {status === "closed" && <span>{followUp.completed_at ? "Completed" : "Cancelled"}</span>}
                      </li>;
                    })}
                  </ul>
                ) : <p>No follow-ups scheduled.</p>}
                <form className="admin-inline-form admin-followup-form" onSubmit={(event) => void scheduleFollowUp(event, lead.id)}>
                  <label>Follow-up note<input name="note" required maxLength={2000} /></label>
                  <label>Due date<input name="dueAt" type="datetime-local" required /></label>
                  <button className="button button-outline" disabled={busyId === lead.id}>Schedule follow-up</button>
                </form>
              </section>
            </article>
          ))}
        </div>
      ) : <p className="admin-empty-state">No leads match this follow-up filter.</p>}
    </section>
  );
}
