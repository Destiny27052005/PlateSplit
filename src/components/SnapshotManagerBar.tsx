import React, { useState, useRef } from 'react';
import type { HospitalitySnapshot } from '../hooks/useHospitalityStorage';

interface Props {
  snapshots: HospitalitySnapshot[];
  onSave: (name: string) => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onReset: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
}

export function SnapshotManagerBar({
  snapshots,
  onSave,
  onLoad,
  onDelete,
  onReset,
  onExportJSON,
  onImportJSON,
}: Props) {
  const [snapshotName, setSnapshotName] = useState('');
  const [showDrawer, setShowDrawer] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(snapshotName);
    setSnapshotName('');
  };

  return (
    <section className="bg-[#FCFBF7] p-3 rounded-2xl border border-[#E3DDD0] shadow-2xs mb-7">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <form onSubmit={handleSave} className="flex flex-1 gap-2">
          <input
            type="text"
            placeholder="Event or month name, e.g. Food Tasting 2.0"
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            className="flex-1 px-3.5 py-2 bg-white border border-[#E3DDD0] rounded-xl text-xs text-[#1A241E] placeholder-[#8C938E] focus:outline-none focus:border-[#173B27]"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#173B27] hover:bg-[#102B1C] text-white text-xs font-semibold rounded-xl whitespace-nowrap transition cursor-pointer"
          >
            Save snapshot
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowDrawer(!showDrawer)}
            className="px-3.5 py-2 bg-[#F2EFE7] hover:bg-[#E7E2D6] text-[#1A241E] font-semibold rounded-xl border border-[#E3DDD0] transition cursor-pointer"
          >
            Saved events ({snapshots.length})
          </button>
          <button
            type="button"
            onClick={onExportJSON}
            className="px-3.5 py-2 bg-[#F2EFE7] hover:bg-[#E7E2D6] text-[#1A241E] font-semibold rounded-xl border border-[#E3DDD0] transition cursor-pointer"
          >
            Backup JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 bg-[#F2EFE7] hover:bg-[#E7E2D6] text-[#1A241E] font-semibold rounded-xl border border-[#E3DDD0] transition cursor-pointer"
          >
            Restore
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJSON(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-2 text-[#B83A2D] hover:bg-[#FDF2F0] font-semibold rounded-xl transition cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {showDrawer && (
        <div className="mt-3 pt-3 border-t border-[#E3DDD0]">
          {snapshots.length === 0 ? (
            <p className="text-xs text-[#6B726D]">
              No saved snapshots yet. Enter an event or month name above and click <strong>Save snapshot</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-3 rounded-xl border border-[#E3DDD0] bg-[#F5F2EB] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1A241E] truncate">{snap.name}</div>
                    <div className="text-[11px] text-[#6B726D]">
                      ₦{snap.revenue.toLocaleString()} • {new Date(snap.savedAt).toLocaleDateString('en-NG')}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onLoad(snap.id);
                        setShowDrawer(false);
                      }}
                      className="px-2.5 py-1 bg-[#173B27] text-white text-[11px] font-semibold rounded-lg hover:bg-[#102B1C] cursor-pointer"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(snap.id)}
                      className="px-2 py-1 text-[#B83A2D] hover:bg-[#FDF2F0] text-xs font-bold rounded-lg cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}