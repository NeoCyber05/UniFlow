"use client";

import "./ai-motion.css";

import { ExternalLink, Sparkles } from "lucide-react";
import { createContext, type Dispatch, type ReactNode, type SetStateAction, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { type AnswerSource, sourceIndexOf } from "@/lib/ai/assistant/chat-ui";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { AssistantMarkdown, MarkdownLinkContext } from "./assistant-markdown";
import { SourceIcon, sourceAppName } from "./source-icon";

type AnswerContextValue = {
  sources: AnswerSource[];
  /** Nguồn đang được trỏ tới (thẻ, ô "+N" hoặc chip): các phần liên quan cùng sáng lên. */
  lit: string[];
  setLit: Dispatch<SetStateAction<string[]>>;
  animate: boolean;
};

const AnswerContext = createContext<AnswerContextValue | null>(null);
const useAnswerContext = () => useContext(AnswerContext);

// Tối đa 4 thẻ nguồn trực tiếp trên lưới responsive; phần dư gom vào ô "+N".
const MAX_VISIBLE_SOURCES = 4;
const litCardClass = "border-violet-400/70 bg-violet-500/10 dark:border-violet-400/60 dark:bg-violet-500/15";

const SourcePreview = ({ source, index }: { source: AnswerSource; index: number }) => (
  <div className="space-y-1.5">
    <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className="grid size-5 shrink-0 place-items-center rounded-md bg-white shadow-xs ring-1 ring-black/5">
        <SourceIcon source={source} className="size-3.5" />
      </span>
      <span className="truncate font-medium">{sourceAppName(source)}</span>
      <span className="ml-auto tabular-nums">{index + 1}</span>
    </p>
    <p className="text-sm font-medium leading-snug text-foreground">{source.title}</p>
    {source.subtitle ? <p className="text-xs leading-snug text-muted-foreground">{source.subtitle}</p> : null}
    {source.href ? (
      <a href={source.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
        {tr("assistant.sources.open")}<ExternalLink aria-hidden="true" className="size-3" />
      </a>
    ) : null}
  </div>
);

/** Chip số nguồn trong câu trả lời: rê chuột, focus hoặc chạm để xem trước nguồn. */
const CitationChip = ({ index }: { index: number }) => {
  const context = useAnswerContext();
  const [open, setOpen] = useState(false);
  const pointer = useRef("");
  const closeTimer = useRef<number | undefined>(undefined);
  const source = context?.sources[index];
  if (!context || !source) return null;

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
    context.setLit([source.id]);
  };
  const unlight = () => context.setLit((current) => (current.length === 1 && current[0] === source.id ? [] : current));
  const hide = () => {
    closeTimer.current = window.setTimeout(() => { setOpen(false); unlight(); }, 120);
  };
  const active = context.lit.includes(source.id);

  return (
    <Popover open={open} onOpenChange={(value) => { setOpen(value); if (!value) unlight(); }}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={tr("assistant.sources.citation", { index: index + 1, title: source.title })}
          onPointerDown={(event) => { pointer.current = event.pointerType; }}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") show(); }}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") hide(); }}
          onFocus={() => context.setLit([source.id])}
          onBlur={unlight}
          onClick={(event) => {
            if (pointer.current === "mouse") event.preventDefault();
            pointer.current = "";
          }}
          className={cn(
            "mx-0.5 inline-grid h-[18px] min-w-[18px] cursor-pointer place-items-center rounded-[5px] bg-muted px-1 align-[1px] text-[11px] font-semibold tabular-nums text-muted-foreground transition-all hover:bg-violet-500/15 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-ring active:scale-95 dark:hover:text-violet-300",
            active && "bg-violet-600 text-white hover:bg-violet-600 hover:text-white dark:bg-violet-500 dark:text-white",
            context.animate && "ai-pop",
          )}
        >
          {index + 1}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-72 rounded-xl p-3 shadow-lg"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") show(); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") hide(); }}
      >
        <SourcePreview source={source} index={index} />
      </PopoverContent>
    </Popover>
  );
};

