"use client";

import { useRef, type DragEvent, type MouseEvent, type PointerEvent } from "react";

/** Leave touch, trackpad and keyboard scrolling native. Add drag-to-scroll for a mouse. */
export function useDateRail() {
  const drag = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);

  return {
    onPointerDown(event: PointerEvent<HTMLOListElement>) {
      ignoreClick.current = false;
      if (event.pointerType === "mouse" && event.button === 0 && event.currentTarget.scrollWidth > event.currentTarget.clientWidth) {
        drag.current = { pointer: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
      }
    },
    onPointerMove(event: PointerEvent<HTMLOListElement>) {
      const active = drag.current;
      if (!active || active.pointer !== event.pointerId || event.buttons !== 1) return;
      const delta = event.clientX - active.x;
      if (!active.moved && Math.abs(delta) < 6) return;
      if (!active.moved) {
        active.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.dragging = "true";
      }
      event.currentTarget.scrollLeft = active.scroll - delta;
      event.preventDefault();
    },
    onPointerUp(event: PointerEvent<HTMLOListElement>) {
      ignoreClick.current = drag.current?.moved === true;
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
    },
    onLostPointerCapture(event: PointerEvent<HTMLOListElement>) {
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
    },
    onPointerCancel(event: PointerEvent<HTMLOListElement>) {
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
    },
    onClickCapture(event: MouseEvent<HTMLOListElement>) {
      if (!ignoreClick.current || event.detail === 0) return;
      ignoreClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onDragStart(event: DragEvent<HTMLOListElement>) { event.preventDefault(); },
  };
}
