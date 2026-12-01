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

const DRAFT_KEY = 'culinary_30_30_30_10_active_draft_v1';
const SNAPSHOTS_KEY = 'culinary_30_30_30_10_snapshots_v1';

export function useHospitalityStorage(defaultState: Omit<HospitalitySnapshot, 'id' | 'name' | 'savedAt'>) {
    // 1. Load active draft on mount
    const [state, setState] = useState(() => {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            return raw ? JSON.parse(raw) : defaultState;
        } catch {
            return defaultState;
        }
    });

    // 2. Load saved event/month snapshots on mount
    const [snapshots, setSnapshots] = useState<HospitalitySnapshot[]>(() => {
        try {
            const raw = localStorage.getItem(SNAPSHOTS_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });

    // Auto-save active draft on every state change
    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
        } catch (err) {
            console.error('Failed to auto-save draft:', err);
        }
    }, [state]);

    // Persist snapshots list whenever updated
    useEffect(() => {
        try {
            localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
        } catch (err) {
            console.error('Failed to save snapshots:', err);
        }
    }, [snapshots]);

    // Save current state as a named snapshot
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

    // Load a snapshot into the active editor
    const loadSnapshot = (id: string) => {
        const found = snapshots.find((s) => s.id === id);
        if (!found) return;
        const { id: _id, name: _name, savedAt: _savedAt, ...rest } = found;
        setState(rest);
    };

    // Delete a snapshot
    const deleteSnapshot = (id: string) => {
        setSnapshots((prev) => prev.filter((s) => s.id !== id));
    };

    // Reset active draft to zeroed/default values
    const resetDraft = () => {
        setState(defaultState);
        localStorage.removeItem(DRAFT_KEY);
    };

    // Export all snapshots as a portable JSON backup file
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

    // Import JSON backup file
    const importBackupJSON = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const parsed = JSON.parse(e.target?.result as string);
                if (parsed.activeDraft) setState(parsed.activeDraft);
                if (Array.isArray(parsed.snapshots)) setSnapshots(parsed.snapshots);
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