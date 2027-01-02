import { clientFor, interpreterFor, audit, notify } from "./ops-v2-core.js";
import {
  guardStaffing,
  conflict,
  reconcileTeam,
  approvedActuals,
  service,
} from "./service-flow.js";

export async function interpreterRespondOffer(db, user, p) {
  const interpreter = await interpreterFor(db, user.id);
  if (!interpreter || !["accepted", "declined"].includes(p.response))
    return conflict("Select an offer and response.");
  const link = await db
    .from("assignment_interpreters")
    .select("*")
    .eq("assignment_id", p.assignmentId)
    .eq("interpreter_id", interpreter.id)
    .maybeSingle();
  if (link.error) throw link.error;
  if (link.data?.status !== "invited")
    return conflict("This offer is no longer pending.");
  if (p.response === "accepted") {
    const blocked = await guardStaffing(
      db,
      p.assignmentId,
      link.data.agreed_rate ?? 0,
    );
    if (blocked) return blocked;
    if (+p.rate !== +link.data.agreed_rate)
      return conflict("Review the updated rate before accepting.");
  }
  const now = new Date().toISOString();
  const result = await db
    .from("assignment_interpreters")
    .update({
      status: p.response,
      accepted_at: p.response === "accepted" ? now : null,
      updated_at: now,
    })
    .eq("id", link.data.id)
    .eq("status", "invited")
    .eq("updated_at", link.data.updated_at)
    .select("id")
    .maybeSingle();
  if (result.error) throw result.error;
  if (!result.data)
    return conflict("The offer changed. Refresh and review it again.");
  await reconcileTeam(db, p.assignmentId);
  const latest = await service(db, p.assignmentId);
  const client = await db
    .from("clients")
    .select("clerk_user_id")
    .eq("id", latest.client_id)
    .maybeSingle();
  if (client.data?.clerk_user_id && latest.status === "confirmed")
    await notify(db, client.data.clerk_user_id, {
      category: "assignment",
      title: "Service confirmed",
      body: "Your interpreter team has accepted. Review service details.",
      relatedType: "assignment",
      relatedId: p.assignmentId,
      section: "assignments",
    });
  await audit(db, user, {
    action: "offer." + p.response,
    entityType: "assignment",
    entityId: p.assignmentId,
    summary: "Interpreter " + p.response + " the offer",
  });
  return { status: 200, payload: { response: p.response } };
}

