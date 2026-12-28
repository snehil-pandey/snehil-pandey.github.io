import React from 'react';

interface NoteItem {
  eyebrow: string;
  title: string;
  body: string;
}

const NOTES_DATA: Record<string, NoteItem> = {
  hisabpro: {
    eyebrow: 'HisabPro — Architecture',
    title: 'Offline-First SQLite WAL Engine',
    body: 'HisabPro isolates every POS terminal on a local SQLite Write-Ahead Logging (WAL) database with deterministic invoice numbering, sub-20ms SKU lookup via covering indexes, and background conflict-free ledger snapshots.',
  },
  parkhere: {
    eyebrow: 'Park Here — Architecture',
    title: 'Distributed IoT Occupancy Telemetry',
    body: 'Ultrasonic nodes debounce occupancy state changes at the edge before publishing compact MQTT payloads to a FastAPI broker, updating campus bay maps in under 300ms.',
  },
  rootanalyser: {
    eyebrow: 'Root Analyser — Architecture',
    title: 'Zero-Dependency Numerical Canvas',
    body: 'Mathematical expressions are parsed into an AST and evaluated directly in TypeScript, stepping through Bisection, Newton-Raphson, and Secant iterations frame-by-frame on HTML5 Canvas.',
  },
  'sqlite-essay': {
    eyebrow: 'Technical Note',
    title: 'Why I Chose SQLite for an Offline Retail ERP',
    body: 'When a neighborhood store loses internet mid-checkout, cloud-first apps stall. SQLite gives full ACID transactions in a single local file with zero server administration.',
  },
  'local-ai-essay': {
    eyebrow: 'Engineering Essay',
    title: 'Lessons Building a Local AI Assistant on 8GB RAM',
    body: 'By quantizing embedding models to INT8 via ONNX Runtime and keeping index chunks memory-mapped, semantic search stays responsive on modest student laptops.',
  },
};

interface StitchNoteModalProps {
  activeNoteKey: string | null;
  onClose: () => void;
}

const StitchNoteModal: React.FC<StitchNoteModalProps> = ({ activeNoteKey, onClose }) => {
  const note = activeNoteKey ? NOTES_DATA[activeNoteKey] : null;
  if (!note) return null;

  return (
    <div
      id="note-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4"
      style={{
        backgroundColor: 'rgba(16, 15, 14, 0.65)',
        paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded max-w-lg w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto portfolio-card-feature flex flex-col gap-3 sm:gap-4 shadow-lg">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <span id="note-modal-eyebrow" className="font-label type-label-sm uppercase tracking-wider text-light-secondary">
              {note.eyebrow}
            </span>
            <h3 id="note-modal-title" className="font-headline type-headline-md text-light-on-surface">
              {note.title}
            </h3>
          </div>
          <button
            id="close-note-modal"
            type="button"
            aria-label="Close note"
            onClick={onClose}
            className="w-8 h-8 shrink-0 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-body-md">close</span>
          </button>
        </div>
        <p id="note-modal-body" className="font-body type-body-md text-light-on-surface-variant text-pretty">
          {note.body}
        </p>
      </div>
    </div>
  );
};

export default StitchNoteModal;