const SourceCard = ({ source, index }: { source: AnswerSource; index: number }) => {
  const context = useAnswerContext()!;
  const active = context.lit.includes(source.id);
  const on = () => context.setLit([source.id]);
  const off = () => context.setLit((current) => (current.length === 1 && current[0] === source.id ? [] : current));
  const toggle = () => context.setLit((current) => (current.length === 1 && current[0] === source.id ? [] : [source.id]));

  const body = (
    <>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="grid size-5 shrink-0 place-items-center rounded-md bg-white shadow-xs ring-1 ring-black/5">
          <SourceIcon source={source} className="size-3.5" />
        </span>
        <span className="min-w-0 truncate">{sourceAppName(source)}</span>
        <span className="ml-auto pl-1 tabular-nums">{index + 1}</span>
      </span>
      <span className="line-clamp-2 text-[13px] leading-snug text-foreground">
        {active && source.subtitle ? source.subtitle : source.title}
      </span>
    </>
  );
  const classes = cn(
    "grid h-full w-full content-start gap-1.5 rounded-[10px] border border-border/80 bg-muted/40 p-2.5 text-left transition-all hover:border-foreground/20 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.985]",
    active && litCardClass,
    context.animate && "ai-pop",
  );
  const style = context.animate ? { animationDelay: `${index * 60}ms` } : undefined;

  return (
    <li className="min-w-0">
      {source.href ? (
        <a
          href={source.href}
          target="_blank"
          rel="noreferrer"
          className={classes}
          style={style}
          onMouseEnter={on}
          onMouseLeave={off}
          onFocus={on}
          onBlur={off}
        >
          {body}
        </a>
      ) : (
        <button
          type="button"
          aria-pressed={active}
          className={classes}
          style={style}
          onMouseEnter={on}
          onMouseLeave={off}
          onFocus={on}
          onBlur={off}
          onClick={toggle}
        >
          {body}
        </button>
      )}
    </li>
  );
};

const MoreTile = ({ from }: { from: number }) => {
  const context = useAnswerContext()!;
  const rest = context.sources.slice(from);
  const ids = rest.map((source) => source.id);
  const active = context.lit.some((id) => ids.includes(id));

  return (
    <li className="min-w-0">
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={tr("assistant.sources.moreAria", { count: rest.length })}
            onMouseEnter={() => context.setLit(ids)}
            onMouseLeave={() => context.setLit([])}
            className={cn(
              "flex h-full min-h-[68px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-border/80 bg-muted/40 px-2.5 text-xs transition-all hover:border-foreground/20 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.985]",
              active && litCardClass,
              context.animate && "ai-pop",
            )}
            style={context.animate ? { animationDelay: `${from * 60}ms` } : undefined}
          >
            <span aria-hidden="true" className="flex -space-x-1">
              {rest.slice(0, 3).map((source) => (
                <span key={source.id} className="grid size-5 place-items-center rounded-full bg-white shadow-xs ring-1 ring-border">
                  <SourceIcon source={source} className="size-3" />
                </span>
              ))}
            </span>
            <span className="font-semibold tabular-nums text-foreground">+{rest.length}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72 gap-0 rounded-xl p-1.5 shadow-lg">
          {rest.map((source, offset) => {
            const row = (
              <>
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-white shadow-xs ring-1 ring-black/5">
                  <SourceIcon source={source} className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate">{source.title}</span>
                <span className="tabular-nums text-muted-foreground">{from + offset + 1}</span>
              </>
            );
            const rowClass = "flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-muted";
            return source.href
              ? <a key={source.id} href={source.href} target="_blank" rel="noreferrer" className={rowClass}>{row}</a>
              : <div key={source.id} className={rowClass}>{row}</div>;
          })}
        </PopoverContent>
      </Popover>
    </li>
  );
};