export async function clientSetMeetingLink(db, user, p) {
  const client = await clientFor(db, user.id);
  if (!client)
    return { status: 403, payload: { error: "Client access required." } };
  let url;
  try {
    url = new URL(p.url);
  } catch {
    return conflict("Enter a valid meeting link.");
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.href.length > 4096
  )
    return conflict("Use an HTTPS meeting link without embedded credentials.");
  const a = await db
    .from("assignments")
    .select("id,request_form_data,updated_at")
    .eq("id", p.assignmentId)
    .eq("client_id", client.id)
    .eq("delivery_mode", "VRI")
    .maybeSingle();
  if (a.error) throw a.error;
  if (!a.data) return conflict("Choose your own remote assignment.");
  const saved = await db
    .from("assignments")
    .update({
      meeting_link: url.href,
      request_form_data: {
        ...a.data.request_form_data,
        virtualMeetingLink: url.href,
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", a.data.id)
    .eq("client_id", client.id)
    .eq("updated_at", a.data.updated_at)
    .in("status", ["pending_confirmation", "confirmed", "draft"])
    .select("id")
    .maybeSingle();
  if (saved.error) throw saved.error;
  if (!saved.data)
    return conflict("This service changed or closed. Refresh the service.");
  await audit(db, user, {
    action: "assignment.access_updated",
    entityType: "assignment",
    entityId: a.data.id,
    summary: "Client updated meeting access",
  });
  return { status: 200, payload: { saved: true } };
}

export async function clientRequestDraft(db, user, p) {
  const client = await clientFor(db, user.id);
  if (!client || client.id !== p.clientId)
    return { status: 403, payload: { error: "Client access required." } };
  const key = {
    owner_id: user.id,
    client_id: client.id,
    template_id: p.templateId || "new",
  };
  if (!/^(new|[a-f0-9-]{36})$/i.test(key.template_id))
    return conflict("Invalid template.");
  const drafts = () => db.from("portal_request_drafts");
  let result;
  if (p.operation === "load") {
    result = await drafts().select("draft").match(key).maybeSingle();
  } else if (p.operation === "discard") {
    result = await drafts().delete().match(key);
  } else if (
    p.operation === "save" &&
    p.draft?.formData &&
    [1, 2, 3, 4, 5].includes(p.draft.step) &&
    JSON.stringify(p.draft).length <= 65536
  ) {
    result = await drafts().upsert({
      ...key,
      draft: p.draft,
      updated_at: new Date().toISOString(),
    });
  } else return conflict("Check the draft and try again.");
  if (result.error)
    return {
      status: 503,
      payload: { error: "Draft storage unavailable. Keep this tab open." },
    };
  return { status: 200, payload: { draft: result.data?.draft || null } };
}

export async function adminRecordDeposit(db, user, p) {
  if (!user.isAdmin)
    return { status: 403, payload: { error: "Admin access required." } };
  const a = await service(db, p.assignmentId);
  if (
    !a?.deposit_required ||
    a.quote_status !== "approved" ||
    a.status !== "pending_confirmation" ||
    a.deposit_status === "paid" ||
    !String(p.reference || "").trim() ||
    Number(p.amount) !== Number(a.deposit_amount)
  )
    return conflict(
      "Verify the full deposit amount and enter its receipt reference.",
    );
  const result = await db
    .from("assignments")
    .update({
      deposit_status: "paid",
      deposit_paid_at: new Date().toISOString(),
      lifecycle_status:
        a.agreement_status === "signed" ? "staffing" : "client_approved",
    })
    .eq("id", a.id)
    .eq("deposit_status", a.deposit_status)
    .select("id")
    .maybeSingle();
  if (result.error) throw result.error;
  if (!result.data)
    return conflict("Deposit status changed. Refresh the assignment.");
  await audit(db, user, {
    action: "deposit.recorded",
    entityType: "assignment",
    entityId: a.id,
    summary: String(p.reference).trim().slice(0, 120),
  });
  return { status: 200, payload: { saved: true } };
}

export async function adminCloseService(db, user, p) {
  if (!user.isAdmin)
    return { status: 403, payload: { error: "Admin access required." } };
  const a = await service(db, p.assignmentId);
  if (
    !a ||
    a.lifecycle_status === "closed" ||
    !(await approvedActuals(db, a.id))
  )
    return conflict("Approve the team’s hours before closeout.");
  const invoices = await db
    .from("invoices")
    .select("status,balance_due")
    .eq("assignment_id", a.id);
  if (invoices.error) throw invoices.error;
  const expenses = await db
    .from("expenses")
    .select("status")
    .eq("assignment_id", a.id);
  if (expenses.error) throw expenses.error;
  if (
    !invoices.data.some((i) => i.status === "paid") ||
    invoices.data.some(
      (i) => !["paid", "void", "refunded"].includes(i.status),
    ) ||
    expenses.data.some((x) =>
      ["submitted", "under_review"].includes(x.status),
    ) ||
    a.assignment_interpreters.some(
      (l) =>
        ["invited", "assigned"].includes(l.status) ||
        (["accepted", "completed"].includes(l.status) &&
          l.contractor_payment_status !== "paid"),
    )
  )
    return conflict(
      "Settle client invoices, interpreter payments, offers and pending expense reviews first.",
    );
  const now = new Date().toISOString();
  const result = await db
    .from("assignments")
    .update({
      status: "completed",
      lifecycle_status: "closed",
      closed_at: now,
      completed_at: a.completed_at || now,
    })
    .eq("id", a.id)
    .eq("updated_at", a.updated_at)
    .select("id")
    .maybeSingle();
  if (result.error) throw result.error;
  if (!result.data)
    return conflict("Refresh and check the latest service status.");
  await audit(db, user, {
    action: "assignment.closed",
    entityType: "assignment",
    entityId: a.id,
    summary: "Service reconciled and closed",
  });
  return { status: 200, payload: { closed: true } };
}
