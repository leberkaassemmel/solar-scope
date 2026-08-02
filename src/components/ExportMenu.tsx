interface ExportMenuProps {
  onCSV: () => void;
  onJSON: () => void;
  onPDF: () => void;
  onCopyLink: () => void;
}

export default function ExportMenu({ onCSV, onJSON, onPDF, onCopyLink }: ExportMenuProps) {
  return (
    <div className="export-menu" role="menu" aria-label="Export options">
      <button type="button" className="export-btn" onClick={onCSV} role="menuitem">
        CSV
      </button>
      <button type="button" className="export-btn" onClick={onJSON} role="menuitem">
        JSON
      </button>
      <button type="button" className="export-btn" onClick={onPDF} role="menuitem">
        PDF
      </button>
      <button type="button" className="export-btn" onClick={onCopyLink} role="menuitem">
        Copy link
      </button>
    </div>
  );
}
