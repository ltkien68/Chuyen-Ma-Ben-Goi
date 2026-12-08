"use client";

import { useEffect, useRef, useState } from "react";
import { btnGhost, btnPrimary } from "./ui";

const MAX_ZOOM = 4;

type View = { x: number; y: number; zoom: number }; // x, y: góc trên trái của ảnh so với khung (px)

/* Khung cắt ảnh bìa: kéo ảnh để chọn vùng, thanh trượt / lăn chuột / phím +- để phóng to.
   Ảnh luôn phủ kín khung nên không bao giờ lộ khoảng trống. Cắt bằng canvas ngay trên trình duyệt. */
export default function CoverCropper({
  file,
  onCancel,
  onDone,
  out = [900, 1200], // mặc định ảnh bìa 3:4, đủ nét cho banner mà file vẫn nhỏ
  title = "Cắt ảnh bìa",
  round = false, // khung tròn cho ảnh đại diện (ảnh xuất ra vẫn vuông)
}: {
  file: File;
  onCancel: () => void;
  onDone: (b: Blob) => void;
  out?: [number, number];
  title?: string;
  round?: boolean;
}) {
  const [OUT_W, OUT_H] = out;
  const wide = OUT_W > OUT_H; // ảnh ngang (banner) cần khung rộng mới căn được
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [src, setSrc] = useState<string>();
  const [size, setSize] = useState<{ w: number; h: number; W: number; H: number } | null>(null); // ảnh gốc + khung
  const [view, setView] = useState<View>({ x: 0, y: 0, zoom: 1 });
  const [error, setError] = useState<string>();
  const zoomNow = useRef(1);
  zoomNow.current = view.zoom;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Tỷ lệ phóng để ảnh vừa phủ kín khung (zoom = 1), nhân thêm zoom người dùng chọn.
  const scale = (zoom: number) => (size ? Math.max(size.W / size.w, size.H / size.h) * zoom : 1);

  function clamp(v: View): View {
    if (!size) return v;
    const s = scale(v.zoom);
    return {
      zoom: v.zoom,
      x: Math.min(0, Math.max(size.W - size.w * s, v.x)),
      y: Math.min(0, Math.max(size.H - size.h * s, v.y)),
    };
  }

  // Phóng quanh tâm khung để chỗ đang nhìn không bị trôi đi.
  function zoomTo(zoom: number) {
    if (!size) return;
    setView((v) => {
      const z = Math.min(MAX_ZOOM, Math.max(1, zoom));
      const k = scale(z) / scale(v.zoom);
      return clamp({ zoom: z, x: size.W / 2 - (size.W / 2 - v.x) * k, y: size.H / 2 - (size.H / 2 - v.y) * k });
    });
  }

  // Lăn chuột để phóng; cần listener không passive để chặn trang phía sau cuộn theo.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomTo(zoomNow.current * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [size]); // zoomTo cần kích thước mới nhất

  function onLoad() {
    const el = img.current!;
    const W = frame.current!.clientWidth;
    const H = frame.current!.clientHeight;
    const s = Math.max(W / el.naturalWidth, H / el.naturalHeight);
    setSize({ w: el.naturalWidth, h: el.naturalHeight, W, H });
    setView({ zoom: 1, x: (W - el.naturalWidth * s) / 2, y: (H - el.naturalHeight * s) / 2 }); // bắt đầu ở giữa
  }

  function crop() {
    if (!size) return;
    const s = scale(view.zoom);
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    // Vùng ảnh gốc nằm trong khung -> vẽ đầy canvas cỡ `out`.
    ctx.drawImage(img.current!, -view.x / s, -view.y / s, size.W / s, size.H / s, 0, 0, OUT_W, OUT_H);
    canvas.toBlob((b) => (b ? onDone(b) : setError("Không cắt được ảnh này.")), "image/webp", 0.85);
  }

  const s = scale(view.zoom);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4 backdrop-blur-md transition-opacity duration-200 ease-out starting:opacity-0"
    >
      <div className={`w-full ${wide ? "max-w-2xl" : "max-w-sm"} rounded-xl border border-tide bg-abyss p-5 shadow-2xl shadow-black transition-[opacity,scale] duration-200 ease-out starting:scale-95 starting:opacity-0`}>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs text-fog">Kéo ảnh để chọn phần giữ lại. Lăn chuột hoặc dùng thanh trượt để phóng to.</p>

        <div
          ref={frame}
          tabIndex={0}
          aria-label="Vùng cắt ảnh. Phím mũi tên để di chuyển, phím + và - để phóng to, thu nhỏ."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d) setView((v) => clamp({ ...v, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
            if (step) {
              e.preventDefault();
              setView((v) => clamp({ ...v, x: v.x + step[0], y: v.y + step[1] }));
            } else if (e.key === "+" || e.key === "=") zoomTo(view.zoom * 1.1);
            else if (e.key === "-") zoomTo(view.zoom / 1.1);
          }}
          className={`relative mx-auto mt-4 ${wide ? "w-full" : "w-[min(16rem,70vw)]"} cursor-grab touch-none overflow-hidden bg-ink outline-offset-4 select-none active:cursor-grabbing ${round ? "rounded-full" : "rounded-lg"}`}
          style={{ aspectRatio: `${OUT_W} / ${OUT_H}` }}
        >
          {src && (
            <img
              ref={img}
              src={src}
              alt=""
              draggable={false}
              onLoad={onLoad}
              onError={() => setError("Không đọc được ảnh này. Thử ảnh JPG, PNG hoặc WebP khác.")}
              className="absolute left-0 top-0 max-w-none origin-top-left"
              style={size ? { width: size.w * s, height: size.h * s, transform: `translate(${view.x}px, ${view.y}px)` } : { opacity: 0 }}
            />
          )}
          {/* Lưới 3x3 mờ để căn bố cục */}
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ring-1 ring-inset ring-bone/30 ${round ? "rounded-full" : "rounded-lg"}`}>
            {["left-1/3", "left-2/3"].map((c) => <span key={c} className={`absolute inset-y-0 ${c} w-px bg-bone/20`} />)}
            {["top-1/3", "top-2/3"].map((c) => <span key={c} className={`absolute inset-x-0 ${c} h-px bg-bone/20`} />)}
          </div>
        </div>

        <label className="mt-4 flex items-center gap-3 text-xs text-fog">
          Thu nhỏ
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={view.zoom}
            onChange={(e) => zoomTo(Number(e.target.value))}
            aria-label="Phóng to"
            className="flex-1 accent-lantern"
          />
          Phóng to
        </label>

        {error && <p role="alert" className="mt-3 text-xs text-ember">{error}</p>}

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className={btnGhost}>Hủy</button>
          <button type="button" onClick={crop} disabled={!size} className={btnPrimary}>Dùng ảnh này</button>
        </div>
      </div>
    </div>
  );
}
