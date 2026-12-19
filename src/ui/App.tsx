import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { isQueueConfigured, queueRequest } from "../lib/queue";
import type { QueueEntry } from "../lib/queue";

type PageId = "home" | "documents" | "images" | "queue" | "github";
type PrintPreview = { title: string; html: string };
type IconName = "home" | "file" | "image" | "users" | "github" | "arrow" | "check" | "sparkles" | "clock" | "lock" | "upload" | "download" | "refresh" | "plus" | "chevron";

const navigation: { id: PageId; label: string; icon: IconName }[] = [
  { id: "home", label: "Tổng quan", icon: "home" },
  { id: "documents", label: "Tài liệu & PDF", icon: "file" },
  { id: "images", label: "Phòng ảnh", icon: "image" },
  { id: "queue", label: "Gọi số gia đình", icon: "users" },
  { id: "github", label: "Tạo trang từ GitHub", icon: "github" },
];

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-7 0C5.27.65 4.09 1 4.09 1A5.07 5.07 0 0 0 4 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 8 18.13V22" /></>,
    arrow: <><path d="M5 12h14M12 5l7 7-7 7" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM19 14l1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M20 16.5v2A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-2" /></>,
    download: <><path d="M12 4v12m-5-5 5 5 5-5" /><path d="M4 20h16" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function App() {
  const [page, setPage] = useState<PageId>("home");
  const current = navigation.find((item) => item.id === page)!;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">B<span>+</span></div>
          <div><strong>Bắp Tuyền Nhi</strong><small>KHÔNG GIAN GIA ĐÌNH</small></div>
        </div>
        <div className="nav-caption">KHÔNG GIAN CỦA BẠN</div>
        <nav className="side-nav" aria-label="Điều hướng chính">
          {navigation.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
            <Icon name={item.icon} size={19} /><span>{item.label}</span>{item.id === "github" && <span className="nav-soon">SAU</span>}
          </button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><div className="privacy-icon"><Icon name="lock" size={17} /></div><div><strong>Riêng tư là ưu tiên</strong><p>Tài liệu và ảnh được xử lý ngay trên thiết bị của bạn.</p></div></div>
          <div className="sidebar-footer"><span className="status-dot" />Không gian gia đình <span>v1.0</span></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Không gian gia đình</span><Icon name="chevron" size={15} /><strong>{current.label}</strong></div>
          <div className="topbar-right"><span className="secure-label"><Icon name="lock" size={15} /> Xử lý riêng tư</span><div className="avatar">BT</div></div>
        </header>
        {page === "home" && <HomePage onNavigate={setPage} />}
        {page === "documents" && <DocumentsPage />}
        {page === "images" && <ImagesPage />}
        {page === "queue" && <QueuePage />}
        {page === "github" && <GithubPage />}
        <footer className="page-footer"><span>© 2026 Bắp Tuyền Nhi</span><span>Được thiết kế cho những điều giản dị mỗi ngày <span className="footer-heart">♥</span></span></footer>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function HomePage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const cards: { id: PageId; category: string; title: string; description: string; icon: IconName; color: string; action: string; tag?: string }[] = [
    { id: "documents", category: "TÀI LIỆU", title: "PDF & văn phòng", description: "Chuyển đổi tài liệu theo cách nhanh gọn, ngay trên trình duyệt.", icon: "file", color: "mint", action: "Mở công cụ" },
    { id: "images", category: "SÁNG TẠO", title: "Phòng ảnh gia đình", description: "Tạo ảnh ghép và thêm sắc màu cho những khoảnh khắc đẹp.", icon: "image", color: "peach", action: "Khám phá" },
    { id: "queue", category: "KẾT NỐI", title: "Gọi số thân thương", description: "Sắp xếp lượt chờ chung cho các thành viên trong nhà.", icon: "users", color: "lavender", action: "Vào hàng đợi" },
    { id: "github", category: "ĐANG ẤP Ủ", title: "Trang in từ GitHub", description: "Biến nội dung repository công khai thành trang in gọn đẹp.", icon: "github", color: "sand", action: "Tìm hiểu thêm", tag: "SẮP RA MẮT" },
  ];
  return <div className="content">
    <section className="welcome-banner">
      <div className="welcome-copy"><div className="welcome-kicker"><span className="sun-icon">✳</span> CHÀO MỪNG TRỞ VỀ</div><h1>Mỗi ngày nhẹ nhàng<br />hơn một chút <span>♡</span></h1><p>Một góc nhỏ với những công cụ hữu ích, được làm riêng cho gia đình mình.</p><button className="button button-light" onClick={() => onNavigate("documents")}>Khám phá công cụ <Icon name="arrow" size={17} /></button></div>
      <div className="welcome-art" aria-hidden="true"><div className="art-sun" /><div className="art-circle art-one" /><div className="art-circle art-two" /><div className="art-card"><div className="art-card-top"><span /><span /><span /></div><div className="art-card-image"><div className="art-hill hill-one" /><div className="art-hill hill-two" /><div className="art-star">✦</div></div><div className="art-card-lines"><i /><i /></div></div><div className="art-flower">✿</div><div className="art-sparkle spark-one">✦</div><div className="art-sparkle spark-two">✧</div></div>
    </section>
    <div className="section-title-row"><div><div className="eyebrow">BỘ CÔNG CỤ CỦA BẠN</div><h2>Bắt đầu từ đây</h2></div><span className="tools-count">04 tiện ích</span></div>
    <div className="tool-grid">{cards.map((card, index) => <button key={card.id} className={`tool-card ${card.color}`} onClick={() => onNavigate(card.id)}>
      <div className="tool-card-top"><div className={`tool-icon ${card.color}`}><Icon name={card.icon} size={21} /></div>{card.tag ? <span className="tag-soon">{card.tag}</span> : <span className="card-index">0{index + 1}</span>}</div>
      <div className="tool-category">{card.category}</div><h3>{card.title}</h3><p>{card.description}</p><div className="tool-card-link">{card.action}<Icon name="arrow" size={16} /></div>
    </button>)}</div>
    <section className="bottom-note"><div className="note-symbol"><Icon name="sparkles" size={20} /></div><div><strong>Một không gian nhỏ, nghĩ cho riêng nhà mình</strong><p>Công cụ luôn được làm theo hướng đơn giản, rõ ràng và tôn trọng sự riêng tư của bạn.</p></div><span className="note-decor">✿</span></section>
  </div>;
}

function DocumentsPage() {
  const [mode, setMode] = useState<"pdf-docx" | "pdf-xlsx" | "office-pdf">("pdf-docx");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [printPreview, setPrintPreview] = useState<PrintPreview | null>(null);
  const [printPreviewReady, setPrintPreviewReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const printFrameRef = useRef<HTMLIFrameElement>(null);
  const isPdf = mode !== "office-pdf";
  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0] ?? null;
    setFile(next);
    setMessage("");
    setError(false);
    setPrintPreview(null);
    setPrintPreviewReady(false);
    event.target.value = "";
  }
  async function startConversion() {
    if (!file) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      if (mode === "office-pdf") {
        const converter = await import("../lib/office-to-pdf");
        const preview = await converter.convertOfficeToPdf(file);
        setPrintPreview(preview);
        setPrintPreviewReady(false);
      } else if (mode === "pdf-docx") {
        const converter = await import("../lib/pdf-to-word");
        await converter.convertPdfToWord(file);
      } else {
        const converter = await import("../lib/pdf-to-excel");
        await converter.convertPdfToExcel(file);
      }
      setMessage(mode === "office-pdf"
        ? "Bản xem trước đã sẵn sàng. Kiểm tra nội dung rồi chọn “In / Lưu PDF”."
        : "Đã tạo tệp chuyển đổi và tải xuống thiết bị của bạn.");
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "Không thể chuyển đổi tệp này.");
    } finally {
      setBusy(false);
    }
  }
  function printPreviewDocument() {
    const printWindow = printFrameRef.current?.contentWindow;
    if (!printWindow) {
      setError(true);
      setMessage("Bản xem trước chưa sẵn sàng. Đóng rồi thử chuyển đổi lại.");
      return;
    }
    printWindow.focus();
    printWindow.print();
  }
  return <div className="content">
    <PageHeading eyebrow="TÀI LIỆU & NĂNG SUẤT" title="Tài liệu, thật gọn gàng." description="Chuyển đổi các định dạng phổ biến trực tiếp trên thiết bị của bạn." />
    <div className="document-layout">
      <section className="panel converter-panel">
        <div className="panel-heading"><div><span className="panel-number">01</span><h2>Chuyển đổi tài liệu</h2></div><span className="local-badge"><Icon name="lock" size={14} /> Xử lý tại máy</span></div>
        <div className="mode-tabs" role="tablist" aria-label="Chọn kiểu chuyển đổi">
          <button className={mode === "pdf-docx" ? "selected" : ""} disabled={busy} onClick={() => { setMode("pdf-docx"); setFile(null); setMessage(""); setError(false); setPrintPreview(null); setPrintPreviewReady(false); }}>PDF sang Word</button>
          <button className={mode === "pdf-xlsx" ? "selected" : ""} disabled={busy} onClick={() => { setMode("pdf-xlsx"); setFile(null); setMessage(""); setError(false); setPrintPreview(null); setPrintPreviewReady(false); }}>PDF sang Excel</button>
          <button className={mode === "office-pdf" ? "selected" : ""} disabled={busy} onClick={() => { setMode("office-pdf"); setFile(null); setMessage(""); setError(false); setPrintPreview(null); setPrintPreviewReady(false); }}>Word / Excel sang PDF</button>
        </div>
        <div className="conversion-flow"><div className="format-chip input-format"><span>{isPdf ? "PDF" : "DOCX / XLSX"}</span><small>TỆP GỐC</small></div><div className="flow-line"><span><Icon name="arrow" size={17} /></span></div><div className="format-chip output-format"><span>{mode === "pdf-docx" ? "DOCX" : mode === "pdf-xlsx" ? "XLSX" : "PDF"}</span><small>ĐẦU RA</small></div></div>
        <input ref={inputRef} className="visually-hidden" type="file" accept={isPdf ? ".pdf,application/pdf" : ".docx,.xlsx,.xls"} onChange={chooseFile} />
        <button className={`drop-zone ${file ? "has-file" : ""}`} onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dropped = event.dataTransfer.files[0]; if (dropped) { setFile(dropped); setMessage(""); } }}>
          <div className="drop-icon"><Icon name={file ? "check" : "upload"} size={22} /></div>{file ? <><strong>{file.name}</strong><span>{formatBytes(file.size)} · Nhấn để thay tệp khác</span></> : <><strong>Kéo thả tệp vào đây</strong><span>hoặc <em>chọn từ thiết bị</em> · tối đa 60 MB</span></>}
        </button>
        {message && <div className={`notice ${error ? "notice-error" : "notice-success"}`} role="status">{message}</div>}
        <button className="button button-primary convert-button" disabled={!file || busy} onClick={startConversion}>{busy ? <><span className="spinner" /> Đang xử lý…</> : <>Chuyển đổi ngay <Icon name="arrow" size={17} /></>}</button>
        <div className="fine-print"><Icon name="lock" size={14} /> Tệp của bạn được xử lý cục bộ, không tải lên máy chủ.</div>
      </section>
      <aside className="panel guidance-panel">
        <div className="guidance-icon"><Icon name="sparkles" size={21} /></div><h3>Đẹp theo cách thiết thực</h3><p>Công cụ ưu tiên giữ lại nội dung văn bản, dễ chỉnh sửa và phù hợp cho nhu cầu thường ngày.</p>
        <div className="guidance-divider" /><div className="guidance-label">LƯU Ý NHỎ</div>
        <ul className="guidance-list"><li><span>01</span><p>PDF scan hoặc ảnh chụp cần OCR, hiện chưa hỗ trợ nhận dạng chữ.</p></li><li><span>02</span><p>Bố cục, bảng biểu và kiểu chữ phức tạp có thể thay đổi khi chuyển đổi.</p></li><li><span>03</span><p>Tệp Excel nhiều sheet sẽ được gộp tuần tự khi xuất sang PDF.</p></li></ul>
        <div className="support-box"><span>☼</span><div><strong>Mẹo nhỏ</strong><p>Với PDF, hãy chọn tệp có thể bôi đen văn bản để có kết quả tốt hơn.</p></div></div>
      </aside>
    </div>
    <div className="privacy-strip"><span className="privacy-strip-icon"><Icon name="lock" size={17} /></span><div><strong>Riêng tư ngay từ thiết kế</strong><p>Tài liệu không rời khỏi trình duyệt của bạn trong quá trình xử lý.</p></div><span className="privacy-strip-check"><Icon name="check" size={18} /></span></div>
    {printPreview && <div className="print-modal-backdrop">
      <section className="print-modal" role="dialog" aria-modal="true" aria-labelledby="print-preview-title">
        <header className="print-modal-header"><div><div className="eyebrow">BẢN XEM TRƯỚC</div><h2 id="print-preview-title">{printPreview.title}</h2></div><button className="print-close" onClick={() => { setPrintPreview(null); setPrintPreviewReady(false); }} aria-label="Đóng bản xem trước">×</button></header>
        <iframe ref={printFrameRef} title={`Bản xem trước ${printPreview.title}`} srcDoc={printPreview.html} onLoad={() => setPrintPreviewReady(true)} />
        <footer className="print-modal-footer"><span>Kiểm tra nội dung, sau đó chọn “Lưu dưới dạng PDF” trong hộp thoại in.</span><button className="button button-primary" disabled={!printPreviewReady} onClick={printPreviewDocument}><Icon name="download" size={16} /> In / Lưu PDF</button></footer>
      </section>
    </div>}
  </div>;
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const filters = [
  { id: "original", label: "Gốc", css: "none", swatch: "swatch-original" },
  { id: "bright", label: "Trong trẻo", css: "brightness(1.08) saturate(1.15)", swatch: "swatch-bright" },
  { id: "warm", label: "Nắng ấm", css: "sepia(.2) saturate(1.2) brightness(1.04)", swatch: "swatch-warm" },
  { id: "soft", label: "Dịu nhẹ", css: "saturate(.8) contrast(.92) brightness(1.06)", swatch: "swatch-soft" },
  { id: "mono", label: "Đen trắng", css: "grayscale(1)", swatch: "swatch-mono" },
];

