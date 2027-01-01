import { QuietSkeleton } from "../components/PortalEntryFrame";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "@clerk/clerk-react";
import {
  AlertCircle,
  ArrowLeft,
  AtSign,
  Bell,
  Check,
  Eraser,
  FileText,
  Loader2,
  Megaphone,
  MessageSquare,
  Paperclip,
  Pencil,
  Send,
  Trash2,
  Undo2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { createPortalSupabaseClient } from "../lib/supabaseClient";
import { Modal, Badge, Card, EmptyState, Hero, INPUT, SectionHeader, cx, formatDate, pretty } from "./ui";
import { zonedInputValue, getPortalTimeZone, timeZoneAbbreviation, zonedDateTimeToUtc } from "./timezones";

const EMPTY_ANNOUNCEMENT = { title: "", body: "", audiences: ["interpreter"], expiresAt: "" };
const audienceOptions = [["interpreter", "Interpreters"], ["client", "Clients"], ["admin", "Other admins"]];

function newSubmissionId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function Button({ children, onClick, tone = "primary", type = "button", disabled = false, icon: Icon }) {
  const styles = {
    primary: "bg-[#721100] text-white",
    gold: "bg-[#dd7d00] text-white",
    soft: "border border-slate-200 bg-white text-[#721100]",
    danger: "bg-rose-50 text-rose-700",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50",
        styles[tone],
      )}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}

function AttachmentChip({ attachment, openAttachment, removable = false, onRemove }) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">
      <FileText size={14} className="shrink-0 text-[#721100]" />
      <button type="button" onClick={() => openAttachment?.(attachment)} className="truncate hover:text-[#721100]">
        {attachment.file_name || attachment.fileName}
      </button>
      {removable && (
        <button type="button" onClick={onRemove} className="text-slate-400 hover:text-rose-600">
          <X size={13} />
        </button>
      )}
    </span>
  );
}

function UploadPicker({ files, setFiles, disabled = false }) {
  const inputRef = useRef(null);

  function addFiles(event) {
    const selected = [...(event.target.files || [])].slice(0, Math.max(0, 3 - files.length));
    setFiles([...files, ...selected].slice(0, 3));
    event.target.value = "";
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"
        onChange={addFiles}
      />
      <button
        type="button"
        disabled={disabled || files.length >= 3}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-[#721100] disabled:opacity-50"
      >
        <Paperclip size={14} />
        Add attachment
      </button>
      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {files.map((file, index) => (
            <AttachmentChip
              key={`${file.name}-${index}`}
              attachment={{ fileName: file.name }}
              removable
              onRemove={() => setFiles(files.filter((_, itemIndex) => itemIndex !== index))}
            />
          ))}
        </div>
      )}
      <p className="mt-2 text-[11px] text-slate-400">Up to 3 files, 10 MB each.</p>
    </div>
  );
}

