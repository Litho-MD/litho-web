"use client";

export interface CategoryPreviewProps {
  className?: string;
}

/**
 * 01 · Academic & Thesis — Architectural two-page thesis spread schematic
 * (title/TOC left folio + chapter opener, equation & citation brackets right folio).
 */
export function ThesisCategoryPreview({ className }: CategoryPreviewProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 200"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle architectural guide lines */}
      <line x1="24" y1="0" x2="24" y2="200" stroke="var(--line)" strokeWidth="0.75" strokeDasharray="2 4" />
      <line x1="296" y1="0" x2="296" y2="200" stroke="var(--line)" strokeWidth="0.75" strokeDasharray="2 4" />

      {/* Open book spread frame */}
      <g>
        {/* Left folio — Frontmatter & TOC */}
        <rect
          x="36"
          y="22"
          width="124"
          height="158"
          fill="var(--bg)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        <rect x="48" y="34" width="28" height="3" fill="var(--app)" />
        <rect x="48" y="42" width="76" height="5" fill="var(--ink)" opacity="0.82" />
        <rect x="48" y="51" width="54" height="3" fill="var(--faint)" />
        <line x1="48" y1="62" x2="148" y2="62" stroke="var(--line)" strokeWidth="0.75" />

        {/* TOC dotted leaders */}
        {[74, 88, 102, 116, 130, 144].map((y, i) => (
          <g key={y}>
            <rect
              x="48"
              y={y}
              width={i % 2 === 0 ? 46 : 36}
              height="3"
              fill={i === 0 ? "var(--ink)" : "var(--muted)"}
              opacity={i === 0 ? 0.75 : 0.45}
            />
            <line
              x1={i % 2 === 0 ? 98 : 88}
              y1={y + 2}
              x2="138"
              y2={y + 2}
              stroke="var(--line)"
              strokeWidth="0.75"
              strokeDasharray="1.5 2.5"
            />
            <rect x="141" y={y} width="7" height="3" fill="var(--faint)" />
          </g>
        ))}

        {/* Left folio page number */}
        <rect x="93" y="166" width="10" height="2.5" fill="var(--faint)" />

        {/* Right folio — Chapter 01 with equation & footnotes */}
        <rect
          x="160"
          y="22"
          width="124"
          height="158"
          fill="var(--bg-raised)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        {/* Spine crease */}
        <line x1="160" y1="22" x2="160" y2="180" stroke="var(--line-strong)" strokeWidth="1.5" />

        {/* Chapter heading */}
        <rect x="174" y="34" width="22" height="3" fill="var(--app)" />
        <rect x="174" y="42" width="84" height="6" fill="var(--ink)" opacity="0.85" />
        <rect x="174" y="56" width="96" height="2.5" fill="var(--muted)" opacity="0.45" />
        <rect x="174" y="62" width="90" height="2.5" fill="var(--muted)" opacity="0.45" />
        <rect x="174" y="68" width="72" height="2.5" fill="var(--muted)" opacity="0.45" />

        {/* Labeled display equation block */}
        <rect
          x="174"
          y="80"
          width="96"
          height="24"
          fill="var(--bg-sunken)"
          stroke="var(--line)"
          strokeWidth="0.75"
        />
        <rect x="192" y="90" width="48" height="3.5" fill="var(--app-ink)" opacity="0.85" />
        <rect x="252" y="90" width="11" height="3" fill="var(--faint)" />

        {/* Body lines + citation mark */}
        <rect x="174" y="114" width="94" height="2.5" fill="var(--muted)" opacity="0.45" />
        <rect x="174" y="120" width="82" height="2.5" fill="var(--muted)" opacity="0.45" />
        <rect x="259" y="119.5" width="9" height="3.5" fill="var(--app)" opacity="0.75" />
        <rect x="174" y="126" width="88" height="2.5" fill="var(--muted)" opacity="0.45" />

        {/* Footnote rule */}
        <line x1="174" y1="146" x2="214" y2="146" stroke="var(--line-strong)" strokeWidth="0.75" />
        <rect x="174" y="152" width="76" height="2" fill="var(--faint)" />
        <rect x="174" y="157" width="60" height="2" fill="var(--faint)" />
        <rect x="217" y="166" width="10" height="2.5" fill="var(--faint)" />
      </g>
    </svg>
  );
}