function ImagesPage() {
  const [images, setImages] = useState<string[]>([]);
  const [filterId, setFilterId] = useState("original");
  const [layout, setLayout] = useState<"single" | "collage">("single");
  const [notice, setNotice] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const filter = filters.find((item) => item.id === filterId)!;

  function loadImages(files: FileList | null) {
    if (!files) return;
    const supportedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    const selected = Array.from(files).filter((file) => supportedTypes.has(file.type));
    if (!selected.length) { setNotice("Hãy chọn một hoặc nhiều tệp ảnh hợp lệ."); return; }
    if (selected.length > 12) { setNotice("Mỗi lần có thể chọn tối đa 12 ảnh."); return; }
    if (selected.some((file) => file.size > 20 * 1024 * 1024)) { setNotice("Mỗi ảnh cần nhỏ hơn 20 MB để xử lý ổn định."); return; }
    setImages((previous) => {
      previous.forEach((url) => URL.revokeObjectURL(url));
      return selected.map((file) => URL.createObjectURL(file));
    });
    setNotice("");
  }

  async function renderCanvas() {
    const canvas = canvasRef.current;
    if (!canvas || !images.length) return;
    const loaded = await Promise.all(images.map((url) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Không thể đọc một trong các ảnh đã chọn."));
      image.src = url;
    })));
    if (loaded.some((image) => image.naturalWidth * image.naturalHeight > 30_000_000)) {
      throw new Error("Một ảnh vượt quá giới hạn 30 megapixel để xử lý ổn định.");
    }
    const collage = layout === "collage" && loaded.length > 1;
    const columns = collage ? (loaded.length > 2 ? 2 : loaded.length) : 1;
    const rows = collage ? Math.ceil(loaded.length / columns) : 1;
    const cellWidth = 1200;
    const cellHeight = collage ? 840 : Math.min(1400, Math.round(loaded[0].height * cellWidth / loaded[0].width));
    canvas.width = cellWidth;
    canvas.height = cellHeight * rows;
    const context = canvas.getContext("2d");
    if (!context) { setNotice("Trình duyệt không hỗ trợ xử lý ảnh."); return; }
    context.fillStyle = "#f4f4ed";
    context.fillRect(0, 0, canvas.width, canvas.height);
    loaded.forEach((image, index) => {
      const x = (index % columns) * (cellWidth / columns);
      const y = Math.floor(index / columns) * cellHeight;
      const width = cellWidth / columns;
      const targetHeight = collage ? cellHeight : canvas.height;
      const scale = Math.max(width / image.width, targetHeight / image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      context.save();
      context.filter = filter.css;
      context.beginPath();
      context.rect(x, y, width, targetHeight);
      context.clip();
      context.drawImage(image, x + (width - drawWidth) / 2, y + (targetHeight - drawHeight) / 2, drawWidth, drawHeight);
      context.restore();
    });
    setPreviewUrl(canvas.toDataURL("image/png"));
    setNotice("");
  }

  useEffect(() => {
    if (images.length) void renderCanvas().catch((reason: unknown) => {
      setNotice(reason instanceof Error ? reason.message : "Không thể xem trước ảnh.");
    });
  }, [images, filterId, layout]);

  async function downloadImage() {
    try {
      await renderCanvas();
      canvasRef.current?.toBlob((blob) => {
        if (!blob) { setNotice("Không thể tạo ảnh đầu ra."); return; }
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = layout === "collage" && images.length > 1 ? "anh-ghep-gia-dinh.png" : "anh-da-chinh.png";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Không thể xử lý ảnh.");
    }
  }

  return <div className="content">
    <PageHeading eyebrow="GÓC SÁNG TẠO" title="Lưu giữ những khoảnh khắc." description="Chỉnh ảnh và ghép những tấm hình thân thương thành một kỷ niệm mới." action={<button className="button button-primary" onClick={() => inputRef.current?.click()}><Icon name="plus" size={17} /> Thêm ảnh</button>} />
    <input ref={inputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => { loadImages(event.target.files); event.target.value = ""; }} />
    <div className="image-editor">
      <section className="image-stage">
        {images.length ? <div className="preview-wrap" onClick={() => inputRef.current?.click()}><img src={previewUrl || images[0]} alt={layout === "collage" && images.length > 1 ? "Ảnh ghép xem trước" : "Ảnh xem trước đã chọn"} /><div className="preview-overlay"><span><Icon name="upload" size={16} /> Thay ảnh</span></div></div> : <button className="image-empty" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); loadImages(event.dataTransfer.files); }}><div className="empty-art"><div className="empty-land" /><span>✿</span><span>✦</span></div><strong>Bắt đầu bằng một tấm ảnh</strong><p>Kéo ảnh vào đây hoặc chọn từ thiết bị của bạn</p><span className="empty-button"><Icon name="upload" size={16} /> Chọn ảnh</span><small>JPG · PNG · WEBP · GIF</small></button>}
        <div className="stage-toolbar"><span>{images.length ? `${images.length} ảnh đã chọn` : "ẢNH CỦA BẠN"}</span>{images.length > 0 && <span className="local-badge"><Icon name="lock" size={13} /> Chỉ trên thiết bị</span>}</div>
      </section>
      <aside className="image-controls">
        <div className="control-heading"><div><span className="panel-number">01</span><h2>Chỉnh sửa ảnh</h2></div></div>
        <div className="control-group"><div className="control-label">HIỆU ỨNG MÀU</div><div className="filter-grid">{filters.map((item) => <button key={item.id} className={`filter-option ${filterId === item.id ? "chosen" : ""}`} onClick={() => setFilterId(item.id)} disabled={!images.length}><span className={`filter-swatch ${item.swatch}`} /><span>{item.label}</span>{filterId === item.id && <Icon name="check" size={13} />}</button>)}</div></div>
        <div className="control-divider" />
        <div className="control-group"><div className="control-label">BỐ CỤC</div><div className="layout-options"><button className={layout === "single" ? "chosen" : ""} onClick={() => setLayout("single")}><span className="layout-single-icon" />Một ảnh</button><button className={layout === "collage" ? "chosen" : ""} onClick={() => setLayout("collage")}><span className="layout-grid-icon"><i /><i /><i /><i /></span>Ảnh ghép</button></div><p className="control-hint">Chọn từ 2 ảnh trở lên để tạo ảnh ghép dạng lưới.</p></div>
        {notice && <div className="notice notice-error" role="status">{notice}</div>}
        <button className="button button-primary image-download" disabled={!images.length} onClick={downloadImage}><Icon name="download" size={17} /> Tải ảnh về máy</button>
        <p className="fine-print"><Icon name="lock" size={14} /> Ảnh không được tải lên máy chủ.</p>
      </aside>
    </div>
    <canvas className="visually-hidden" ref={canvasRef} />
    <div className="image-tip"><span>✦</span><strong>Một chút nắng, một chút dịu dàng.</strong><p>Mọi hiệu ứng và ảnh ghép đều được xử lý ngay trong trình duyệt.</p></div>
  </div>;
}