function NewConversationPanel({ role, contacts, saving, close, create }) {
  const [mode, setMode] = useState("direct");
  const [selected, setSelected] = useState([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const groupsAllowed = role !== "client";
  const filtered = (mode === "group" && role === "interpreter" ? contacts.filter(item => item.role !== "client") : contacts).filter(item => !search.trim() || [item.name, item.email, item.role].some(value => String(value || "").toLowerCase().includes(search.trim().toLowerCase())));

  function toggle(id) {
    setSelected((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  return (
    <Card className="mb-4 border-[#dd7d00]/30 bg-[#fffaf2]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-950">New conversation</h3>
        </div>
        <button type="button" onClick={close} className="rounded-xl p-2 text-slate-400 hover:bg-white">
          <X size={18} />
        </button>
      </div>

      {groupsAllowed && (
        <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => { setMode("direct"); setSelected([]); }}
            className={cx("rounded-lg px-3 py-2 text-xs font-black", mode === "direct" ? "bg-[#721100] text-white" : "text-slate-500")}
          >
            Direct
          </button>
          <button
            type="button"
            onClick={() => { setMode("group"); setSelected([]); }}
            className={cx("rounded-lg px-3 py-2 text-xs font-black", mode === "group" ? "bg-[#721100] text-white" : "text-slate-500")}
          >
            Group
          </button>
        </div>
      )}

      {mode === "group" && (
        <label className="mt-4 block text-sm font-black text-slate-700">
          Group name
          <input
            className={cx(INPUT, "mt-2")}
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Assignment team, MLS planning…"
          />
        </label>
      )}

      <input className={cx(INPUT, "mt-4")} aria-label="Search contacts" placeholder="Search contacts" value={search} onChange={event => setSearch(event.target.value)} />
      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
        {filtered.map((contact) => {
          const active = selected.includes(contact.clerkUserId);
          const disabled = saving;
          return (
            <button
              key={contact.clerkUserId}
              type="button"
              disabled={disabled}
              onClick={() => mode === "direct" ? setSelected(active ? [] : [contact.clerkUserId]) : toggle(contact.clerkUserId)}
              className={cx(
                "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition disabled:opacity-35",
                active ? "border-[#dd7d00] bg-white shadow-sm" : "border-slate-200 bg-white/70",
              )}
            >
              <span className={cx(
                "flex h-9 w-9 items-center justify-center rounded-xl font-black",
                active ? "bg-[#721100] text-white" : "bg-slate-100 text-slate-500",
              )}>
                {active ? <Check size={16} /> : (contact.name || "M")[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black text-slate-800">{contact.name}</span>
                <span className="text-xs text-slate-400">{pretty(contact.role)}</span>
              </span>
            </button>
          );
        })}
        {!filtered.length && <EmptyState icon={Users} title="No contacts available" />}
      </div>

      <div className="mt-5 flex justify-end">
        <Button
          icon={mode === "group" ? Users : MessageSquare}
          disabled={saving || !selected.length || (mode === "group" && selected.length < 2)}
          onClick={() => create({ mode, selected, title })}
        >
          {saving ? "Creating…" : mode === "group" ? "Create group" : "Start message"}
        </Button>
      </div>
      {mode === "group" && selected.length < 2 && <p className="mt-2 text-right text-xs text-slate-400">Choose at least two other people.</p>}
    </Card>
  );
}

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function MessageText({ body, mentions = [], mine = false }) {
  const names = [...new Set(mentions.map((item) => item.mentioned_display_name).filter(Boolean))]
    .sort((a, b) => b.length - a.length);
  if (!names.length) return <p className="whitespace-pre-wrap leading-6">{body}</p>;

  const expression = new RegExp(`(@(?:${names.map(escapeRegex).join("|")}))`, "gi");
  const mentionTokens = new Set(names.map((name) => `@${name}`.toLowerCase()));
  return (
    <p className="whitespace-pre-wrap leading-6">
      {String(body || "").split(expression).map((part, index) => mentionTokens.has(part.toLowerCase())
        ? (
          <span
            key={`${part}-${index}`}
            className={cx(
              "rounded-md px-1 py-0.5 font-black",
              mine ? "bg-white/15 text-white" : "bg-[#fff0d4] text-[#721100]",
            )}
          >
            {part}
          </span>
        )
        : <span key={`${index}-${part.slice(0, 8)}`}>{part}</span>)}
    </p>
  );
}

function MentionComposer({ value, onChange, members, currentUserId, mentionIds, setMentionIds, disabled }) {
  const textareaRef = useRef(null);
  const [context, setContext] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const eligibleMembers = useMemo(
    () => (members || []).filter((item) => item.clerk_user_id !== currentUserId && item.display_name),
    [members, currentUserId],
  );

  const suggestions = useMemo(() => {
    if (!context) return [];
    const query = context.query.toLowerCase();
    return eligibleMembers
      .filter((item) => !query || item.display_name.toLowerCase().includes(query))
      .slice(0, 6);
  }, [context, eligibleMembers]);

  useEffect(() => {
    setActiveIndex(0);
  }, [context?.query]);

  function updateMentionContext(nextValue, caret) {
    const beforeCaret = nextValue.slice(0, caret);
    const mentionStart = beforeCaret.lastIndexOf("@");
    if (mentionStart < 0 || (mentionStart > 0 && !/\s/.test(beforeCaret[mentionStart - 1]))) {
      setContext(null);
      return;
    }
    const query = beforeCaret.slice(mentionStart + 1);
    if (query.length > 60 || query.includes("\n") || /[,;:!?()[\]{}]/.test(query)) {
      setContext(null);
      return;
    }
    setContext({ start: mentionStart, end: caret, query });
  }

  function handleChange(event) {
    const nextValue = event.target.value;
    const caret = event.target.selectionStart ?? nextValue.length;
    onChange(nextValue);
    setMentionIds((current) => current.filter((id) => {
      const member = eligibleMembers.find((item) => item.clerk_user_id === id);
      return member && nextValue.toLowerCase().includes(`@${member.display_name}`.toLowerCase());
    }));
    updateMentionContext(nextValue, caret);
  }

  function chooseMention(member) {
    if (!context) return;
    const token = `@${member.display_name} `;
    const nextValue = `${value.slice(0, context.start)}${token}${value.slice(context.end)}`;
    const nextCaret = context.start + token.length;
    onChange(nextValue);
    setMentionIds((current) => current.includes(member.clerk_user_id) ? current : [...current, member.clerk_user_id]);
    setContext(null);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  }

  function handleKeyDown(event) {
    if (!context || !suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (current - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      chooseMention(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setContext(null);
    }
  }

  return (
    <div className="relative flex-1">
      {context && suggestions.length > 0 && (
        <div className="absolute bottom-full left-0 right-0 z-20 mb-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
            Mention someone
          </div>
          {suggestions.map((member, index) => (
            <button
              key={member.clerk_user_id}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => chooseMention(member)}
              className={cx(
                "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                index === activeIndex ? "bg-[#fff6e8]" : "hover:bg-slate-50",
              )}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#721100]/10 text-xs font-black text-[#721100]">
                {member.display_name[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black text-slate-800">{member.display_name}</span>
                <span className="text-xs text-slate-400">{pretty(member.role)}</span>
              </span>
              <AtSign size={14} className="text-[#dd7d00]" />
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={(event) => updateMentionContext(value, event.currentTarget.selectionStart ?? value.length)}
        disabled={disabled}
        className={cx(INPUT, "min-h-16 w-full resize-none")}
        placeholder="Write a message. Type @ to mention someone."
      />
      {mentionIds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {mentionIds.map((id) => {
            const member = eligibleMembers.find((item) => item.clerk_user_id === id);
            return member ? (
              <span key={id} className="inline-flex items-center gap-1 rounded-full bg-[#fff0d4] px-2.5 py-1 text-[11px] font-black text-[#721100]">
                <AtSign size={11} />
                {member.display_name}
              </span>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
}

function serviceRef(assignment) {
  return "[Service "+String(assignment.id).slice(0,12)+"]";
}
export default function CommunicationsCenter({ workspace, onRefresh, assignments=[], openAssignment }) {
  const [search,setSearch]=useState("");
  const [threadSearch,setThreadSearch]=useState("");
  const [preview,setPreview]=useState(null);
  const { session } = useSession();
  const storage = useMemo(() => createPortalSupabaseClient(null), []);
  const loadSequence = useRef(0);
  const messageList = useRef(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("messages");
  const [selectedConversationId, setSelectedConversationId] = useState(
    () => new URLSearchParams(window.location.search).get("conversation") || "",
  );
  const [message, setMessage] = useState("");
  const [messageSubmissionId, setMessageSubmissionId] = useState(newSubmissionId);
  const [mentionIds, setMentionIds] = useState([]);
  const [messageFiles, setMessageFiles] = useState([]);
  const [announcement, setAnnouncement] = useState(EMPTY_ANNOUNCEMENT);
  const [announcementFiles, setAnnouncementFiles] = useState([]);
  const [showAnnouncementComposer, setShowAnnouncementComposer] = useState(false);
  const [showConversationComposer, setShowConversationComposer] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function request(action, method = "GET", payload) {
    const bearer = await session?.getToken();
    if (!bearer) throw new Error("Sign in is required.");
    const response = await fetch(`/api/operations-v2?action=${encodeURIComponent(action)}`, {
      cache: "no-store",
      method,
      headers: {
        Authorization: `Bearer ${bearer}`,
        ...(payload ? { "Content-Type": "application/json" } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result || typeof result !== "object" || !Object.keys(result).length) throw new Error(result?.error || `Communications request failed (${response.status}).`);
    return result;
  }

  async function load(quiet = false) {
    if (!session) return;
    const sequence = ++loadSequence.current;
    if (!quiet) { setLoading(true); setError(""); }
    try {
      const result = await request("loadCommunications");
      if (sequence !== loadSequence.current) return;
      setData(result);
      setSelectedConversationId(current => {
        const available = result.conversations || [];
        const requested = new URLSearchParams(window.location.search).get("conversation");
        if (current && available.some(item => item.id === current)) return current;
        if (requested && available.some(item => item.id === requested)) return requested;
        return window.innerWidth >= 1024 ? available[0]?.id || "" : "";
      });
      return result;
    } catch (loadError) {
      if (sequence === loadSequence.current && !quiet) setError(loadError instanceof Error ? loadError.message : String(loadError));
      else if (sequence === loadSequence.current && !data) setError("Unable to load messages. Please retry.");
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }

  useEffect(() => { load(); }, [session]);
  useEffect(() => {
    const listener = () => { if (!document.hidden) load(true); };
    window.addEventListener("mls:portal-realtime", listener);
    window.addEventListener("focus", listener);
    document.addEventListener("visibilitychange", listener);
    const timer = window.setInterval(listener, 15000);
    return () => {
      window.removeEventListener("mls:portal-realtime", listener);
      window.removeEventListener("focus", listener);
      document.removeEventListener("visibilitychange", listener);
      window.clearInterval(timer);
    };
  }, [session]);
  useEffect(() => {
    setMessage("");
    setMessageSubmissionId(newSubmissionId());
    setMentionIds([]);
    setMessageFiles([]);
    setEditingTitle(false);
    setThreadSearch("");
    setPreview(null);
  }, [selectedConversationId]);

  const conversations = data?.conversations || [];
  const selectedConversation = conversations.find((item) => item.id === selectedConversationId) || null;
  const conversationMessages = (data?.messages || []).filter((item) => item.conversation_id === selectedConversationId);
  const matchingThreads = conversations.filter(c=>!search.trim() || c.displayTitle?.toLowerCase().includes(search.trim().toLowerCase()) ||
    data?.messages?.some(m=>m.conversation_id===c.id && !m.isDeleted && m.body?.toLowerCase().includes(search.trim().toLowerCase())));
  const messages = conversationMessages.filter(item=>!threadSearch.trim() || (!item.isDeleted && item.body?.toLowerCase().includes(threadSearch.trim().toLowerCase())));
  const newestMessageId = conversationMessages.at(-1)?.id;
  useEffect(() => {
    if (messageList.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [selectedConversationId, newestMessageId]);

  async function markConversationRead() {
    if (!selectedConversationId || !selectedConversation?.unreadCount) return;
    setSaving(true);
    setError("");
    try {
      await request("markConversationRead", "POST", { conversationId: selectedConversationId });
      setData((current) => current ? {
        ...current,
        conversations: (current.conversations || []).map((item) => item.id === selectedConversationId ? { ...item, unreadCount: 0, lastReadAt: new Date().toISOString() } : item),
      } : current);
      await onRefresh?.();
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : String(readError));
    } finally {
      setSaving(false);
    }
  }

  function selectConversation(id) {
    setSelectedConversationId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("section", "communications");
    url.searchParams.set("conversation", id);
    window.history.replaceState({}, "", url);
  }

  function closeConversation() {
    setSelectedConversationId("");
    const url = new URL(window.location.href);
    url.searchParams.delete("conversation");
    window.history.replaceState({}, "", url);
  }

  async function createConversation({ mode, selected, title }) {
    setSaving(true);
    setError("");
    try {
      const result = await request(
        "createConversation",
        "POST",
        mode === "group"
          ? { conversationType: "group", memberClerkUserIds: selected, title }
          : { recipientClerkUserId: selected[0] },
      );
      setShowConversationComposer(false);
      if (!result.conversation?.id) throw new Error("MLS could not open the conversation. Please retry.");
      setData(current => current ? { ...current, conversations: [result.conversation, ...(current.conversations || []).filter(item => item.id !== result.conversation.id)] } : current);
      selectConversation(result.conversation.id);
      await load(true);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  async function renameConversation(nextTitle) {
    if (!selectedConversationId) return;
    setSaving(true);
    setError("");
    try {
      await request("renameConversation", "POST", { conversationId: selectedConversationId, title: nextTitle });
      setEditingTitle(false);
      setNotice(nextTitle.trim() ? "Conversation renamed." : "Conversation name reset.");
      await load(true);
      await onRefresh?.();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  async function conversationAction(action, conversationId, successMessage) {
    if (!conversationId) return;
    setSaving(true);
    setError("");
    try {
      await request(action, "POST", { conversationId });
      setNotice(successMessage);
      await load(true);
      await onRefresh?.();
      if (action === "deleteConversation") closeConversation();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  async function messageAction(action, messageId, successMessage) {
    setSaving(true);
    setError("");
    try {
      await request(action, "POST", { messageId });
      setNotice(successMessage);
      await load(true);
      await onRefresh?.();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  async function uploadFiles(files, context) {
    const uploaded = [];
    for (const file of files) {
      const signed = await request("createUploadUrl", "POST", {
        context,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      });
      if (!storage) throw new Error("Attachment storage is not configured. You can still send text messages.");
      const result = await storage.storage.from(signed.bucket).uploadToSignedUrl(signed.path, signed.token, file);
      if (result.error) throw result.error;
      uploaded.push({
        storagePath: signed.path,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || "application/octet-stream",
      });
    }
    return uploaded;
  }

  async function sendDirectMessage(event) {
    event.preventDefault();
    if (saving || !selectedConversationId || (!message.trim() && !messageFiles.length)) return;
    setSaving(true);
    setError("");
    try {
      const attachments = await uploadFiles(messageFiles, "message");
      const result = await request("sendDirectMessage", "POST", {
        conversationId: selectedConversationId,
        message,
        idempotencyKey: messageSubmissionId,
        mentionClerkUserIds: mentionIds,
        attachments,
      });
      if (result.message?.id) {
        // Show the persisted message immediately, even if a refresh or email notification fails.
        setData(current => current ? { ...current, messages: [...(current.messages || []).filter(item => item.id !== result.message.id), { ...result.message, attachments: result.message.attachments || [] }] } : current);
      }
      setMessage("");
      setMessageSubmissionId(newSubmissionId());
      setMentionIds([]);
      setMessageFiles([]);
      setNotice("Message sent.");
      await load(true);
      await onRefresh?.();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  function toggleAudience(value) {
    setAnnouncement((current) => ({
      ...current,
      audiences: current.audiences.includes(value)
        ? current.audiences.filter((item) => item !== value)
        : [...current.audiences, value],
    }));
  }

  async function publishAnnouncement(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const attachments = await uploadFiles(announcementFiles, "announcement");
      const timeZone = getPortalTimeZone();
      await request("publishAnnouncement", "POST", {
        ...announcement,
        expiresAt: announcement.expiresAt ? zonedDateTimeToUtc(announcement.expiresAt, timeZone) : null,
        attachments,
      });
      setAnnouncement(EMPTY_ANNOUNCEMENT);
      setAnnouncementFiles([]);
      setShowAnnouncementComposer(false);
      setTab("announcements");
      setNotice("Announcement published and emailed through Google Workspace.");
      await load(true);
      await onRefresh?.();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  async function openAttachment(attachment) {
    try {
      const result = await request("openAttachment", "POST", { attachmentId: attachment.id });
      const name=attachment.file_name || attachment.fileName || "";
      if (/^https:\/\//i.test(result.url) && /\.(png|jpe?g|webp|gif)$/i.test(name)) setPreview({url:result.url,name});
      else window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    }
  }

  async function readAnnouncement(item) {
    if (!item.read_at) {
      await request("markAnnouncementRead", "POST", { announcementId: item.id }).catch(() => null);
      await load(true);
      await onRefresh?.();
    }
  }

  async function deleteAnnouncement(item) {
    if (!window.confirm(`Delete the announcement “${item.title}”?`)) return;
    setSaving(true);
    try {
      await request("deleteAnnouncement", "POST", { announcementId: item.id });
      setNotice("Announcement deleted.");
      await load(true);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return (
      <Card>
        <div className="min-h-72 p-5"><QuietSkeleton label="Preparing conversations" rows={5} /></div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Modal center open={Boolean(preview)} title={preview?.name} close={()=>setPreview(null)}>{preview && <img className="max-h-[70vh] mx-auto object-contain" src={preview.url} alt={preview.name} referrerPolicy="no-referrer"/>}</Modal>
      <Hero
        title="Communications"
        actions={data?.role === "admin" && !(tab === "announcements" && showAnnouncementComposer) ? (
          <Button tone="gold" icon={Megaphone} onClick={() => { setShowAnnouncementComposer(true); setTab("announcements"); }}>
            New announcement
          </Button>
        ) : null}
      />

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-800">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span className="flex-1">{error}</span><button type="button" onClick={() => load()} className="shrink-0 underline">Retry</button>
        </div>
      )}
      {notice && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">{notice}</div>}

      <div className="mls-hide-scrollbar flex max-w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-sm sm:inline-flex">
        <button
          type="button"
          aria-pressed={tab === "messages"} onClick={() => setTab("messages")}
          className={cx("inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black", tab === "messages" ? "bg-[#721100] text-white" : "text-slate-500")}
        >
          <MessageSquare size={16} />
          Messages
        </button>
        <button
          type="button"
          aria-pressed={tab === "announcements"} onClick={() => setTab("announcements")}
          className={cx("relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black", tab === "announcements" ? "bg-[#721100] text-white" : "text-slate-500")}
        >
          <Megaphone size={16} />
          Announcements
          {data?.unreadAnnouncements > 0 && <span className="rounded-full bg-[#dd7d00] px-2 py-0.5 text-[10px] text-white">{data.unreadAnnouncements}</span>}
        </button>
      </div>

      {tab === "messages" ? (
        <Card className="overflow-hidden p-0 md:p-0">
          <div className={cx("grid", conversations.length > 0 && "min-h-[calc(100dvh-11rem)] lg:min-h-[650px] lg:grid-cols-[340px_minmax(0,1fr)]")}>
            <aside className={cx("border-b border-slate-200 bg-slate-50 p-3 sm:p-4 lg:block lg:border-b-0 lg:border-r", selectedConversation ? "hidden" : "block")}>
              <div className="flex items-center justify-between gap-3">

                <button
                  type="button"
                  onClick={() => setShowConversationComposer((value) => !value)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#721100] px-4 text-sm font-semibold text-white"
                  aria-expanded={showConversationComposer}
                >
                  <UserPlus size={18} /> {showConversationComposer ? "Close composer" : "New conversation"}
                </button>
              </div>

              {showConversationComposer && (
                <div className="mt-4">
                  <NewConversationPanel
                    role={data?.role}
                    contacts={data?.contacts || []}
                    saving={saving}
                    close={() => setShowConversationComposer(false)}
                    create={createConversation}
                  />
                </div>
              )}

              {(data?.recentlyDeletedConversations || []).length > 0 && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                  <p className="text-[11px] font-black uppercase tracking-[.12em] text-amber-800">Recently deleted · recover for 10 minutes</p>
                  <div className="mt-2 space-y-2">
                    {data.recentlyDeletedConversations.map((conversation) => (
                      <div key={conversation.id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                        <span className="truncate text-xs font-bold text-slate-700">{conversation.displayTitle}</span>
                        <button type="button" disabled={saving} onClick={() => conversationAction("restoreDeletedConversation", conversation.id, "Conversation restored.")} className="inline-flex items-center gap-1 text-xs font-black text-[#721100]"><Undo2 size={13} /> Restore</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <input className="desk-field mt-3" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find conversations or messages" aria-label="Search conversations"/>
              <div className="mls-hide-scrollbar mt-5 max-h-[calc(100dvh-20rem)] space-y-2 overflow-y-auto lg:max-h-[510px]">
                {matchingThreads.map((conversation) => {
                  const group = conversation.conversation_type === "group";
                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      disabled={saving} onClick={() => selectConversation(conversation.id)}
                      className={cx(
                        "w-full rounded-2xl p-4 text-left transition",
                        selectedConversationId === conversation.id
                          ? "bg-[#721100] text-white shadow-lg"
                          : "bg-white text-slate-800 hover:shadow",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className={cx(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-black",
                          selectedConversationId === conversation.id
                            ? "bg-white/10 text-white"
                            : "bg-[#721100]/10 text-[#721100]",
                        )}>
                          {group ? <Users size={17} /> : (conversation.displayTitle || "M")[0]}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-black">{conversation.displayTitle}</span>
                          <span className={cx(
                            "mt-1 block truncate text-xs",
                            selectedConversationId === conversation.id ? "text-white/60" : "text-slate-400",
                          )}>
                            {group ? `${conversation.members?.length || 0} members` : pretty(conversation.participant?.otherRole)}
                          </span>
                        </span>
                        {conversation.unreadCount > 0 && (
                          <span className={cx("rounded-full px-2 py-1 text-[10px] font-black", selectedConversationId === conversation.id ? "bg-white text-[#721100]" : "bg-[#dd7d00] text-white")}>
                            {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
                {!matchingThreads.length && <EmptyState icon={Users} title={search.trim() ? "No matching conversations" : "No conversations yet"} />}
              </div>
            </aside>

            <section className={cx("min-h-0 min-w-0 flex-col", selectedConversation ? "flex" : conversations.length ? "hidden lg:flex" : "hidden")}>
              {selectedConversation ? (
                <>
                  <header className="border-b border-slate-200 bg-white p-4 sm:p-5">
                    <button type="button" disabled={saving} onClick={closeConversation} className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-100 px-3 text-xs font-black text-[#721100] lg:hidden"><ArrowLeft size={16} /> All messages</button>
                    {editingTitle ? (
                      <div className="space-y-3">
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            autoFocus
                            className={cx(INPUT, "flex-1")}
                            maxLength={120}
                            value={titleDraft}
                            onChange={(event) => setTitleDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") renameConversation(titleDraft);
                              if (event.key === "Escape") setEditingTitle(false);
                            }}
                            placeholder="Conversation name"
                          />
                          <div className="flex gap-2">
                            <Button icon={Check} disabled={saving} onClick={() => renameConversation(titleDraft)}>Save</Button>
                            <Button tone="soft" icon={X} disabled={saving} onClick={() => setEditingTitle(false)}>Cancel</Button>
                            {selectedConversation.title && (
                              <Button tone="soft" disabled={saving} onClick={() => renameConversation("")}>Reset</Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate font-black text-slate-950">{selectedConversation.displayTitle}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {selectedConversation.conversation_type === "group"
                              ? (selectedConversation.members || []).map((item) => item.display_name).filter(Boolean).join(" · ")
                              : `${pretty(selectedConversation.participant?.otherRole)} · Private conversation`}
                          </p>
                        </div>
                        <div className="mls-hide-scrollbar -mx-1 flex max-w-full shrink-0 gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:justify-end sm:overflow-visible sm:px-0 sm:pb-0">
                          {selectedConversation.clearedRestoreUntil && new Date(selectedConversation.clearedRestoreUntil).getTime() > Date.now() && <button type="button" disabled={saving} onClick={() => conversationAction("restoreClearedConversation", selectedConversation.id, "Cleared messages restored.")} className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-black text-amber-800"><Undo2 size={14} /> Undo clear</button>}
                          <button type="button" disabled={saving} onClick={() => conversationAction("clearConversation", selectedConversation.id, "Conversation cleared. Undo is available for 10 minutes.")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-[#721100] hover:bg-slate-50"><Eraser size={14} /> Clear</button>
                          <button type="button" disabled={saving} onClick={() => window.confirm(`Delete “${selectedConversation.displayTitle}” from your inbox? You can restore it for 10 minutes.`) && conversationAction("deleteConversation", selectedConversation.id, "Conversation deleted. Restore is available for 10 minutes.")} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-black text-rose-700"><Trash2 size={14} /> Delete</button>
                          <button type="button" onClick={() => { setTitleDraft(selectedConversation.title || selectedConversation.displayTitle || ""); setEditingTitle(true); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-[#721100] hover:bg-slate-50"><Pencil size={14} /> Rename</button>
                        </div>
                      </div>
                    )}
                  </header>

                  <div className="px-3 py-2"><input type="search" className="desk-field" aria-label="Search this conversation" placeholder="Search this conversation" value={threadSearch} onChange={e=>setThreadSearch(e.target.value)}/></div>
                  <div ref={messageList} className="mls-hide-scrollbar max-h-[60dvh] min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#faf8f6] p-3 sm:p-5" role="log" aria-label="Conversation messages">
                    {messages.map((item,index) => {
                      const date=zonedInputValue(item.created_at).slice(0,10);
                      const linked=!item.isDeleted && assignments?.find(a=>a.id && item.body?.includes(serviceRef(a)));
                      const mine = item.sender_clerk_user_id === workspace.user?.id;
                      const sender = selectedConversation.members?.find((member) => member.clerk_user_id === item.sender_clerk_user_id);
                      const mentionedMe = item.mentions?.some((mention) => mention.mentioned_clerk_user_id === workspace.user?.id);
                      return (
                        <div key={item.id}>
                        {(!index || zonedInputValue(messages[index-1].created_at).slice(0,10)!==date) && <p className="desk-date">{date}</p>}
                        <div className={cx("flex", mine ? "justify-end" : "justify-start")}>
                          <div className={cx(
                            "min-w-0 max-w-[92%] break-words rounded-[1.35rem] px-4 py-3 text-sm shadow-sm sm:max-w-[86%]",
                            mine ? "rounded-br-md bg-[#721100] text-white" : "rounded-bl-md bg-white text-slate-700",
                            mentionedMe && !mine ? "ring-2 ring-[#dd7d00]/50" : "",
                          )}>
                            {selectedConversation.conversation_type === "group" && !mine && (
                              <p className="mb-1 text-[10px] font-black text-[#dd7d00]">{sender?.display_name || pretty(item.sender_role)}</p>
                            )}
                            {mentionedMe && !mine && (
                              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#fff0d4] px-2 py-1 text-[10px] font-black text-[#721100]">
                                <AtSign size={10} />
                                Mentioned you
                              </span>
                            )}
                            {item.isDeleted
                              ? <p className={cx("italic", mine ? "text-white/70" : "text-slate-400")}>Message deleted</p>
                              : <MessageText body={item.body} mentions={item.mentions || []} mine={mine} />}
                            {linked && openAssignment && <button type="button" className="py-2 font-semibold underline" onClick={()=>openAssignment(linked)}>{linked.service_type} · {formatDate(linked.start_at)}</button>}
                            {item.attachments?.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {item.attachments.map((attachment) => (
                                  <AttachmentChip key={attachment.id} attachment={attachment} openAttachment={openAttachment} />
                                ))}
                              </div>
                            )}
                            <div className="mt-2 flex items-center justify-between gap-3">
                              <p className={cx("text-[10px]", mine ? "text-white/55" : "text-slate-400")}>{formatDate(item.created_at)}{mine && !item.isDeleted && item.id ? (item.read_at ? " · Read" : " · Sent") : ""}</p>
                              {item.canDelete && <button type="button" disabled={saving} onClick={() => window.confirm("Delete this sent message? You can restore it for 10 minutes.") && messageAction("deleteDirectMessage", item.id, "Message deleted. Restore is available for 10 minutes.")} className={cx("inline-flex items-center gap-1 text-[10px] font-black", mine ? "text-white/75" : "text-rose-700")}><Trash2 size={11} /> Delete</button>}
                              {item.canRestore && <button type="button" disabled={saving} onClick={() => messageAction("restoreDirectMessage", item.id, "Message restored.")} className={cx("inline-flex items-center gap-1 text-[10px] font-black", mine ? "text-white" : "text-amber-800")}><Undo2 size={11} /> Restore</button>}
                            </div>
                          </div>
                        </div></div>
                      );
                    })}
                    {!messages.length && <EmptyState icon={MessageSquare} title="No messages yet" />}
                  </div>

                  <form onSubmit={sendDirectMessage} className="border-t border-slate-200 bg-white p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:p-4">
                    {data?.role !== "admin" && selectedConversation.unreadCount > 0 && (
                      <div className="mb-3 flex justify-end">
                        <Button type="button" tone="soft" icon={Check} disabled={saving} onClick={markConversationRead}>Mark as read</Button>
                      </div>
                    )}
                    {assignments?.length>0 && <select className="desk-field mb-2" aria-label="Insert service reference" disabled={saving} value="" onChange={event=>{
                      const item=assignments.find(a=>String(a.id)===event.target.value);
                      if(item) setMessage(previous=>previous+(!previous?"":" ")+serviceRef(item)+" ");
                    }}><option value="">Insert service reference</option>{assignments.map(a=><option key={a.id} value={a.id}>{a.service_type} · {formatDate(a.start_at)}</option>)}</select>}
                    <UploadPicker files={messageFiles} setFiles={setMessageFiles} disabled={saving} />
                    <div className="mt-3 flex items-start gap-3">
                      <MentionComposer
                        key={selectedConversationId}
                        value={message}
                        onChange={setMessage}
                        members={selectedConversation.members || []}
                        currentUserId={workspace.user?.id}
                        mentionIds={mentionIds}
                        setMentionIds={setMentionIds}
                        disabled={saving}
                      />
                      <button
                        type="submit" aria-label="Send message"
                        disabled={saving || (!message.trim() && !messageFiles.length)}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#721100] text-white disabled:opacity-40"
                      >
                        {saving ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center p-8">
                  <EmptyState icon={MessageSquare} title="Choose a conversation" />
                </div>
              )}
            </section>
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          {data?.role === "admin" && showAnnouncementComposer && (
            <Card>
              <div className="flex items-start justify-between gap-4">
                <SectionHeader title="Publish announcement" />
                <button type="button" onClick={() => setShowAnnouncementComposer(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={publishAnnouncement} className="mt-6 grid gap-4">
                <label className="text-sm font-black text-slate-600">
                  Title
                  <input
                    className={cx(INPUT, "mt-2")}
                    required
                    value={announcement.title}
                    onChange={(event) => setAnnouncement({ ...announcement, title: event.target.value })}
                  />
                </label>
                <label className="text-sm font-black text-slate-600">
                  Message
                  <textarea
                    className={cx(INPUT, "mt-2 min-h-36")}
                    required
                    value={announcement.body}
                    onChange={(event) => setAnnouncement({ ...announcement, body: event.target.value })}
                  />
                </label>
                <div>
                  <p className="text-sm font-black text-slate-600">Audience</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {audienceOptions.map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => toggleAudience(value)}
                        className={cx(
                          "rounded-xl border px-3 py-2 text-xs font-black",
                          announcement.audiences.includes(value)
                            ? "border-[#721100] bg-[#721100] text-white"
                            : "border-slate-200 bg-white text-slate-600",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="text-sm font-black text-slate-600">
                  Expires · {timeZoneAbbreviation(getPortalTimeZone())} <span className="font-medium text-slate-400">(optional)</span>
                  <input
                    type="datetime-local"
                    className={cx(INPUT, "mt-2")}
                    value={announcement.expiresAt}
                    onChange={(event) => setAnnouncement({ ...announcement, expiresAt: event.target.value })}
                  />
                </label>
                <UploadPicker files={announcementFiles} setFiles={setAnnouncementFiles} disabled={saving} />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    tone="gold"
                    icon={Megaphone}
                    disabled={saving || !announcement.title.trim() || !announcement.body.trim() || !announcement.audiences.length}
                  >
                    {saving ? "Publishing…" : "Publish announcement"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {(data?.announcements || []).map((item) => (
            <Card key={item.id} className={cx(!item.read_at && data?.role !== "admin" ? "border-[#dd7d00]/40 bg-[#fffaf2]" : "")}>
              <button type="button" onClick={() => readAnnouncement(item)} className="w-full text-left">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Megaphone size={18} className="text-[#dd7d00]" />
                      <h3 className="text-lg font-black text-slate-950">{item.title}</h3>
                      {!item.read_at && data?.role !== "admin" && <span className="h-2.5 w-2.5 rounded-full bg-[#dd7d00]" />}
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-400">{formatDate(item.published_at)} · {(item.audiences || []).map(pretty).join(", ")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge value={item.email_status} />
                    {data?.role === "admin" && (
                      <button
                        type="button"
                        onClick={(event) => { event.stopPropagation(); deleteAnnouncement(item); }}
                        className="rounded-xl bg-rose-50 p-2 text-rose-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{item.body}</p>
              </button>
              {item.attachments?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.attachments.map((attachment) => (
                    <AttachmentChip key={attachment.id} attachment={attachment} openAttachment={openAttachment} />
                  ))}
                </div>
              )}
              {data?.role !== "admin" && !item.read_at && (
                <div className="mt-4 flex justify-end border-t border-[#dd7d00]/15 pt-4">
                  <Button type="button" tone="soft" icon={Check} disabled={saving} onClick={() => readAnnouncement(item)}>Mark as read</Button>
                </div>
              )}
            </Card>
          ))}
          {!(data?.announcements || []).length && (
            <EmptyState
              icon={Bell}
              title="No announcements"
            />
          )}
        </div>
      )}
    </div>
  );
}
