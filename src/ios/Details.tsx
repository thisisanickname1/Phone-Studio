import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  MoreHorizontal,
  Share,
  Heart,
  Phone,
  MessageCircle,
  Video,
  Folder,
  Search,
  Copy,
  Check,
} from "lucide-react";
import { RichText } from "../RichText";
import { ContactAvatar } from "../skins/shared";
import { resolveMedia, type Item } from "../schema";
export const nativeDetailApps = new Set([
  "notes",
  "photos",
  "contacts",
  "phone",
  "calendar",
  "files",
  "safari",
]);
export function NativeDetail({
  app,
  item,
  items,
  onSelect,
  back,
}: {
  app: string;
  item: Item;
  items?: Item[];
  onSelect?: (next: Item) => void;
  back: () => void;
}) {
  const [favorite, setFavorite] = useState(item.favorite),
    [copied, setCopied] = useState(false),
    [call, setCall] = useState(false),
    [dragX, setDragX] = useState(0);
  const swipeStart = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    setFavorite(item.favorite);
    setDragX(0);
  }, [item.id, item.favorite]);

  const photoList = useMemo(() => {
    if (app !== "photos" || !items?.length) return [item];
    return items.slice().sort((a, b) => a.time.localeCompare(b.time));
  }, [app, items, item]);

  const photoIndex = useMemo(
    () => photoList.findIndex((p) => p.id === item.id),
    [photoList, item.id],
  );

  const stepPhoto = (delta: number) => {
    if (app !== "photos" || !onSelect || photoIndex < 0) return;
    const nextIndex = photoIndex + delta;
    if (nextIndex >= 0 && nextIndex < photoList.length) {
      onSelect(photoList[nextIndex]);
    }
  };

  useEffect(() => {
    if (app !== "photos" || !onSelect || photoList.length < 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && photoIndex > 0) {
        onSelect(photoList[photoIndex - 1]);
      } else if (
        e.key === "ArrowRight" &&
        photoIndex >= 0 &&
        photoIndex < photoList.length - 1
      ) {
        onSelect(photoList[photoIndex + 1]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [app, onSelect, photoList, photoIndex]);

  const media = resolveMedia(item.media),
    name =
      app === "notes"
        ? "备忘录"
        : app === "contacts"
          ? "通讯录"
          : app === "photos"
            ? "所有照片"
            : app === "phone"
              ? "最近通话"
              : app === "calendar"
                ? "日历"
                : app === "files"
                  ? "浏览"
                  : "书签";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.body);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={"native-detail native-detail-" + app}>
      <header className="app-nav">
        <button aria-label="返回" onClick={back}>
          <ChevronLeft size={24} />
          {name}
        </button>
        <strong>{app === "photos" ? item.time.slice(0, 10) : ""}</strong>
        <button aria-label="更多操作" onClick={() => setCopied(!copied)}>
          <MoreHorizontal size={23} />
        </button>
      </header>
      {copied && (
        <div className="native-action-sheet">
          <button onClick={copy}>
            <Copy size={18} />
            复制文字
          </button>
          <button onClick={() => setCopied(false)}>取消</button>
        </div>
      )}
      {app === "photos" ? (
        <>
          <div
            className="native-photo-stage"
            onPointerDown={(e) => {
              if (photoList.length < 2) return;
              swipeStart.current = { x: e.clientX, y: e.clientY, active: true };
              e.currentTarget.setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!swipeStart.current.active) return;
              const dx = e.clientX - swipeStart.current.x;
              const dy = e.clientY - swipeStart.current.y;
              if (Math.abs(dx) > Math.abs(dy)) {
                const atEdge =
                  (dx > 0 && photoIndex <= 0) ||
                  (dx < 0 && photoIndex >= photoList.length - 1);
                setDragX(atEdge ? dx * 0.25 : dx);
              }
            }}
            onPointerUp={(e) => {
              if (!swipeStart.current.active) return;
              const dx = e.clientX - swipeStart.current.x;
              swipeStart.current.active = false;
              setDragX(0);
              if (dx < -45) stepPhoto(1);
              else if (dx > 45) stepPhoto(-1);
            }}
            onPointerCancel={() => {
              swipeStart.current.active = false;
              setDragX(0);
            }}
          >
            {media ? (
              <img
                src={media}
                alt={item.title}
                draggable={false}
                style={{
                  transform: dragX ? `translateX(${dragX}px)` : undefined,
                  transition: dragX ? "none" : "transform 0.2s ease-out",
                }}
              />
            ) : (
              <div className="native-photo-caption">
                <h2>{item.title}</h2>
                <p>{item.body}</p>
              </div>
            )}
          </div>
          <footer className="native-detail-toolbar">
            <button aria-label="分享照片说明" onClick={copy}>
              <Share />
            </button>
            <button
              aria-label="收藏照片"
              onClick={() => setFavorite(!favorite)}
            >
              <Heart fill={favorite ? "#007aff" : "none"} />
            </button>
            <span>{copied ? "已复制" : item.title}</span>
          </footer>
        </>
      ) : app === "contacts" || app === "phone" ? (
        <div className="native-detail-scroll">
          <div className="native-contact-hero">
            {app === "contacts" ? (
              <ContactAvatar name={item.title} />
            ) : (
              <span>{item.title.slice(0, 1)}</span>
            )}
            <h1>{item.title}</h1>
          </div>
          <div className="native-contact-actions">
            {[
              [MessageCircle, "信息"],
              [Phone, "呼叫"],
              [Video, "视频"],
            ].map(([Icon, label]) => {
              const Glyph = Icon as typeof Phone;
              return (
                <button key={String(label)} onClick={() => setCall(true)}>
                  <Glyph size={23} />
                  {String(label)}
                </button>
              );
            })}
          </div>
          <div className="native-detail-group">
            <small>手机</small>
            <p className="native-blue">{item.meta.phone || "未设置号码"}</p>
          </div>
          <div className="native-detail-group">
            <small>备注</small>
            <p>{item.body}</p>
          </div>
          {call && (
            <div className="native-detail-group">
              <p>作品内模拟 · {item.title}</p>
              <button onClick={() => setCall(false)}>结束</button>
            </div>
          )}
        </div>
      ) : app === "notes" ? (
        <>
          <div className="native-detail-scroll native-note-paper">
            <time>{item.time}</time>
            <h1>{item.title}</h1>
            <RichText value={item.richText} fallback={item.body} />
          </div>
          <footer className="native-detail-toolbar">
            <button aria-label="返回文件夹" onClick={back}>
              <Folder />
            </button>
            <span />
            <button aria-label="复制备忘录" onClick={copy}>
              {copied ? <Check /> : <Share />}
            </button>
          </footer>
        </>
      ) : app === "calendar" ? (
        <div className="native-detail-scroll native-event-paper">
          <h1>{item.title}</h1>
          <p>{item.time}</p>
          <div className="native-detail-group">
            <small>日程</small>
            <p>{item.body}</p>
          </div>
          {Object.entries(item.meta).map(([k, v]) => (
            <div className="native-detail-group" key={k}>
              <small>{k}</small>
              <p>{v}</p>
            </div>
          ))}
        </div>
      ) : app === "safari" ? (
        <>
          <div className="native-detail-scroll native-reader">
            <h1>{item.title}</h1>
            <RichText value={item.richText} fallback={item.body} />
          </div>
          <footer className="native-reader-address">
            <Search size={16} />
            <span>{item.meta.url || item.title}</span>
            <Share size={18} />
          </footer>
        </>
      ) : (
        <div className="native-detail-scroll native-file-preview">
          <Folder size={64} color="#007aff" />
          <h2>{item.title}</h2>
          <p>{item.body}</p>
          <small>{item.time}</small>
          <button onClick={copy}>复制内容</button>
        </div>
      )}
    </div>
  );
}