const SourceGrid = ({ reading }: { reading: boolean }) => {
  const { sources } = useAnswerContext()!;
  const count = sources.length;
  const hasOverflow = count > MAX_VISIBLE_SOURCES;
  const visible = hasOverflow ? sources.slice(0, MAX_VISIBLE_SOURCES - 1) : sources;

  return (
    <section aria-label={tr(reading ? "assistant.sources.reading" : "assistant.sources.count", { count })} className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        {tr(reading ? "assistant.sources.reading" : "assistant.sources.count", { count })}
      </p>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(122px,1fr))]">
        {visible.map((source, index) => (
          <SourceCard key={source.id} source={source} index={index} />
        ))}
        {hasOverflow ? <MoreTile from={MAX_VISIBLE_SOURCES - 1} /> : null}
      </ol>
    </section>
  );
};

/** Khối giữ chiều cao cũ rồi trượt tới chiều cao mới khi nội dung lớn dần. */
const GlideHeight = ({ active, children }: { active: boolean; children: ReactNode }) => {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const element = inner.current;
    if (!active || !element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [active]);
  return (
    <div className="ai-autoheight overflow-hidden" style={active && height !== undefined ? { height } : undefined}>
      <div ref={inner}>{children}</div>
    </div>
  );
};

/**
 * Thẻ câu trả lời AI (chuyển thể từ reference AI Answer): lưới thẻ nguồn có preview khi hover/focus,
 * nhãn Answer có icon Sparkles, văn bản stream kèm chip trích dẫn đồng bộ với thẻ nguồn,
 * và slot đặt thanh thao tác (Copy/Regenerate/Feedback) + gợi ý hỏi tiếp.
 */
export const AiAnswer = ({
  text,
  sources,
  streaming,
  reading,
  actions,
  footer,
}: {
  text: string;
  sources: AnswerSource[];
  /** Câu trả lời đang stream: chữ hiện dần, có chấm nhấp nháy ở cuối. */
  streaming: boolean;
  /** Còn đang đọc nguồn (chưa viết câu trả lời). */
  reading: boolean;
  /** Thanh thao tác (copy, regenerate, feedback). */
  actions?: ReactNode;
  /** Gợi ý hỏi tiếp bên dưới đường kẻ mờ. */
  footer?: ReactNode;
}) => {
  const [lit, setLit] = useState<string[]>([]);
  const value = useMemo(() => ({ sources, lit, setLit, animate: streaming }), [sources, lit, streaming]);

  // Liên kết tới một nguồn đã đọc: chữ thường + chip số nguồn tương tác.
  const renderLink = useCallback((href: string | undefined, children: ReactNode) => {
    const index = sourceIndexOf(sources, href);
    if (index < 0) return null;
    const label = typeof children === "string" ? children : null;
    const cut = label ? label.trimEnd().lastIndexOf(" ") + 1 : 0;
    return label
      ? <>{label.slice(0, cut)}<span className="whitespace-nowrap">{label.slice(cut)}<CitationChip index={index} /></span></>
      : <><span>{children}</span><CitationChip index={index} /></>;
  }, [sources]);

  return (
    <AnswerContext.Provider value={value}>
      <MarkdownLinkContext.Provider value={renderLink}>
        <article className="grid w-full max-w-[660px] gap-3.5 rounded-2xl border border-border/80 bg-card/90 p-4 shadow-xs backdrop-blur-sm sm:p-5">
          {sources.length > 0 ? <SourceGrid reading={reading} /> : null}
          {text ? (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400">
                <Sparkles aria-hidden="true" className="size-3.5" />
                {tr("assistant.answerLabel")}
              </p>
              <GlideHeight active={streaming}>
                <AssistantMarkdown text={text} streaming={streaming} />
              </GlideHeight>
            </div>
          ) : null}
          {actions}
          {footer}
        </article>
      </MarkdownLinkContext.Provider>
    </AnswerContext.Provider>
  );
};
