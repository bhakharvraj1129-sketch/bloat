import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, useMotionValue, animate } from "motion/react";
import { X } from "lucide-react";
import { Button, tween, useProto } from "./ui";

/**
 * A bottom sheet. Close (X, Escape, tapping outside or swiping down) with unsaved input always asks first;
 * a swipe that would lose input springs back and shows the question instead of closing (PROPOSED: today the
 * app blocks the swipe silently). While a save is on its way the sheet cannot be closed at all.
 * With reduce motion it appears and leaves at once.
 */
export function Sheet({ open, onClose, title, dirty, locked, children, footer }: {
  open: boolean; onClose: () => void; title: string; dirty: boolean; locked: boolean; children: ReactNode; footer: ReactNode;
}) {
  const { reduce } = useProto();
  const [confirming, setConfirming] = useState(false);
  const controls = useDragControls();
  const y = useMotionValue(0);
  const ref = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const request = () => {
    if (locked) return;
    if (dirty && !confirming) { setConfirming(true); return; }
    setConfirming(false);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    y.set(0);
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), reduce ? 0 : 60);
    return () => { clearTimeout(t); opener.current?.focus?.(); };
  }, [open, reduce, y]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="ov" className="overlay" onClick={request} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tween(reduce)} />
          <motion.div key="sh" ref={ref} role="dialog" aria-modal="true" aria-labelledby="sheet-title" className="sheet" tabIndex={-1}
            style={{ y }}
            initial={reduce ? { opacity: 1, y: 0 } : { y: "100%" }} animate={{ y: 0 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: "100%" }} transition={tween(reduce)}
            drag={locked ? false : "y"} dragListener={false} dragControls={controls} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: dirty ? 0.35 : 0.9 }}
            onDragEnd={(_, info) => {
              const far = info.offset.y > 110 || info.velocity.y > 700;
              if (far && !dirty) { onClose(); return; }
              animate(y, 0, tween(reduce, 0.2));
              if (far && dirty) setConfirming(true);
            }}
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); request(); } }}>
            <div className="sheet-grab" onPointerDown={(e) => { if (!locked && !(e.target as HTMLElement).closest("button")) controls.start(e); }}>
              <div className="handle" aria-hidden />
              <div className="sheet-head">
                <h2 id="sheet-title" className="t-section" style={{ fontFamily: "var(--display)", fontWeight: 700 }}>{title}</h2>
                <Button variant="ghost" aria-label="Close" onClick={request} disabled={locked}><X size={22} aria-hidden /></Button>
              </div>
            </div>
            {confirming && (
              <div role="alert" className="confirm">
                <p className="t-strong">Close without saving?</p>
                <p className="t-cap">What you entered here hasn&apos;t been saved yet.</p>
                <Button variant="tonal" className="full" data-autofocus onClick={() => setConfirming(false)}>Keep editing</Button>
                <Button variant="danger" className="full" onClick={() => { setConfirming(false); onClose(); }}>Close without saving</Button>
              </div>
            )}
            <div className="sheet-body" hidden={confirming}>{children}</div>
            {!confirming && <div className="sheet-foot">{footer}</div>}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
