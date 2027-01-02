export { WeatherSkin, HealthSkin } from "./CalibratedSystemApps";
import { AudioPlayer, useTrack } from "../audio";
import { useSkinState } from "../skinState";
import {
  Calendar,
  CalendarDays,
  Camera,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Folder,
  Globe,
  GraduationCap,
  Grid,
  Heart,
  Image,
  Inbox,
  LockKeyhole,
  Map as MapIcon,
  MapPin,
  Mic,
  Music,
  Navigation,
  Phone,
  Plus,
  Search,
  Send,
  ShoppingBag,
  SkipForward,
  Star,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { download } from "../io";
import { itemSchema, safeMedia, type Item } from "../schema";
import { daysUntilAnnualDate } from "../SystemNotifications";
import { SchoolNeighborhood } from "./SchoolNeighborhood";
import {
  Add,
  Avatar,
  ContactAvatar,
  Empty,
  groupItems,
  Header,
  Media,
  meta,
  Row,
  SearchBox,
  Tabs,
  useContent,
  type Props,
} from "./shared";
export function PhoneSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "最近通话");
  const [digits, setDigits] = useState(""),
    [call, setCall] = useState("");
  const list = tab === "收藏" ? items.filter((i) => i.favorite) : items;
  const contacts = p.contacts ?? {
    items: [],
    onItem: p.onItem,
    onAdd: p.onAdd,
  };
  return (
    <div
      className={`catalog-skin native-phone${tab === "通讯录" ? " native-contacts" : ""}`}
    >
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        {tab === "通讯录" ? (
          <ContactList {...contacts} owner={p.owner} creator={p.creator} />
        ) : tab === "拨号键盘" ? (
          <div className="dialer">
            <output>{digits || "输入号码"}</output>
            <div>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                (k) => (
                  <button key={k} onClick={() => setDigits((s) => s + k)}>
                    {k}
                    <small>
                      {
                        (
                          {
                            "2": "ABC",
                            "3": "DEF",
                            "4": "GHI",
                            "5": "JKL",
                            "6": "MNO",
                            "7": "PQRS",
                            "8": "TUV",
                            "9": "WXYZ",
                          } as Record<string, string>
                        )[k]
                      }
                    </small>
                  </button>
                ),
              )}
            </div>
            <button
              className="dial-call"
              disabled={!digits}
              aria-label="模拟拨号"
              onClick={() => {
                setCall(digits);
                const i = items.find((i) => meta(i, "number") === digits);
                if (i) p.onRead(i.id);
              }}
            >
              <Phone size={24} />
            </button>
            <button onClick={() => setDigits((s) => s.slice(0, -1))}>
              删除
            </button>
          </div>
        ) : (
          <>
            <SearchBox value={q} set={setQ} />
            {list.map((i) => (
              <button
                className={`call-row ${meta(i, "status") === "未接" ? "missed" : ""}`}
                key={i.id}
                onClick={() => p.onItem(i)}
              >
                <Phone size={17} />
                <span>
                  <strong>{i.title}</strong>
                  <small>
                    {meta(i, "number", i.sender)} ·{" "}
                    {meta(i, "status", "通话记录")}
                  </small>
                </span>
                <time>{i.time.slice(5, 10)}</time>
              </button>
            ))}
            <Empty items={list} />
          </>
        )}
      </div>
      <Tabs
        tabs={["收藏", "最近通话", "通讯录", "拨号键盘"]}
        value={tab}
        set={setTab}
        icons={[<Star />, <Clock />, <Users />, <Grid />]}
      />
      {call && (
        <div className="virtual-call">
          <small>虚拟通话</small>
          <Avatar name={call} />
          <h2>{call}</h2>
          <p>这是作品内的通话模拟</p>
          <button aria-label="挂断" onClick={() => setCall("")}>
            <Phone />
          </button>
        </div>
      )}
    </div>
  );
}
export function ContactsSkin(p: Props) {
  return (
    <div className="catalog-skin native-contacts">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>通讯录</h1>
        <ContactList {...p} />
      </div>
    </div>
  );
}
function ContactList(
  p: Pick<Props, "items" | "owner" | "creator" | "onItem" | "onAdd">,
) {
  const { q, setQ, items: results } = useContent(p, "所有联系人");
  const ownerCard = p.items.find((item) => item.id === "owner-card");
  const ownerName = ownerCard?.title || p.owner || "我的名片";
  const items = results.filter((item) => item !== ownerCard);
  return (
    <>
      <SearchBox value={q} set={setQ} />
      <button
        className="contact-self"
        onClick={() => {
          if (ownerCard) {
            p.onItem(ownerCard);
          } else if (p.creator) {
            p.onAdd();
          } else {
            p.onItem(
              itemSchema.parse({
                id: "owner-card",
                title: ownerName,
                body: "",
                sender: ownerName,
                time: "",
              }),
            );
          }
        }}
      >
        <ContactAvatar name={ownerName} />
        <span>
          <strong>{ownerName}</strong>
          <small>我的名片</small>
        </span>
      </button>
      {groupItems(items, "所有联系人").map((g) => (
        <section key={g}>
          <h4 className="native-section">{g}</h4>
          {items
            .filter((i) => (i.folder || "所有联系人") === g)
            .sort((a, b) => a.title.localeCompare(b.title, "zh-CN"))
            .map((i) => (
              <Row
                key={i.id}
                item={i}
                onItem={p.onItem}
                leading={<ContactAvatar name={i.title} />}
              />
            ))}
        </section>
      ))}
      <Empty items={items} />
    </>
  );
}
export function PhotosSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "图库");
  const sortedItems = items
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));
  const [album, setAlbum] = useState("");
  const list =
    tab === "收藏"
      ? sortedItems.filter((i) => i.favorite)
      : album
        ? sortedItems.filter((i) => (i.folder || "未分类") === album)
        : sortedItems;
  return (
    <div className="catalog-skin native-photos">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{album || tab}</h1>
        {tab === "相簿" && !album ? (
          <div className="album-grid">
            {groupItems(items, "未分类").map((g) => (
              <button key={g} onClick={() => setAlbum(g)}>
                <Media
                  item={items.find((i) => (i.folder || "未分类") === g)!}
                />
                <strong>{g}</strong>
                <small>
                  {items.filter((i) => (i.folder || "未分类") === g).length} 项
                </small>
              </button>
            ))}
          </div>
        ) : (
          <>
            <SearchBox value={q} set={setQ} />
            <div className="photo-mosaic">
              {list.map((i) => (
                <button
                  aria-label={`查看${i.title}`}
                  key={i.id}
                  onClick={() => p.onItem(i)}
                >
                  <Media item={i} />
                  {i.favorite && <Heart size={12} fill="white" />}
                </button>
              ))}
            </div>
            <p className="media-count">{list.length} 个项目</p>
          </>
        )}
        <Empty items={list} />
      </div>
      <Tabs
        tabs={["图库", "相簿", "收藏"]}
        value={tab}
        set={(t) => {
          setTab(t);
          setAlbum("");
        }}
        icons={[<Image />, <Folder />, <Heart />]}
      />
    </div>
  );
}
export function CameraSkin(p: Props) {
  const [mode, setMode] = useState("照片"),
    [index, setIndex] = useState(0);
  const frames = p.items.filter((i) =>
    mode === "视频" ? i.kind === "video" : i.kind !== "video",
  );
  const frame = frames[index % Math.max(frames.length, 1)];
  return (
    <div className="catalog-skin native-camera">
      <Header p={p} />
      <div className="camera-top">
        <span>闪光灯关闭</span>
        <span>{mode === "视频" ? "HD · 30" : "4:3"}</span>
      </div>
      <div className="camera-view">
        {frame ? <Media item={frame} /> : <p>未设置取景画面</p>}
        <div className="camera-grid" />
      </div>
      <div className="camera-mode">
        {["视频", "照片"].map((m) => (
          <button
            className={mode === m ? "selected" : ""}
            key={m}
            onClick={() => {
              setMode(m);
              setIndex(0);
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="camera-controls">
        <button
          aria-label="查看上一画面"
          disabled={!frames.length}
          onClick={() => setIndex((i) => (i + 1) % frames.length)}
        >
          <Image size={24} />
        </button>
        <button
          className="camera-shutter"
          aria-label={p.creator ? "编辑拍摄画面" : "查看拍摄内容"}
          disabled={!p.creator && !frame}
          onClick={() => (p.creator ? p.onAdd() : frame && p.onItem(frame))}
        >
          <span />
        </button>
        <button
          aria-label="切换取景画面"
          disabled={frames.length < 2}
          onClick={() => setIndex((i) => i + 1)}
        >
          <Camera size={24} />
        </button>
      </div>
      <small className="camera-caption">作者设置的虚构取景内容</small>
    </div>
  );
}
export function SafariSkin(p: Props) {
  const [q, setQ] = useState(""),
    [tab, setTab] = useState("书签");
  const items = p.items
    .filter((i) =>
      (i.title + i.body + meta(i, "url"))
        .toLowerCase()
        .includes(q.toLowerCase()),
    )
    .filter((i) =>
      tab === "书签"
        ? i.favorite || i.folder !== "历史记录"
        : i.folder === "历史记录",
    );
  return (
    <div className="catalog-skin native-safari">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        <div className="safari-favorites">
          {items.map((i) => (
            <button key={i.id} onClick={() => p.onItem(i)}>
              <span>
                <Globe size={28} />
              </span>
              <strong>{i.title}</strong>
              <small>{meta(i, "url")}</small>
            </button>
          ))}
        </div>
        <Empty items={items} label="没有匹配的虚构网页" />
      </div>
      <label className="safari-address">
        <LockKeyhole size={13} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索或输入虚构网址"
          aria-label="地址栏"
          onKeyDown={(e) => {
            if (e.key === "Enter" && items[0]) p.onItem(items[0]);
          }}
        />
        <Search size={16} />
      </label>
      <Tabs
        tabs={["书签", "历史记录"]}
        value={tab}
        set={setTab}
        icons={[<Globe />, <Clock />]}
      />
    </div>
  );
}
export function NotesSkin(p: Props) {
  const { q, setQ, items } = useContent(p, "备忘录");
  const [folder, setFolder] = useState<string | null>(null);
  const list = folder
    ? items.filter((i) => (i.folder || "备忘录") === folder)
    : items;
  return (
    <div className="catalog-skin native-notes">
      <Header p={p} />
      <div className="catalog-scroll">
        <button className="notes-back" onClick={() => setFolder(null)}>
          <Folder size={17} />
          文件夹
        </button>
        <h1>{folder || "所有备忘录"}</h1>
        <SearchBox value={q} set={setQ} />
        {!folder && (
          <div className="note-folders">
            {groupItems(items, "备忘录").map((g) => (
              <button key={g} onClick={() => setFolder(g)}>
                <Folder size={17} />
                {g}
                <small>
                  {items.filter((i) => (i.folder || "备忘录") === g).length}
                </small>
              </button>
            ))}
          </div>
        )}
        <div className="notes-list">
          {list.map((i) => (
            <button key={i.id} onClick={() => p.onItem(i)}>
              <strong>
                {i.password && <LockKeyhole size={12} />} {i.title}
              </strong>
              <p>
                <time>{i.time.slice(5, 10)}</time>{" "}
                {i.password ? "已锁定的备忘录" : i.body.split("\n")[0]}
              </p>
              <small>{i.folder}</small>
            </button>
          ))}
        </div>
        <Empty items={list} />
      </div>
      <div className="notes-footer">
        <span>{list.length} 则备忘录</span>
        <Add p={p} label="新建备忘录" />
      </div>
    </div>
  );
}
function parseIsoDate(value?: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return { year: 2026, month: 8, day: 1 };
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

export function CalendarSkin(p: Props) {
  const today = parseIsoDate(p.virtualDate);
  const [month, setMonth] = useState(today.month),
    [year, setYear] = useState(today.year),
    [day, setDay] = useState(today.day);
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const selectedDate = `${prefix}-${String(day).padStart(2, "0")}`;
  const todayDate = p.virtualDate ?? "";
  const list = p.items.filter((i) => i.time.startsWith(selectedDate));
  const move = (d: number) => {
    const date = new Date(Date.UTC(year, month + d, 1));
    setYear(date.getUTCFullYear());
    setMonth(date.getUTCMonth());
    setDay(1);
  };
  const jumpToday = () => {
    setYear(today.year);
    setMonth(today.month);
    setDay(today.day);
  };
  const countdown = p.lockCountdown;
  const countdownDays = countdown
    ? daysUntilAnnualDate(p.virtualDate, countdown.date)
    : null;
  const jumpCountdown = () => {
    if (!countdown) return;
    const match = /^(\d{2})-(\d{2})$/.exec(countdown.date);
    if (!match) return;
    const targetMonth = Number(match[1]) - 1;
    const targetDay = Number(match[2]);
    const currentUtc = Date.UTC(today.year, today.month, today.day);
    const sameYearUtc = Date.UTC(today.year, targetMonth, targetDay);
    setYear(sameYearUtc < currentUtc ? today.year + 1 : today.year);
    setMonth(targetMonth);
    setDay(targetDay);
  };
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay(),
    days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((first + days) / 7) * 7;
  const weeks = Array.from({ length: totalCells / 7 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const dayNumber = weekIndex * 7 + dayIndex - first + 1;
      return dayNumber >= 1 && dayNumber <= days ? dayNumber : null;
    }),
  );
  return (
    <div className="catalog-skin native-calendar">
      <header className="calendar-ios-header">
        {p.creator ? (
          <button
            type="button"
            className="calendar-back-btn"
            aria-label="返回"
            onClick={p.onBack}
          >
            <ChevronLeft size={21} />
          </button>
        ) : (
          <span className="calendar-header-spacer" aria-hidden="true" />
        )}
        <div className="calendar-month-switcher">
          <button type="button" aria-label="上个月" onClick={() => move(-1)}>
            <ChevronLeft size={17} />
          </button>
          <h2>
            {year}年{month + 1}月
          </h2>
          <button type="button" aria-label="下个月" onClick={() => move(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
        <div className="calendar-header-actions">
          <button
            type="button"
            aria-label="查看生日"
            onClick={countdown ? jumpCountdown : jumpToday}
          >
            <Search size={19} />
          </button>
          <button
            type="button"
            aria-label={p.creator ? "添加日程" : "回到今天"}
            onClick={p.creator ? p.onAdd : jumpToday}
          >
            <Plus size={21} />
          </button>
        </div>
      </header>
      <div className="catalog-scroll calendar-scroll">
        <div className="calendar-surface">
          <div className="calendar-weekdays" aria-hidden="true">
            {["日", "一", "二", "三", "四", "五", "六"].map((t) => (
              <small key={t}>{t}</small>
            ))}
          </div>
          <div className="calendar-grid">
            {weeks.map((week, weekIndex) => (
              <div className="calendar-week-row" key={weekIndex}>
                {week.map((dayNumber, colIndex) => {
                  if (dayNumber === null) {
                    return (
                      <span
                        key={`blank-${weekIndex}-${colIndex}`}
                        className="calendar-cell-blank"
                      />
                    );
                  }
                  const cellDate = `${prefix}-${String(dayNumber).padStart(2, "0")}`;
                  const hasEvent = p.items.some((x) =>
                    x.time.startsWith(cellDate),
                  );
                  const isWeekend = colIndex === 0 || colIndex === 6;
                  const isToday = cellDate === todayDate;
                  return (
                    <button
                      type="button"
                      className={[
                        "calendar-day-cell",
                        day === dayNumber ? "selected" : "",
                        isToday ? "is-today" : "",
                        isWeekend ? "is-weekend" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      key={dayNumber}
                      onClick={() => setDay(dayNumber)}
                    >
                      <span className="calendar-day-num">{dayNumber}</span>
                      {hasEvent && <i className="calendar-day-dot" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="calendar-agenda">
          {list.map((i) => (
            <button
              className="calendar-event"
              key={i.id}
              onClick={() => p.onItem(i)}
            >
              <span className="calendar-event-bar" aria-hidden="true" />
              <div className="calendar-event-copy">
                <strong>{i.title}</strong>
                {meta(i, "location", i.body) && (
                  <p>{meta(i, "location", i.body)}</p>
                )}
              </div>
              <time>
                {i.time === selectedDate ? "全天" : i.time.slice(-5)}
              </time>
            </button>
          ))}
          {list.length === 0 && (
            <div className="calendar-empty">
              {month + 1}月{day}日没有日程
            </div>
          )}
          {countdown && countdownDays !== null && (
            <button className="calendar-countdown" onClick={jumpCountdown}>
              <span className="calendar-countdown-bar" aria-hidden="true" />
              <div className="calendar-countdown-copy">
                <small>倒计时</small>
                <strong>{countdown.label}</strong>
              </div>
              <span className="calendar-countdown-pill">
                {countdownDays === 0 ? "就是今天" : `还有 ${countdownDays} 天`}
              </span>
            </button>
          )}
          <Add p={p} label="添加日程" />
        </div>
      </div>
      <nav className="calendar-bottom-bar" aria-label="日历导航">
        <button type="button" onClick={jumpToday}>
          <Calendar size={20} />
          <span>今天</span>
        </button>
        <button type="button" className="active" onClick={jumpToday}>
          <CalendarDays size={20} />
          <span>日历</span>
        </button>
        <button
          type="button"
          onClick={countdown ? jumpCountdown : () => move(1)}
        >
          <Inbox size={20} />
          <span>收件箱</span>
        </button>
      </nav>
    </div>
  );
}
export function MailSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "收件箱");
  const list = items.filter(
    (i) =>
      tab === "全部邮件" ||
      i.folder === tab ||
      (tab === "收件箱" &&
        (!i.folder || !["草稿", "已发送"].includes(i.folder))),
  );
  return (
    <div className="catalog-skin native-mail">
      <Header p={p} />
      <div className="mail-folders">
        {["收件箱", "草稿", "已发送", "全部邮件"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        <SearchBox value={q} set={setQ} />
        {list.map((i) => (
          <button
            className="mail-preview"
            key={i.id}
            onClick={() => p.onItem(i)}
          >
            <i className={!i.read ? "unread" : ""} />
            <div>
              <strong>{i.sender}</strong>
              <h3>{i.title}</h3>
              <p>{i.body}</p>
            </div>
            <time>{i.time.slice(5, 10)}</time>
          </button>
        ))}
        <Empty items={list} />
      </div>
      <footer className="mail-footer">
        <span>{list.length} 封邮件</span>
        <Add p={p} label="写邮件" />
      </footer>
    </div>
  );
}
function isWorldClock(item: Item) {
  return (
    item.folder === "世界时钟" || Boolean(item.meta.timeZone || item.meta.city)
  );
}
function worldClockDisplay(item: Item, storyTime: Date) {
  const fallback = {
    time: meta(item, "clock", item.time.slice(-5)),
    relative: "",
  };
  const timeZone = meta(item, "timeZone");
  if (!timeZone || !Number.isFinite(storyTime.getTime())) return fallback;
  try {
    const { year, month, day, hour, minute } = Object.fromEntries(
      new Intl.DateTimeFormat("zh-CN", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(storyTime)
        .map(({ type, value }) => [type, value]),
    );
    const cityWallTime = Date.parse(
      `${year.padStart(4, "0")}-${month}-${day}T${hour}:${minute}:00Z`,
    );
    if (!Number.isFinite(cityWallTime)) return fallback;
    const storyWallTime = storyTime.getTime() + 8 * 3_600_000;
    const dayDifference =
      Math.floor(cityWallTime / 86_400_000) -
      Math.floor(storyWallTime / 86_400_000);
    const offsetMinutes = (cityWallTime - storyWallTime) / 60_000;
    const minutes = Math.abs(offsetMinutes);
    const offset = `${offsetMinutes < 0 ? "-" : "+"}${Math.floor(minutes / 60)}小时${minutes % 60 ? `${minutes % 60}分` : ""}`;
    const dateLabel =
      dayDifference < 0 ? "昨天" : dayDifference > 0 ? "明天" : "今天";
    return { time: `${hour}:${minute}`, relative: `${dateLabel} ${offset}` };
  } catch {
    return fallback;
  }
}
export function ClockSkin(p: Props) {
  const { tab, setTab, items } = useContent(
    p,
    p.items.length && p.items.every(isWorldClock) ? "世界时钟" : "闹钟",
  );
  const worldClock = tab === "世界时钟";
  const list = items.filter((item) => isWorldClock(item) === worldClock);
  const storyTime = new Date(
    `${p.virtualDate ?? ""}T${p.virtualTime?.padStart(5, "0") ?? ""}:00+08:00`,
  );
  const [enabled, setEnabled] = useSkinState<string[]>(p, "alarms", []),
    [seconds, setSeconds] = useState(0),
    [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <div className="catalog-skin native-clock">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        {tab === "秒表" ? (
          <div className="stopwatch">
            <output>
              {String(Math.floor(seconds / 60)).padStart(2, "0")}:
              {String(seconds % 60).padStart(2, "0")}
            </output>
            <div>
              <button
                onClick={() => {
                  setSeconds(0);
                  setRunning(false);
                }}
              >
                复位
              </button>
              <button onClick={() => setRunning(!running)}>
                {running ? "暂停" : "开始"}
              </button>
            </div>
          </div>
        ) : worldClock ? (
          <div className="world-clock-list">
            {list.map((item) => {
              const { time, relative } = worldClockDisplay(item, storyTime);
              return (
                <button
                  className="world-clock-row"
                  key={item.id}
                  onClick={() => p.onItem(item)}
                >
                  <span>
                    {relative && <small>{relative}</small>}
                    <span className="world-clock-city">
                      {meta(item, "city", item.title)}
                    </span>
                  </span>
                  <time>{time}</time>
                </button>
              );
            })}
            <Empty items={list} label="暂无城市" />
          </div>
        ) : (
          <>
            {list.map((i) => (
              <div className="alarm-row" key={i.id}>
                <button onClick={() => p.onItem(i)}>
                  <time>{meta(i, "clock", i.time.slice(-5))}</time>
                  <small>{i.title}</small>
                </button>
                <button
                  role="switch"
                  aria-label={`闹钟${i.title}`}
                  aria-checked={enabled.includes(i.id)}
                  className={`native-switch ${enabled.includes(i.id) ? "on" : ""}`}
                  onClick={() =>
                    setEnabled(
                      enabled.includes(i.id)
                        ? enabled.filter((x) => x !== i.id)
                        : [...enabled, i.id],
                    )
                  }
                >
                  <span />
                </button>
              </div>
            ))}
            <Empty items={list} label="暂无闹钟" />
          </>
        )}
      </div>
      <Tabs
        tabs={["世界时钟", "闹钟", "秒表"]}
        value={tab}
        set={setTab}
        icons={[<Globe />, <Clock />, <Clock />]}
      />
    </div>
  );
}
export function RemindersSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "全部");
  const [checked, setChecked] = useSkinState<string[]>(p, "checked", []);
  const list =
    tab === "已完成"
      ? items.filter((i) => checked.includes(i.id))
      : items.filter((i) => !checked.includes(i.id));
  return (
    <div className="catalog-skin native-reminders">
      <Header p={p} />
      <div className="catalog-scroll">
        <SearchBox value={q} set={setQ} />
        <div className="reminder-categories">
          {["全部", "已完成"].map((t) => (
            <button key={t} onClick={() => setTab(t)}>
              <Calendar size={22} />
              <strong>
                {t === "全部" ? items.length - checked.length : checked.length}
              </strong>
              <span>{t}</span>
            </button>
          ))}
        </div>
        <h1>{tab}</h1>
        {list.map((i) => (
          <div className="reminder-row" key={i.id}>
            <button
              aria-label={`完成${i.title}`}
              role="checkbox"
              aria-checked={checked.includes(i.id)}
              onClick={() =>
                setChecked(
                  checked.includes(i.id)
                    ? checked.filter((x) => x !== i.id)
                    : [...checked, i.id],
                )
              }
            >
              <CheckCircle size={21} />
            </button>
            <button onClick={() => p.onItem(i)}>
              <strong>{i.title}</strong>
              <small>
                {i.time} · {i.folder}
              </small>
            </button>
          </div>
        ))}
        <Add p={p} label="新提醒事项" />
      </div>
    </div>
  );
}
export function FilesSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "最近项目");
  const [folder, setFolder] = useState("");
  const list = folder
    ? items.filter((i) => (i.folder || "我的iPhone") === folder)
    : items;
  return (
    <div className="catalog-skin native-files">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{folder || tab}</h1>
        <SearchBox value={q} set={setQ} />
        {tab === "浏览" && !folder ? (
          <div className="file-folders">
            {groupItems(items, "我的iPhone").map((g) => (
              <button key={g} onClick={() => setFolder(g)}>
                <Folder size={45} />
                <strong>{g}</strong>
              </button>
            ))}
          </div>
        ) : (
          <div className="file-grid">
            {list.map((i) => (
              <div key={i.id}>
                <button onClick={() => p.onItem(i)}>
                  {i.media ? <Media item={i} /> : <FileText size={49} />}
                  <strong>{i.title}</strong>
                  <small>
                    {meta(i, "extension", "文件")} ·{" "}
                    {meta(i, "size", i.time.slice(0, 10))}
                  </small>
                </button>
                <button
                  aria-label={`下载${i.title}文本`}
                  onClick={() =>
                    download(
                      new Blob([i.body], { type: "text/plain" }),
                      `${i.title}.txt`,
                    )
                  }
                >
                  <Download size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
        <Empty items={list} />
      </div>
      <Tabs
        tabs={["最近项目", "浏览"]}
        value={tab}
        set={(t) => {
          setTab(t);
          setFolder("");
        }}
        icons={[<Clock />, <Folder />]}
      />
    </div>
  );
}
export function MusicSkin(p: Props) {
  const { tab, setTab, items } = useContent(p, "资料库");
  const [song, setSong] = useTrack(p, items);
  return (
    <div className="catalog-skin native-music">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        {tab === "歌单" ? (
          <div className="music-albums">
            {groupItems(items, "我的音乐").map((g) => (
              <button
                key={g}
                onClick={() => {
                  const i = items.find((i) => (i.folder || "我的音乐") === g);
                  if (i) setSong(i);
                }}
              >
                <Music size={51} />
                <strong>{g}</strong>
              </button>
            ))}
          </div>
        ) : (
          items.map((i, n) => (
            <button
              className="music-track"
              key={i.id}
              onClick={() => {
                setSong(i);
              }}
            >
              <small>{n + 1}</small>
              <span>
                <strong>{i.title}</strong>
                <small>
                  {i.sender} · {meta(i, "album")}
                </small>
              </span>
              <span>{meta(i, "duration")}</span>
            </button>
          ))
        )}
        <Empty items={items} />
      </div>
      {song && (
        <div className="native-now-playing">
          <button onClick={() => p.onItem(song)}>
            <Music size={20} />
            {song.title}
          </button>
          {song.kind === "audio" && safeMedia(song.media) && (
            <AudioPlayer key={song.id} p={p} item={song} />
          )}
          <button onClick={() => p.onItem(song)}>查看歌曲内容</button>
          <button
            aria-label="下一首"
            onClick={() =>
              setSong(
                items[
                  (items.findIndex((i) => i.id === song.id) + 1) % items.length
                ],
              )
            }
          >
            <SkipForward size={18} />
          </button>
        </div>
      )}
      <Tabs
        tabs={["资料库", "歌单"]}
        value={tab}
        set={setTab}
        icons={[<Music />, <Folder />]}
      />
    </div>
  );
}
function mapCoordinate(
  value: string,
  fallback: number,
  min: number,
  max: number,
) {
  const coordinate = value.trim() ? Number(value) : fallback;
  return Math.max(
    min,
    Math.min(max, Number.isFinite(coordinate) ? coordinate : fallback),
  );
}

type MapCategory = "校园" | "美食" | "小卖部" | "地点";

function mapPlaceCategory(item: Item): MapCategory {
  if (
    item.folder === "我的位置" ||
    /一高|学校|中学|学院/.test(item.title)
  )
    return "校园";
  if (/面|粉|炸串|小吃|餐厅|饭|奶茶|烧烤/.test(item.title + item.body))
    return "美食";
  if (/小卖部|便利店|超市|商店/.test(item.title + item.body)) return "小卖部";
  return "地点";
}

function MapCategoryIcon({
  category,
  size = 16,
}: {
  category: MapCategory;
  size?: number;
}) {
  if (category === "校园") return <GraduationCap size={size} />;
  if (category === "美食") return <Utensils size={size} />;
  if (category === "小卖部") return <ShoppingBag size={size} />;
  return <MapPin size={size} />;
}

function mapPlaceDistance(item: Item, origin?: Item) {
  if (item.folder === "我的位置") return "当前位置";
  if (!origin) return "";
  const ox = Number(meta(origin, "x")),
    oy = Number(meta(origin, "y")),
    x = Number(meta(item, "x")),
    y = Number(meta(item, "y"));
  if (![ox, oy, x, y].every(Number.isFinite)) return "";
  const meters = Math.max(
    40,
    Math.round((Math.hypot(x - ox, y - oy) * 9.5) / 10) * 10,
  );
  return `${meters}米`;
}

function LocationMap({
  items,
  onItem,
  find = false,
  schoolNeighborhood = false,
  onBack,
  onRecenter,
}: {
  items: Item[];
  onItem: (i: Item) => void;
  find?: boolean;
  schoolNeighborhood?: boolean;
  onBack?: () => void;
  onRecenter?: () => void;
}) {
  return (
    <div
      className={`fiction-map ${find ? "find-map" : ""}`}
      role="group"
      aria-label={schoolNeighborhood ? "S城一高周边地图" : "原创虚构地图"}
    >
      {schoolNeighborhood ? (
        <SchoolNeighborhood />
      ) : (
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <rect width="300" height="300" fill="#e4e5d8" />
          {[35, 100, 190, 260].map((n) => (
            <path
              key={n}
              d={`M0 ${n} H300 M${n} 0 V300`}
              stroke="#fff"
              strokeWidth="11"
            />
          ))}
          <path
            d="M20 0 Q190 110 120 300"
            stroke="#b6d8df"
            strokeWidth="24"
            fill="none"
          />
          <rect x="205" y="112" width="42" height="65" rx="7" fill="#bdcfac" />
        </svg>
      )}
      {!find && onBack && (
        <button
          type="button"
          className="map-floating-back"
          aria-label="返回"
          onClick={onBack}
        >
          <ChevronLeft size={20} />
        </button>
      )}
      {!find && (
        <div className="map-floating-controls">
          <span aria-hidden="true">
            <MapIcon size={16} />
          </span>
          <span className="map-compass-btn" aria-hidden="true">
            <Send size={15} />
          </span>
          {onRecenter && (
            <button
              type="button"
              className="map-recenter-btn"
              aria-label="回到我的位置"
              onClick={onRecenter}
            >
              <Navigation size={15} />
            </button>
          )}
        </div>
      )}
      {items.map((i, n) => {
        const current = !find && i.folder === "我的位置";
        const category = mapPlaceCategory(i);
        const left = mapCoordinate(meta(i, "x"), 20 + ((n * 17) % 65), 8, 88);
        const top = mapCoordinate(meta(i, "y"), 25 + ((n * 13) % 50), 12, 82);
        return (
          <button
            key={i.id}
            aria-label={current ? `我的位置 ${i.title}` : `地图位置${i.title}`}
            className="map-pin"
            data-current={current || undefined}
            data-category={category}
            data-label-align={
              left < 23 ? "start" : left > 77 ? "end" : undefined
            }
            style={{ left: `${left}%`, top: `${top}%` }}
            onClick={() => onItem(i)}
          >
            <span className="map-pin-circle">
              {find ? (
                <Avatar name={i.title} />
              ) : (
                <MapCategoryIcon category={category} size={current ? 18 : 14} />
              )}
            </span>
            {current && !find && (
              <span className="map-pin-callout">
                <strong>{i.title}</strong>
                {schoolNeighborhood && <small>S City No. 1 High School</small>}
              </span>
            )}
            {current && !find && (
              <span className="map-user-dot" aria-hidden="true" />
            )}
            {!find && !current && (
              <span className="map-pin-label">{i.title}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
export function MapsSkin(p: Props) {
  const { q, setQ, items } = useContent(p, "地点");
  const [category, setCategory] = useState<"全部" | MapCategory>("全部");
  const schoolNeighborhood = p.items.some((i) => i.id === "maps-s-city-high");
  const origin = p.items.find((i) => i.folder === "我的位置");
  const categories = ["全部", "校园", "美食", "小卖部"] as const;
  const filtered =
    category === "全部"
      ? items
      : items.filter((i) => mapPlaceCategory(i) === category);
  return (
    <div className="catalog-skin native-maps">
      <LocationMap
        items={filtered}
        onItem={p.onItem}
        schoolNeighborhood={schoolNeighborhood}
        onBack={p.onBack}
        onRecenter={() => {
          setQ("");
          setCategory("全部");
        }}
      />
      <div className="map-sheet">
        <div className="map-sheet-grabber" aria-hidden="true" />
        <div className="map-search-field">
          <Search size={16} />
          <input
            aria-label="搜索地点"
            placeholder="搜索地点"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Mic size={16} className="map-search-mic" aria-hidden="true" />
        </div>
        {schoolNeighborhood && (
          <div className="map-filter-pills" role="group" aria-label="地点分类">
            {categories.map((entry) => (
              <button
                type="button"
                key={entry}
                className={category === entry ? "selected" : ""}
                onClick={() => setCategory(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        )}
        <div className="map-places">
          {filtered.map((i) => {
            const placeCategory = mapPlaceCategory(i);
            const distance = mapPlaceDistance(i, origin);
            const isCurrent = i.folder === "我的位置";
            return (
              <button
                key={i.id}
                className="map-place-row"
                onClick={() => p.onItem(i)}
              >
                <span
                  className="map-place-badge"
                  data-category={placeCategory}
                  aria-hidden="true"
                >
                  <MapCategoryIcon category={placeCategory} size={15} />
                </span>
                <span className="map-place-copy">
                  <strong>{i.title}</strong>
                  <small>{i.body}</small>
                </span>
                {distance && (
                  <span className="map-place-dist">
                    {isCurrent ? (
                      <>
                        <span>当前位置</span>
                        <small>50米</small>
                      </>
                    ) : (
                      distance
                    )}
                  </span>
                )}
              </button>
            );
          })}
          <Empty items={filtered} label="没有匹配的地点" />
        </div>
      </div>
    </div>
  );
}
export function WalletSkin(p: Props) {
  const [selected, setSelected] = useState("");
  const cards = p.items.filter((i) => i.folder !== "交易"),
    transactions = p.items.filter((i) => i.folder === "交易");
  return (
    <div className="catalog-skin native-wallet">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>钱包</h1>
        <div className="wallet-stack">
          {cards.map((i, n) => (
            <button
              key={i.id}
              className={selected === i.id ? "selected" : ""}
              style={{
                background: ["#252d38", "#716456", "#4a655d", "#735e6b"][n % 4],
              }}
              onClick={() => {
                setSelected(i.id);
                p.onItem(i);
              }}
            >
              <strong>{i.title}</strong>
              <span>{meta(i, "number", "••••")}</span>
              <small>{meta(i, "amount", i.sender)}</small>
            </button>
          ))}
        </div>
        <h4 className="native-section">交易记录</h4>
        {transactions.map((i) => (
          <Row key={i.id} item={i} onItem={p.onItem} leading={<Wallet />}>
            <strong>{meta(i, "amount")}</strong>
          </Row>
        ))}
        <Empty items={p.items} />
      </div>
    </div>
  );
}
export function FindSkin(p: Props) {
  const { tab, setTab, items } = useContent(p, "设备");
  const list = items.filter((i) =>
    tab === "设备" ? i.folder !== "人物" : i.folder === "人物",
  );
  return (
    <div className="catalog-skin native-find">
      <Header p={p} />
      <LocationMap items={list} onItem={p.onItem} find />
      <div className="find-sheet">
        <h2>{tab}</h2>
        {list.map((i) => (
          <Row
            key={i.id}
            item={i}
            onItem={p.onItem}
            leading={<Avatar name={i.title} />}
          >
            {meta(i, "status", "位置记录")}
          </Row>
        ))}
        <Empty items={list} />
      </div>
      <Tabs
        tabs={["人物", "设备"]}
        value={tab}
        set={setTab}
        icons={[<Users />, <MapPin />]}
      />
    </div>
  );
}