/**
 * 02 · Assignment & Lab — Structured coursework sheet schematic
 * (metadata header grid, numbered problem card, code fence & output block).
 */
export function AssignmentCategoryPreview({ className }: CategoryPreviewProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 200"
      aria-hidden="true"
      className={className}
    >
      {/* Back shadow sheet */}
      <rect
        x="76"
        y="24"
        width="178"
        height="160"
        fill="var(--bg)"
        stroke="var(--line)"
        strokeWidth="1"
      />
      {/* Primary A4 coursework sheet */}
      <rect
        x="66"
        y="16"
        width="178"
        height="164"
        fill="var(--bg-raised)"
        stroke="var(--line-strong)"
        strokeWidth="1"
      />
      {/* Top accent stripe */}
      <rect x="66" y="16" width="178" height="3" fill="var(--app)" />

      {/* Title + Submitted By/To metadata grid */}
      <rect x="80" y="28" width="68" height="5" fill="var(--ink)" opacity="0.85" />
      <rect x="206" y="28" width="24" height="5" fill="var(--app)" opacity="0.22" />
      <rect x="210" y="29.5" width="16" height="2" fill="var(--app-ink)" />

      <g stroke="var(--line)" strokeWidth="0.75" fill="var(--bg)">
        <rect x="80" y="40" width="75" height="18" />
        <rect x="155" y="40" width="75" height="18" />
      </g>
      <rect x="85" y="45" width="26" height="2" fill="var(--faint)" />
      <rect x="85" y="50" width="48" height="2.5" fill="var(--muted)" opacity="0.65" />
      <rect x="160" y="45" width="26" height="2" fill="var(--faint)" />
      <rect x="160" y="50" width="44" height="2.5" fill="var(--muted)" opacity="0.65" />

      {/* Numbered problem card */}
      <rect
        x="80"
        y="68"
        width="150"
        height="40"
        fill="var(--bg)"
        stroke="var(--line)"
        strokeWidth="0.75"
      />
      <rect x="80" y="68" width="2.5" height="40" fill="var(--app)" />
      <rect x="88" y="75" width="14" height="5" fill="var(--app)" opacity="0.85" />
      <rect x="106" y="76" width="74" height="3.5" fill="var(--ink)" opacity="0.75" />
      <rect x="88" y="86" width="128" height="2.5" fill="var(--muted)" opacity="0.45" />
      <rect x="88" y="92" width="114" height="2.5" fill="var(--muted)" opacity="0.45" />
      <rect x="88" y="98" width="84" height="2.5" fill="var(--muted)" opacity="0.45" />

      {/* Syntax-highlighted code block */}
      <rect
        x="80"
        y="116"
        width="150"
        height="48"
        fill="var(--bg-sunken)"
        stroke="var(--line)"
        strokeWidth="0.75"
      />
      {/* Line numbers gutter */}
      <line x1="94" y1="116" x2="94" y2="164" stroke="var(--line)" strokeWidth="0.75" />
      {[124, 133, 142, 151].map((y, i) => (
        <g key={y}>
          <rect x="85" y={y} width="5" height="2.5" fill="var(--faint)" />
          <rect
            x={100 + (i === 1 || i === 2 ? 10 : 0)}
            y={y}
            width={i === 0 ? 24 : i === 3 ? 32 : 18}
            height="2.5"
            fill="var(--app-ink)"
            opacity="0.85"
          />
          <rect
            x={100 + (i === 1 || i === 2 ? 32 : i === 0 ? 28 : 36)}
            y={y}
            width={i === 1 ? 66 : i === 2 ? 52 : 44}
            height="2.5"
            fill="var(--ink)"
            opacity="0.45"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * 03 · Notes & Study — Technical study guide & cheat sheet schematic
 * (callouts, keycap shortcuts, 3-state checklists, and 2-column cards).
 */
export function NotesCategoryPreview({ className }: CategoryPreviewProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 200"
      aria-hidden="true"
      className={className}
    >
      {/* Main canvas card */}
      <rect
        x="38"
        y="18"
        width="244"
        height="164"
        fill="var(--bg-raised)"
        stroke="var(--line-strong)"
        strokeWidth="1"
      />

      {/* Shadowed title banner */}
      <rect
        x="52"
        y="30"
        width="216"
        height="28"
        fill="var(--bg)"
        stroke="var(--line-strong)"
        strokeWidth="0.75"
      />
      <rect x="62" y="38" width="90" height="5" fill="var(--ink)" opacity="0.85" />
      <rect x="62" y="47" width="60" height="2.5" fill="var(--faint)" />
      {/* Keycap badges [[Ctrl+K]] */}
      <rect x="218" y="38" width="20" height="11" fill="var(--bg-sunken)" stroke="var(--line-strong)" strokeWidth="0.75" />
      <rect x="223" y="42.5" width="10" height="2" fill="var(--ink)" opacity="0.7" />
      <rect x="242" y="38" width="16" height="11" fill="var(--bg-sunken)" stroke="var(--line-strong)" strokeWidth="0.75" />
      <rect x="247" y="42.5" width="6" height="2" fill="var(--app-ink)" />

      {/* Left column: Alert callout + checklist */}
      <rect
        x="52"
        y="68"
        width="104"
        height="40"
        fill="var(--bg-sunken)"
        stroke="var(--line)"
        strokeWidth="0.75"
      />
      <rect x="52" y="68" width="3" height="40" fill="var(--app)" />
      <rect x="61" y="75" width="32" height="3" fill="var(--app-ink)" />
      <rect x="61" y="83" width="84" height="2.5" fill="var(--muted)" opacity="0.5" />
      <rect x="61" y="89" width="74" height="2.5" fill="var(--muted)" opacity="0.5" />
      <rect x="61" y="95" width="60" height="2.5" fill="var(--muted)" opacity="0.5" />

      {/* 3-state checklist */}
      {[120, 136, 152].map((y, i) => (
        <g key={y}>
          <rect
            x="52"
            y={y}
            width="9"
            height="9"
            fill={i === 0 ? "var(--app)" : "var(--bg)"}
            stroke={i === 0 ? "var(--app)" : "var(--line-strong)"}
            strokeWidth="0.9"
          />
          {i === 1 && <rect x="54.5" y={y + 3.7} width="4" height="1.6" fill="var(--app-ink)" />}
          <rect
            x="67"
            y={y + 3}
            width={i === 0 ? 78 : i === 1 ? 66 : 82}
            height="2.5"
            fill="var(--muted)"
            opacity={i === 0 ? 0.45 : 0.7}
          />
        </g>
      ))}

      {/* Right column: Definition list & structured notes */}
      <rect
        x="166"
        y="68"
        width="102"
        height="100"
        fill="var(--bg)"
        stroke="var(--line)"
        strokeWidth="0.75"
      />
      {[78, 108, 138].map((y, i) => (
        <g key={y}>
          <rect x="176" y={y} width={38 + i * 8} height="3.5" fill="var(--ink)" opacity="0.8" />
          <rect x="176" y={y + 8} width="80" height="2.5" fill="var(--muted)" opacity="0.45" />
          <rect x="176" y={y + 14} width="66" height="2.5" fill="var(--muted)" opacity="0.45" />
          {i < 2 && <line x1="176" y1={y + 23} x2="258" y2={y + 23} stroke="var(--line)" strokeWidth="0.75" />}
        </g>
      ))}
    </svg>
  );
}

/**
 * 04 · Book & Guide — Illustrated long-form book & handbook schematic
 * (chapter cover folio with vector TikZ orbital illustration + reading page).
 */
export function BookCategoryPreview({ className }: CategoryPreviewProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 200"
      aria-hidden="true"
      className={className}
    >
      {/* Left cover / chapter opener */}
      <rect
        x="38"
        y="20"
        width="112"
        height="160"
        fill="var(--bg-raised)"
        stroke="var(--line-strong)"
        strokeWidth="1"
      />
      <rect x="38" y="20" width="8" height="160" fill="var(--bg-sunken)" />
      <line x1="46" y1="20" x2="46" y2="180" stroke="var(--line)" strokeWidth="0.75" />

      {/* Chapter badge */}
      <rect x="58" y="32" width="26" height="3" fill="var(--app)" />
      <rect x="58" y="40" width="76" height="6" fill="var(--ink)" opacity="0.85" />
      <rect x="58" y="50" width="54" height="4" fill="var(--muted)" opacity="0.55" />

      {/* Vector TikZ geometric illustration well */}
      <rect
        x="58"
        y="66"
        width="78"
        height="72"
        fill="var(--bg)"
        stroke="var(--line)"
        strokeWidth="0.75"
      />
      <g transform="translate(97 102)">
        <ellipse cx="0" cy="0" rx="26" ry="11" fill="none" stroke="var(--line-strong)" strokeWidth="1" transform="rotate(30)" />
        <ellipse cx="0" cy="0" rx="26" ry="11" fill="none" stroke="var(--line-strong)" strokeWidth="1" transform="rotate(-30)" />
        <ellipse cx="0" cy="0" rx="26" ry="11" fill="none" stroke="var(--app)" strokeWidth="1.2" transform="rotate(90)" />
        <circle cx="0" cy="0" r="4.5" fill="var(--app)" />
        <circle cx="22.5" cy="13" r="2.5" fill="var(--ink)" />
        <circle cx="-22.5" cy="13" r="2.5" fill="var(--ink)" />
      </g>

      <rect x="58" y="150" width="66" height="2.5" fill="var(--faint)" />
      <rect x="58" y="156" width="44" height="2.5" fill="var(--faint)" />

      {/* Right interior manual spread page */}
      <rect
        x="166"
        y="26"
        width="116"
        height="154"
        fill="var(--bg)"
        stroke="var(--line-strong)"
        strokeWidth="1"
      />
      {/* Running header */}
      <rect x="178" y="36" width="38" height="2" fill="var(--faint)" />
      <rect x="262" y="36" width="8" height="2" fill="var(--faint)" />
      <line x1="178" y1="43" x2="270" y2="43" stroke="var(--line)" strokeWidth="0.75" />

      {/* Two-column editorial flow */}
      {[52, 58, 64, 70, 76, 82].map((y, i) => (
        <g key={y}>
          <rect x="178" y={y} width={i === 5 ? 30 : 42} height="2.5" fill="var(--muted)" opacity="0.5" />
          <rect x="228" y={y} width={i === 5 ? 34 : 42} height="2.5" fill="var(--muted)" opacity="0.5" />
        </g>
      ))}

      {/* Callout / activity inset box */}
      <rect
        x="178"
        y="96"
        width="92"
        height="46"
        fill="var(--bg-raised)"
        stroke="var(--app)"
        strokeWidth="0.9"
      />
      <rect x="186" y="104" width="34" height="3" fill="var(--app-ink)" />
      <rect x="186" y="112" width="76" height="2.5" fill="var(--muted)" opacity="0.55" />
      <rect x="186" y="118" width="70" height="2.5" fill="var(--muted)" opacity="0.55" />
      <rect x="186" y="128" width="22" height="6" fill="var(--bg-sunken)" stroke="var(--line)" strokeWidth="0.75" />
      <rect x="212" y="128" width="22" height="6" fill="var(--bg-sunken)" stroke="var(--line)" strokeWidth="0.75" />
      <rect x="238" y="128" width="22" height="6" fill="var(--bg-sunken)" stroke="var(--line)" strokeWidth="0.75" />

      {/* Bottom text lines */}
      <rect x="178" y="152" width="92" height="2.5" fill="var(--muted)" opacity="0.45" />
      <rect x="178" y="158" width="74" height="2.5" fill="var(--muted)" opacity="0.45" />
    </svg>
  );
}
