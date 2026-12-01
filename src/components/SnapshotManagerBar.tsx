import React, { useState, useRef } from 'react';
import type { HospitalitySnapshot } from '../hooks/useHospitalityStorage'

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
    <section className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Save current work as named event */}
        <form onSubmit={handleSave} className="flex flex-1 gap-2">
          <input
            type="text"
            placeholder="Event or Month Name (e.g. Food Tasting 2.0)"
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            className="flex-1 p-2 border border-stone-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
          >
            Save Snapshot
          </button>
        </form>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowDrawer(!showDrawer)}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded-lg cursor-pointer"
          >
            Saved Events ({snapshots.length})
          </button>
          <button
            type="button"
            onClick={onExportJSON}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg cursor-pointer"
          >
            Backup JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg cursor-pointer"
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
            className="px-3 py-2 text-rose-600 hover:bg-rose-50 font-medium rounded-lg cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Saved Snapshots List */}
      {showDrawer && (
        <div className="mt-4 pt-3 border-t border-stone-200">
          {snapshots.length === 0 ? (
            <p className="text-xs text-stone-500">
              No saved snapshots yet. Name your current audit above and click <strong>Save Snapshot</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-3 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-stone-900 truncate">{snap.name}</div>
                    <div className="text-xs text-stone-500">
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
                      className="px-2.5 py-1 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800 cursor-pointer"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(snap.id)}
                      className="px-2 py-1 text-rose-600 hover:bg-rose-100 text-xs font-medium rounded cursor-pointer"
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