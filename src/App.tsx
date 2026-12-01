import { useState } from 'react';
import { Calculator, UtensilsCrossed } from 'lucide-react';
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

  // Sync blended menu totals directly into the 30:30:30:10 audit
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
    <div className="min-h-screen bg-stone-50 text-stone-800 pb-12">
      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        {/* Brand Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-stone-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">PlateSplit</h1>
            <p className="text-sm text-stone-500">30:30:30:10 Hospitality Ledger &amp; Blended Menu Matrix</p>
          </div>

          {/* 2-Tab Switcher */}
          <nav className="flex bg-stone-200/80 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Calculator className="w-4 h-4" />
              30:30:30:10 Audit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === 'matrix'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              Menu Matrix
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

        {/* Render Active Tab Content */}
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