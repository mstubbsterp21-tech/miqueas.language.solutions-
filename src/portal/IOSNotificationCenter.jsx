import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell, CalendarDays, Check, CheckCheck, ChevronDown, ChevronUp,
  CircleDollarSign, ClipboardCheck, FileText, GraduationCap, Mail,
  MessageSquare, ShieldCheck, Trash2,
} from "lucide-react";
import { formatInPortalTimeZone, getPortalTimeZone } from "./timezones";

const categoryDetails = {
  assignment: { label: "Assignment", Icon: CalendarDays, iconClass: "bg-blue-500 text-white" },
  document: { label: "Document", Icon: FileText, iconClass: "bg-amber-500 text-white" },
  message: { label: "Message", Icon: MessageSquare, iconClass: "bg-emerald-500 text-white" },
  training: { label: "Training", Icon: GraduationCap, iconClass: "bg-violet-500 text-white" },
  payment: { label: "Billing", Icon: CircleDollarSign, iconClass: "bg-teal-500 text-white" },
  compliance: { label: "Compliance", Icon: ShieldCheck, iconClass: "bg-rose-500 text-white" },
  email: { label: "Email", Icon: Mail, iconClass: "bg-sky-500 text-white" },
  request: { label: "Request", Icon: ClipboardCheck, iconClass: "bg-orange-500 text-white" },
  general: { label: "MLS", Icon: Bell, iconClass: "bg-[#721100] text-white" },
};

function notificationMeta(category) {
  return categoryDetails[category] || categoryDetails.general;
}

function dayKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: getPortalTimeZone(),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function groupName(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Earlier";
  if (dayKey(date) === dayKey(Date.now())) return "Today";
  if (dayKey(date) === dayKey(Date.now() - 864e5)) return "Yesterday";
  if (date.getTime() >= Date.now() - 7 * 864e5) return "This Week";
  return "Earlier";
}

function relativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return formatInPortalTimeZone(date, { year: undefined, hour: undefined, minute: undefined, timeZoneName: undefined });
}

function fullTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return formatInPortalTimeZone(date, {
    weekday: "short",
  });
}

function NotificationItem({ notification, actions }) {
  const { Icon, label } = notificationMeta(notification.category);
  const unread = !notification.is_read;
  return (
    <motion.article layout className="mls-notification-item" data-unread={unread}>
      <button type="button" onClick={() => actions.openNotification?.(notification)} className="mls-notification-open">
        <span className="mls-notification-icon"><Icon size={19} /></span>
        <span className="min-w-0">
          <span className="mls-notification-meta">{label} · <time dateTime={notification.created_at} title={fullTimestamp(notification.created_at)}>{relativeTime(notification.created_at)}</time>{unread && <span className="mls-unread-dot" aria-label="Unread" />}</span>
          <span className="mls-notification-title">{notification.title}</span>
          {notification.body && <span className="mls-notification-body">{notification.body}</span>}
        </span>
      </button>
      <div className="mls-notification-actions">
        <button type="button" onClick={() => unread ? actions.markNotificationRead?.(notification.id) : actions.markNotificationUnread?.(notification.id)} aria-label={unread ? "Mark notification as read" : "Mark notification as unread"} title={unread ? "Mark as read" : "Mark as unread"}>{unread ? <Check size={17} /> : <Bell size={17} />}</button>
        <button type="button" onClick={() => { if (window.confirm("Clear this notification?")) actions.dismissNotification?.(notification.id); }} aria-label="Clear notification" title="Clear notification"><Trash2 size={17} /></button>
      </div>
    </motion.article>
  );
}

export default function IOSNotificationCenter({ app, actions = {} }) {
  const [filter, setFilter] = useState("all");
  const [collapsed, setCollapsed] = useState({});
  const notifications = app?.notifications || [];
  const unreadCount = notifications.filter((item) => !item.is_read).length;

  const visible = useMemo(
    () => filter === "unread" ? notifications.filter((item) => !item.is_read) : notifications,
    [filter, notifications],
  );

  const groups = useMemo(() => {
    const order = ["Today", "Yesterday", "This Week", "Earlier"];
    const map = new Map(order.map((name) => [name, []]));
    visible.forEach((notification) => map.get(groupName(notification.created_at))?.push(notification));
    return order.map((name) => [name, map.get(name)]).filter(([, items]) => items.length);
  }, [visible]);

  async function clearGroup(name, items) {
    if (!window.confirm(`Clear ${items.length} notification${items.length === 1 ? "" : "s"} from ${name}?`)) return;
    await actions.clearNotifications?.(items.map((item) => item.id));
  }

  async function clearAll() {
    if (!notifications.length) return;
    if (!window.confirm(`Clear all ${notifications.length} notifications?`)) return;
    await actions.clearNotifications?.();
  }

  return (
    <section className="mls-notifications">
      <header className="mls-notification-header">
        <div><h1>Notifications</h1><p>{unreadCount ? `${unreadCount} unread` : "You’re all caught up."}</p></div>
        <div className="mls-notification-actions">
          {unreadCount > 0 && <button type="button" onClick={() => actions.markNotificationRead?.()}><CheckCheck size={16} /> Mark all read</button>}
          {notifications.length > 0 && <button type="button" onClick={clearAll}><Trash2 size={16} /> Clear all</button>}
        </div>
      </header>
      <div className="mls-notification-tabs" aria-label="Filter notifications">
        {[["all", `All (${notifications.length})`], ["unread", `Unread (${unreadCount})`]].map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
      </div>
      <div className="mls-notification-list">
        {groups.map(([name, items]) => {
          const isCollapsed = Boolean(collapsed[name]);
          return <section key={name}>
            <div className="mls-notification-group">
              <button type="button" aria-expanded={!isCollapsed} onClick={() => setCollapsed((current) => ({ ...current, [name]: !current[name] }))}>{name} <span>{items.length}</span>{isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>
              <button type="button" onClick={() => clearGroup(name, items)} aria-label={`Clear ${name} notifications`}>Clear</button>
            </div>
            <AnimatePresence initial={false}>{!isCollapsed && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mls-notification-group-items">{items.map((notification) => <NotificationItem key={notification.id} notification={notification} actions={actions} />)}</motion.div>}</AnimatePresence>
          </section>;
        })}
        {!groups.length && <div className="mls-notification-empty"><Bell size={28} /><h2>{filter === "unread" ? "No unread notifications" : "No notifications"}</h2><p>Updates to your workspace will appear here.</p></div>}
      </div>
    </section>
  );
}
