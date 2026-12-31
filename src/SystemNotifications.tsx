import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { AppArtwork } from "./AppArtwork";
import type { Work } from "./schema";
export function daysUntilAnnualDate(
  currentDate: string | undefined,
  monthDay: string,
): number | null {
  const currentMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(currentDate ?? "");
  const targetMatch = /^(\d{2})-(\d{2})$/.exec(monthDay);
  if (!currentMatch || !targetMatch) return null;
  const year = Number(currentMatch[1]);
  const month = Number(currentMatch[2]);
  const day = Number(currentMatch[3]);
  const targetMonth = Number(targetMatch[1]);
  const targetDay = Number(targetMatch[2]);
  const currentUtc = Date.UTC(year, month - 1, day);
  let targetUtc = Date.UTC(year, targetMonth - 1, targetDay);
  if (targetUtc < currentUtc) {
    targetUtc = Date.UTC(year + 1, targetMonth - 1, targetDay);
  }
  return Math.round((targetUtc - currentUtc) / 86_400_000);
}
export function formatLockCountdown(
  countdown: Work["phone"]["lockCountdown"],
  currentDate: string | undefined,
): string | null {
  if (!countdown) return null;
  const days = daysUntilAnnualDate(currentDate, countdown.date);
  if (days === null) return null;
  const app = countdown.app || "日历";
  if (days === 0) return `${app}: 今天是 ${countdown.label}`;
  return `${app}: 距离 ${countdown.label} 还有 ${days} 天`;
}
export function notificationContent(text: string, apps: Work["apps"]) {
  const separator = text.search(/[:：]/);
  const sender = separator > 0 ? text.slice(0, separator) : "信息";
  const app = apps.find((a) => a.name === sender);
  return {
    title: sender,
    body: separator > 0 ? text.slice(separator + 1).trim() : text,
    appId: app?.id ?? "messages",
  };
}
export function SystemNotifications({
  notices,
  apps,
  date,
  onOpen,
  onDismiss,
  compact = false,
}: {
  notices: string[];
  apps: Work["apps"];
  date?: string;
  onOpen: () => void;
  onDismiss: (index: number) => void;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const entries = notices.map((text, index) => ({ text, index })).reverse();
  const shown = compact && !expanded ? entries.slice(0, 1) : entries;
  return (
    <div
      className={
        "device-notices " +
        (compact && !expanded && notices.length > 1 ? "notice-stacked" : "")
      }
    >
      <div className="notice-cards">
        {shown.map(({ text, index }) => {
          const n = notificationContent(text, apps);
          return (
            <motion.div
              layout
              className="device-notice"
              key={text + "::" + index}
              initial={{ opacity: 0, y: 35, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) onDismiss(index);
              }}
            >
              <button className="notice-open" onClick={onOpen}>
                <span className="notice-app-art">
                  <AppArtwork id={n.appId} date={date} />
                </span>
                <span className="notice-copy">
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                </span>
                <time>现在</time>
              </button>
              {!compact && (
                <button
                  className="notice-remove"
                  aria-label="清除通知"
                  onClick={() => onDismiss(index)}
                >
                  <X size={15} />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
      {compact && notices.length > 1 && (
        <button
          className="notice-expand"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "收起" : notices.length + " 条通知"}
        </button>
      )}
    </div>
  );
}
