import { useState } from 'react';
import { Calculator, LayoutGrid } from 'lucide-react';
import { useHospitalityStorage } from './hooks/useHospitalityStorage';
import { SnapshotManagerBar } from './components/SnapshotManagerBar';
import { AuditLedgerTab } from './components/AuditLedgerTab';
import { BlendedMenuMatrixTab } from './components/BlendedMenuMatrixTab';

const DEFAULT_DATA = {
  revenue: 800000,
  cogsItems: {
    beginningInventory: 40000,
    proteinsAndProduce: 145000,
    dryGoodsAndSpices: 55000,
    packagingAndDisposables: 30000,
    closingInventory: 35000,
  },
  laborItems: {
    kitchenPrepWages: 110000,
    serviceAndEventStaff: 75000,
    staffTransportAndFeeding: 25000,
  },
  overheadItems: {
    generatorFuelAndDiesel: 55000,
    cookingGasLPG: 38000,
    venueOrRentAllocation: 80000,
    dispatchAndLogistics: 32000,
    marketingAndPosFees: 20000,
  },
  menuItems: [
    { id: '1', name: 'Smoky Jollof & Grilled Chicken', category: 'Main' as const, unitCost: 1950, sellingPrice: 5500, unitsSold: 85 },
    { id: '2', name: 'Peppered Asun Platter', category: 'Protein' as const, unitCost: 2600, sellingPrice: 6000, unitsSold: 70 },
    { id: '3', name: 'Truffle Plantain Cubes', category: 'Side' as const, unitCost: 450, sellingPrice: 2200, unitsSold: 95 },
    { id: '4', name: 'Hibiscus Ginger Cooler (Zobo)', category: 'Drink' as const, unitCost: 280, sellingPrice: 2000, unitsSold: 120 },
  ],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'audit' | 'matrix'>('audit');

  const {
    state,
    setState,
    snapshots,
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot,
    resetDraft,
    exportBackupJSON,
    importBackupJSON,
  } = useHospitalityStorage(DEFAULT_DATA);

  const syncMenuToAudit = () => {
    const menuRevenue = state.menuItems.reduce((sum, i) => sum + i.sellingPrice * i.unitsSold, 0);
    const menuCogs = state.menuItems.reduce((sum, i) => sum + i.unitCost * i.unitsSold, 0);

    setState((prev) => ({
      ...prev,
      revenue: menuRevenue,
      cogsItems: {
        beginningInventory: 0,
        proteinsAndProduce: menuCogs,
        dryGoodsAndSpices: 0,
        packagingAndDisposables: 0,
        closingInventory: 0,
      },
    }));
    setActiveTab('audit');
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1A241E] pb-16">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-6">
        {/* Top Brand Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            {/* 30:30:30:10 Ring Mark */}
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="13" fill="none" stroke="#173B27" strokeWidth="4.5" strokeDasharray="24.5 82" strokeDashoffset="0" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#D98A2B" strokeWidth="4.5" strokeDasharray="24.5 82" strokeDashoffset="-25" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#6A9B7E" strokeWidth="4.5" strokeDasharray="24.5 82" strokeDashoffset="-50" />
              <circle cx="18" cy="18" r="13" fill="none" stroke="#C7D7CC" strokeWidth="4.5" strokeDasharray="7.5 82" strokeDashoffset="-75" />
            </svg>
            <div>
              <h1 className="font-serif text-[22px] font-bold leading-none text-[#1A241E] tracking-tight">
                PlateSplit
              </h1>
              <p className="text-[11px] text-[#6B726D] mt-1">
                30:30:30:10 Hospitality Ledger &amp; Blended Menu Matrix
              </p>
            </div>
          </div>

          {/* 2-Tab Pill Switcher */}
          <nav className="flex bg-[#EAE4D7] p-1 rounded-xl border border-[#DFD8C8] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'audit'
                  ? 'bg-[#FCFBF7] text-[#1A241E] shadow-xs'
                  : 'text-[#5C6660] hover:text-[#1A241E]'
                }`}
            >
              <Calculator className="w-3.5 h-3.5 text-[#173B27]" />
              <span>30:30:30:10 Audit</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${activeTab === 'matrix'
                  ? 'bg-[#FCFBF7] text-[#1A241E] shadow-xs'
                  : 'text-[#5C6660] hover:text-[#1A241E]'
                }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#5C6660]" />
              <span>Menu Matrix</span>
            </button>
          </nav>
        </header>

        {/* Persistent Snapshot Bar */}
        <SnapshotManagerBar
          snapshots={snapshots}
          onSave={saveSnapshot}
          onLoad={loadSnapshot}
          onDelete={deleteSnapshot}
          onReset={resetDraft}
          onExportJSON={exportBackupJSON}
          onImportJSON={importBackupJSON}
        />

        {/* Active View */}
        {activeTab === 'audit' ? (
          <AuditLedgerTab state={state} setState={setState} />
        ) : (
          <BlendedMenuMatrixTab
            items={state.menuItems}
            setState={setState}
            onSyncToAudit={syncMenuToAudit}
          />
        )}
      </div>
    </div>
  );
}