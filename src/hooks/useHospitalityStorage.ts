import { useState, useEffect } from 'react';

export interface HospitalitySnapshot {
  id: string;
  name: string;
  savedAt: string;
  revenue: number;
  cogsItems: {
    beginningInventory: number;
    proteinsAndProduce: number;
    dryGoodsAndSpices: number;
    packagingAndDisposables: number;
    closingInventory: number;
  };
  laborItems: {
    kitchenPrepWages: number;
    serviceAndEventStaff: number;
    staffTransportAndFeeding: number;
  };
  overheadItems: {
    generatorFuelAndDiesel: number;
    cookingGasLPG: number;
    venueOrRentAllocation: number;
    dispatchAndLogistics: number;
    marketingAndPosFees: number;
  };
  menuItems: Array<{
    id: string;
    name: string;
    category: 'Main' | 'Protein' | 'Side' | 'Drink';
    unitCost: number;
    sellingPrice: number;
    unitsSold: number;
  }>;
}

export type DraftState = Omit<HospitalitySnapshot, 'id' | 'name' | 'savedAt'>;

const DRAFT_KEY = 'culinary_30_30_30_10_active_draft_v1';
const SNAPSHOTS_KEY = 'culinary_30_30_30_10_snapshots_v1';

export function useHospitalityStorage(defaultState: DraftState) {
  // Explicitly typed with <DraftState> so state and setState are strongly typed
  const [state, setState] = useState<DraftState>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? (JSON.parse(raw) as DraftState) : defaultState;
    } catch {
      return defaultState;
    }
  });

  const [snapshots, setSnapshots] = useState<HospitalitySnapshot[]>(() => {
    try {
      const raw = localStorage.getItem(SNAPSHOTS_KEY);
      return raw ? (JSON.parse(raw) as HospitalitySnapshot[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to auto-save draft:', err);
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch (err) {
      console.error('Failed to save snapshots:', err);
    }
  }, [snapshots]);

  const saveSnapshot = (name: string) => {
    const cleanName = name.trim() || `Audit ${new Date().toLocaleDateString('en-NG')}`;
    const newSnapshot: HospitalitySnapshot = {
      id: Date.now().toString(),
      name: cleanName,
      savedAt: new Date().toISOString(),
      ...state,
    };
    setSnapshots((prev) => [newSnapshot, ...prev]);
  };

  const loadSnapshot = (id: string) => {
    const found = snapshots.find((s) => s.id === id);
    if (!found) return;
    const { id: _id, name: _name, savedAt: _savedAt, ...rest } = found;
    setState(rest);
  };

  const deleteSnapshot = (id: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  };

  const resetDraft = () => {
    setState(defaultState);
    localStorage.removeItem(DRAFT_KEY);
  };

  const exportBackupJSON = () => {
    const payload = JSON.stringify({ activeDraft: state, snapshots }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `culinary_ledger_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importBackupJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.activeDraft) setState(parsed.activeDraft as DraftState);
        if (Array.isArray(parsed.snapshots)) setSnapshots(parsed.snapshots as HospitalitySnapshot[]);
      } catch {
        alert('Invalid backup file format.');
      }
    };
    reader.readAsText(file);
  };

  return {
    state,
    setState,
    snapshots,
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot,
    resetDraft,
    exportBackupJSON,
    importBackupJSON,
  };
}