function QueuePage() {
  const [memberCode, setMemberCode] = useState("");
  const [ownerCode, setOwnerCode] = useState("");
  const [name, setName] = useState("");
  const [entries, setEntries] = useState<QueueEntry[]>([]);
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const configured = isQueueConfigured();

  async function request(action: string, payload: Record<string, string>, successMessage?: string) {
    setBusy(true); setNotice(""); setError(false);
    try {
      const result = await queueRequest(action, payload);
      if (result.entries) setEntries(result.entries);
      if (successMessage) setNotice(successMessage);
      return result;
    } catch (reason) {
      setError(true);
      setNotice(reason instanceof Error ? reason.message : "Không thể cập nhật hàng đợi.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(event: FormEvent) {
    event.preventDefault();
    const result = await request("join", { code: memberCode.trim(), display_name: name.trim() }, "Bạn đã vào hàng đợi. Cả nhà sẽ thấy lượt của bạn.");
    if (result?.entry) {
      setJoined(true);
      await request("list", { code: memberCode.trim() });
      setNotice("Bạn đã vào hàng đợi. Cả nhà sẽ thấy lượt của bạn.");
    }
  }
  function refresh() {
    if (memberCode.trim()) void request("list", { code: memberCode.trim() });
    else if (ownerCode.trim()) void request("list", { owner_code: ownerCode.trim() });
  }
  async function callNext() {
    const result = await request("call_next", { owner_code: ownerCode.trim() });
    if (result) {
      await request("list", { owner_code: ownerCode.trim() });
      setNotice("Đã gọi lượt tiếp theo.");
    }
  }
  async function finishCurrent(id: string) {
    const result = await request("complete", { owner_code: ownerCode.trim(), entry_id: id });
    if (result) {
      await request("list", { owner_code: ownerCode.trim() });
      setNotice("Đã hoàn thành lượt đang phục vụ.");
    }
  }
  const waiting = entries.filter((entry) => entry.status === "waiting");
  const serving = entries.find((entry) => entry.status === "serving");
  return <div className="content">
    <PageHeading eyebrow="KẾT NỐI CÁC THÀNH VIÊN" title="Đến lượt ai rồi nhỉ?" description="Một hàng đợi nhỏ để việc chờ đến lượt trở nên vui vẻ và công bằng hơn." />
    {!configured && <div className="setup-alert"><div className="setup-alert-icon"><Icon name="lock" size={18} /></div><div><strong>Hàng đợi trực tuyến chưa được kết nối</strong><p>Quản trị viên cần thiết lập Supabase và triển khai Edge Function trước khi các thành viên có thể sử dụng. Ứng dụng sẽ không tạo dữ liệu giả.</p></div><span className="setup-status">CHƯA CẤU HÌNH</span></div>}
    <div className="queue-layout">
      <section className="panel queue-panel">
        <div className="panel-heading"><div><span className="panel-number">01</span><h2>Hàng đợi chung</h2></div><button className="icon-button" title="Làm mới hàng đợi" onClick={refresh} disabled={!configured || (!memberCode && !ownerCode) || busy}><Icon name="refresh" size={17} /></button></div>
        <div className="queue-current"><div className="queue-current-label"><span className="live-dot" /> ĐANG ĐƯỢC PHỤC VỤ</div>{serving ? <div className="serving-name"><span className="serving-number">01</span><div><strong>{serving.display_name}</strong><small>Đang đến lượt</small></div><span className="serving-status">Đang phục vụ</span></div> : <div className="no-serving"><span>☼</span><div><strong>Chưa có ai đang được phục vụ</strong><p>Người quản lý có thể bắt đầu lượt kế tiếp.</p></div></div>}</div>
        <div className="waiting-header"><strong>Đang chờ</strong><span>{waiting.length} thành viên</span></div>
        <div className="waiting-list">{waiting.length ? waiting.map((entry, index) => <div className="waiting-person" key={entry.id}><span className="waiting-number">{String(index + (serving ? 2 : 1)).padStart(2, "0")}</span><span className="person-avatar">{entry.display_name.trim().charAt(0).toUpperCase()}</span><strong>{entry.display_name}</strong><span className="waiting-pill"><span /> Đang chờ</span></div>) : <div className="queue-empty"><div className="queue-empty-art">☁</div><strong>Hàng đợi đang trống</strong><p>Thêm thành viên để bắt đầu nhé.</p></div>}</div>
        {serving && <button className="button button-outline finish-button" disabled={busy || !ownerCode} onClick={() => void finishCurrent(serving.id)}><Icon name="check" size={16} /> Hoàn thành lượt này</button>}
        {notice && <div className={`notice ${error ? "notice-error" : "notice-success"}`} role="status">{notice}</div>}
      </section>
      <aside className="queue-side">
        <section className="panel join-panel"><div className="panel-heading"><div><span className="panel-number">02</span><h2>Tham gia hàng đợi</h2></div></div>
          <form onSubmit={handleJoin} className="join-form"><label htmlFor="member-code">Mã thành viên</label><input id="member-code" type="password" autoComplete="off" minLength={16} placeholder="Nhập mã được chủ nhà cung cấp" value={memberCode} onChange={(event) => setMemberCode(event.target.value)} required disabled={!configured} /><label htmlFor="member-name">Tên hiển thị</label><input id="member-name" type="text" maxLength={40} placeholder="Ví dụ: Mẹ, Ba, Nhi…" value={name} onChange={(event) => setName(event.target.value)} required disabled={!configured || joined} /><button className="button button-primary join-button" disabled={!configured || busy || joined}>{busy ? "Đang kết nối…" : joined ? <><Icon name="check" size={16} /> Đã tham gia</> : <>Thêm tôi vào hàng đợi <Icon name="arrow" size={16} /></>}</button></form>
          <div className="join-note"><Icon name="lock" size={14} /> Mã chỉ được gửi để xác thực, không lưu trong trình duyệt.</div>
        </section>
        <section className="panel manager-panel"><div className="manager-heading"><div className="manager-icon"><Icon name="users" size={17} /></div><div><strong>Chủ nhà / Quản lý</strong><p>Điều khiển lượt phục vụ</p></div></div><label htmlFor="owner-code">Mã quản lý riêng</label><input id="owner-code" type="password" autoComplete="off" minLength={16} placeholder="Nhập mã quản lý" value={ownerCode} onChange={(event) => setOwnerCode(event.target.value)} disabled={!configured} /><button className="button button-manager" onClick={callNext} disabled={!configured || busy || !ownerCode || !waiting.length}><Icon name="arrow" size={16} /> Gọi người tiếp theo</button><p className="manager-help">Mã quản lý khác với mã thành viên và chỉ nên chia sẻ với người được tin cậy.</p></section>
      </aside>
    </div>
    <div className="queue-privacy"><Icon name="lock" size={17} /><div><strong>Hàng đợi được chia sẻ an toàn</strong><p>Danh sách chỉ hoạt động qua Supabase đã cấu hình; nếu chưa kết nối, công cụ sẽ không lưu hay hiển thị dữ liệu giả.</p></div></div>
  </div>;
}

function GithubPage() {
  return <div className="content">
    <PageHeading eyebrow="TIỆN ÍCH ĐANG ĐƯỢC ƯƠM MẦM" title="Một trang in, từ repository." description="Sắp tới, bạn có thể tạo trang in gọn gàng từ nội dung mã nguồn công khai." />
    <section className="github-coming panel"><div className="coming-art"><div className="coming-window"><div className="coming-window-bar"><i /><i /><i /></div><div className="coming-code"><b /><b /><b /><b /><b /><b /></div><div className="coming-page"><div /><div /><div /><span>PRINT</span></div></div><span className="coming-sparkle">✦</span><span className="coming-flower">✿</span></div><div className="coming-copy"><span className="tag-soon">ĐANG LÊN KẾ HOẠCH</span><h2>Chỉ đọc nguồn công khai.<br /><span>Không chạm vào mã riêng tư.</span></h2><p>Tính năng này sẽ cho phép bạn nhập URL repository công khai, xem trước nội dung được chọn và tạo bản in rõ ràng. Chưa có repository nào được cấu hình — bạn có thể quay lại khi sẵn sàng.</p><div className="coming-points"><span><Icon name="lock" size={16} /> Chỉ repository công khai</span><span><Icon name="check" size={16} /> Xem trước trước khi in</span><span><Icon name="sparkles" size={16} /> Không tự chọn repository thay bạn</span></div><button className="button button-disabled" disabled>Chưa khả dụng <Icon name="clock" size={16} /></button></div></section>
    <div className="github-note"><span>✦</span><p>Khi tính năng sẵn sàng, bạn sẽ tự cung cấp repository muốn sử dụng — không có repository nào được chọn thay bạn.</p></div>
  </div>;
}

export default App;
