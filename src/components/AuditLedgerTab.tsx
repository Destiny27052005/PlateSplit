import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import type { HospitalitySnapshot } from '../hooks/useHospitalityStorage';

type DraftState = Omit<HospitalitySnapshot, 'id' | 'name' | 'savedAt'>;

interface Props {
  state: DraftState;
  setState: React.Dispatch<React.SetStateAction<DraftState>>;
}

export function AuditLedgerTab({ state, setState }: Props) {
  const [openSection, setOpenSection] = useState<'cogs' | 'labor' | 'overhead' | null>('cogs');
  const [plateIngredientCost, setPlateIngredientCost] = useState<number>(1800);

  const { revenue, cogsItems, laborItems, overheadItems } = state;

  // Calculated Totals
  const actualCogs = Math.max(
    0,
    cogsItems.beginningInventory +
      cogsItems.proteinsAndProduce +
      cogsItems.dryGoodsAndSpices +
      cogsItems.packagingAndDisposables -
      cogsItems.closingInventory
  );

  const actualLabor =
    laborItems.kitchenPrepWages +
    laborItems.serviceAndEventStaff +
    laborItems.staffTransportAndFeeding;

  const actualOverhead =
    overheadItems.generatorFuelAndDiesel +
    overheadItems.cookingGasLPG +
    overheadItems.venueOrRentAllocation +
    overheadItems.dispatchAndLogistics +
    overheadItems.marketingAndPosFees;

  // 30:30:30:10 Targets
  const targetCogs = revenue * 0.3;
  const targetLabor = revenue * 0.3;
  const targetOverhead = revenue * 0.3;
  const targetProfit = revenue * 0.1;

  // Actuals & Ratios
  const actualProfit = revenue - (actualCogs + actualLabor + actualOverhead);
  const cogsPct = revenue > 0 ? (actualCogs / revenue) * 100 : 0;
  const laborPct = revenue > 0 ? (actualLabor / revenue) * 100 : 0;
  const overheadPct = revenue > 0 ? (actualOverhead / revenue) * 100 : 0;
  const profitPct = revenue > 0 ? (actualProfit / revenue) * 100 : 0;
  const primeCostPct = cogsPct + laborPct;

  const recommendedPlatePrice = plateIngredientCost / 0.3;

  const formatNaira = (val: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(val);

  const updateCogs = (field: keyof DraftState['cogsItems'], val: number) => {
    setState((prev) => ({
      ...prev,
      cogsItems: { ...prev.cogsItems, [field]: val },
    }));
  };

  const updateLabor = (field: keyof DraftState['laborItems'], val: number) => {
    setState((prev) => ({
      ...prev,
      laborItems: { ...prev.laborItems, [field]: val },
    }));
  };

  const updateOverhead = (field: keyof DraftState['overheadItems'], val: number) => {
    setState((prev) => ({
      ...prev,
      overheadItems: { ...prev.overheadItems, [field]: val },
    }));
  };

  const exportItemizedCSV = () => {
    const csvRows = [
      ['Section', 'Line Item', 'Amount (NGN)', 'Share of Revenue (%)', 'Target Benchmark'],
      ['REVENUE', 'Total Sales / Event Revenue', revenue, '100.0%', '100%'],
      ['', '', '', '', ''],
      ['COGS', 'Beginning Inventory (+)', cogsItems.beginningInventory, '', ''],
      ['COGS', 'Proteins & Fresh Produce (+)', cogsItems.proteinsAndProduce, '', ''],
      ['COGS', 'Dry Goods & Spices (+)', cogsItems.dryGoodsAndSpices, '', ''],
      ['COGS', 'Packaging & Disposables (+)', cogsItems.packagingAndDisposables, '', ''],
      ['COGS', 'Closing Inventory (-)', -cogsItems.closingInventory, '', ''],
      ['COGS TOTAL', 'Net Inventory-Adjusted COGS', actualCogs, `${cogsPct.toFixed(1)}%`, '30.0% Max'],
      ['', '', '', '', ''],
      ['LABOR', 'Kitchen & Prep Wages', laborItems.kitchenPrepWages, '', ''],
      ['LABOR', 'Service & Event Staff', laborItems.serviceAndEventStaff, '', ''],
      ['LABOR', 'Staff Transport & Feeding', laborItems.staffTransportAndFeeding, '', ''],
      ['LABOR TOTAL', 'Total Burdened Labor', actualLabor, `${laborPct.toFixed(1)}%`, '30.0% Max'],
      ['', '', '', '', ''],
      ['PRIME COST', 'COGS + Labor Combined', actualCogs + actualLabor, `${primeCostPct.toFixed(1)}%`, '60.0% Max'],
      ['', '', '', '', ''],
      ['OVERHEAD', 'Generator Fuel & Diesel', overheadItems.generatorFuelAndDiesel, '', ''],
      ['OVERHEAD', 'Cooking Gas (LPG)', overheadItems.cookingGasLPG, '', ''],
      ['OVERHEAD', 'Venue / Rent Allocation', overheadItems.venueOrRentAllocation, '', ''],
      ['OVERHEAD', 'Dispatch & Logistics', overheadItems.dispatchAndLogistics, '', ''],
      ['OVERHEAD', 'Marketing & POS/Gateway Fees', overheadItems.marketingAndPosFees, '', ''],
      ['OVERHEAD TOTAL', 'Total Operating Overhead', actualOverhead, `${overheadPct.toFixed(1)}%`, '30.0% Max'],
      ['', '', '', '', ''],
      ['NET PROFIT', 'Bottom-Line Net Profit', actualProfit, `${profitPct.toFixed(1)}%`, '10.0% Min'],
    ];

    const csvString = csvRows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `30_30_30_10_itemized_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Revenue Input Card */}
      <section className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
              Total Gross Sales / Event Revenue (₦)
            </label>
            <input
              type="number"
              value={revenue}
              onChange={(e) => setState((prev) => ({ ...prev, revenue: Number(e.target.value) || 0 }))}
              className="w-full sm:max-w-xs p-2.5 border border-stone-300 rounded-lg text-lg font-bold text-stone-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-stone-50 p-3 rounded-lg border border-stone-200">
              <div>
                <span className="text-stone-400 block">30% COGS Cap</span>
                <span className="font-bold text-stone-800">{formatNaira(targetCogs)}</span>
              </div>
              <div>
                <span className="text-stone-400 block">30% Labor Cap</span>
                <span className="font-bold text-stone-800">{formatNaira(targetLabor)}</span>
              </div>
              <div>
                <span className="text-stone-400 block">30% Overhead Cap</span>
                <span className="font-bold text-stone-800">{formatNaira(targetOverhead)}</span>
              </div>
              <div>
                <span className="text-stone-400 block">10% Profit Goal</span>
                <span className="font-bold text-emerald-700">{formatNaira(targetProfit)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={exportItemizedCSV}
              className="flex items-center gap-2 px-4 py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {/* Top KPI Alerts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          className={`p-4 rounded-xl border ${
            primeCostPct > 60 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Prime Cost (COGS + Labor)
            </span>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                primeCostPct > 60 ? 'bg-red-200 text-red-800' : 'bg-emerald-200 text-emerald-800'
              }`}
            >
              Ceiling: 60%
            </span>
          </div>
          <div className="text-2xl font-bold mt-1 text-stone-900">
            {primeCostPct.toFixed(1)}%{' '}
            <span className="text-sm font-normal text-stone-600">
              ({formatNaira(actualCogs + actualLabor)})
            </span>
          </div>
          <p className="text-xs mt-1 text-stone-600">
            {primeCostPct > 60
              ? `Over ceiling by ${formatNaira(
                  actualCogs + actualLabor - (targetCogs + targetLabor)
                )}. Tighten portioning or prep shifts.`
              : 'Prime cost is controlled within the 60% industry ceiling.'}
          </p>
        </div>

        <div
          className={`p-4 rounded-xl border ${
            profitPct < 10 ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Net Profit Margin
            </span>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                profitPct < 10 ? 'bg-amber-200 text-amber-800' : 'bg-emerald-200 text-emerald-800'
              }`}
            >
              Target: ≥ 10%
            </span>
          </div>
          <div className="text-2xl font-bold mt-1 text-stone-900">
            {formatNaira(actualProfit)}{' '}
            <span className="text-sm font-normal text-stone-600">({profitPct.toFixed(1)}%)</span>
          </div>
          <p className="text-xs mt-1 text-stone-600">
            {actualProfit >= targetProfit
              ? `Exceeds 10% target by ${formatNaira(actualProfit - targetProfit)}.`
              : `Short of 10% target by ${formatNaira(targetProfit - actualProfit)}.`}
          </p>
        </div>
      </section>

      {/* Accordion Itemized Drawers */}
      <div className="space-y-4">
        {/* 1. COGS Accordion */}
        <section className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'cogs' ? null : 'cogs')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-stone-50 transition cursor-pointer"
          >
            <div>
              <span className="font-bold text-stone-900">1. Cost of Goods Sold (Inventory-Adjusted)</span>
              <span className="block text-xs text-stone-500">Beginning Stock + Purchases − Closing Stock</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="font-bold text-base block">{formatNaira(actualCogs)}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    cogsPct > 30 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {cogsPct.toFixed(1)}% / 30%
                </span>
              </div>
              {openSection === 'cogs' ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
            </div>
          </button>

          {openSection === 'cogs' && (
            <div className="p-4 border-t border-stone-200 bg-stone-50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Beginning Stock Value (+ ₦)</label>
                <input
                  type="number"
                  value={cogsItems.beginningInventory}
                  onChange={(e) => updateCogs('beginningInventory', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Proteins & Fresh Produce (+ ₦)</label>
                <input
                  type="number"
                  value={cogsItems.proteinsAndProduce}
                  onChange={(e) => updateCogs('proteinsAndProduce', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Dry Goods, Oil & Spices (+ ₦)</label>
                <input
                  type="number"
                  value={cogsItems.dryGoodsAndSpices}
                  onChange={(e) => updateCogs('dryGoodsAndSpices', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Takeaway Packs & Foil (+ ₦)</label>
                <input
                  type="number"
                  value={cogsItems.packagingAndDisposables}
                  onChange={(e) => updateCogs('packagingAndDisposables', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-emerald-800 mb-1">
                  Closing / Unused Inventory Leftover (− ₦)
                </label>
                <input
                  type="number"
                  value={cogsItems.closingInventory}
                  onChange={(e) => updateCogs('closingInventory', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-emerald-50 border border-emerald-300 rounded-lg font-medium"
                />
              </div>
            </div>
          )}
        </section>

        {/* 2. Labor Accordion */}
        <section className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'labor' ? null : 'labor')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-stone-50 transition cursor-pointer"
          >
            <div>
              <span className="font-bold text-stone-900">2. Burdened Labor Costs</span>
              <span className="block text-xs text-stone-500">Chefs, Prep Hands, Servers & Staff Logistics</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="font-bold text-base block">{formatNaira(actualLabor)}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    laborPct > 30 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {laborPct.toFixed(1)}% / 30%
                </span>
              </div>
              {openSection === 'labor' ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
            </div>
          </button>

          {openSection === 'labor' && (
            <div className="p-4 border-t border-stone-200 bg-stone-50 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Kitchen & Prep Wages (₦)</label>
                <input
                  type="number"
                  value={laborItems.kitchenPrepWages}
                  onChange={(e) => updateLabor('kitchenPrepWages', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Service & Event Staff (₦)</label>
                <input
                  type="number"
                  value={laborItems.serviceAndEventStaff}
                  onChange={(e) => updateLabor('serviceAndEventStaff', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Staff Feeding & Transport (₦)</label>
                <input
                  type="number"
                  value={laborItems.staffTransportAndFeeding}
                  onChange={(e) => updateLabor('staffTransportAndFeeding', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
            </div>
          )}
        </section>

        {/* 3. Overhead Accordion */}
        <section className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'overhead' ? null : 'overhead')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-stone-50 transition cursor-pointer"
          >
            <div>
              <span className="font-bold text-stone-900">3. Operating Overhead & Energy</span>
              <span className="block text-xs text-stone-500">Generator Fuel, Cooking Gas, Venue/Rent & Dispatch</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="font-bold text-base block">{formatNaira(actualOverhead)}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    overheadPct > 30 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {overheadPct.toFixed(1)}% / 30%
                </span>
              </div>
              {openSection === 'overhead' ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
            </div>
          </button>

          {openSection === 'overhead' && (
            <div className="p-4 border-t border-stone-200 bg-stone-50 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Generator Fuel / Diesel (₦)</label>
                <input
                  type="number"
                  value={overheadItems.generatorFuelAndDiesel}
                  onChange={(e) => updateOverhead('generatorFuelAndDiesel', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Cooking Gas / LPG (₦)</label>
                <input
                  type="number"
                  value={overheadItems.cookingGasLPG}
                  onChange={(e) => updateOverhead('cookingGasLPG', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Venue / Kitchen Rent (₦)</label>
                <input
                  type="number"
                  value={overheadItems.venueOrRentAllocation}
                  onChange={(e) => updateOverhead('venueOrRentAllocation', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Dispatch & Logistics (₦)</label>
                <input
                  type="number"
                  value={overheadItems.dispatchAndLogistics}
                  onChange={(e) => updateOverhead('dispatchAndLogistics', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Marketing, Paystack / POS Fees (₦)
                </label>
                <input
                  type="number"
                  value={overheadItems.marketingAndPosFees}
                  onChange={(e) => updateOverhead('marketingAndPosFees', Number(e.target.value) || 0)}
                  className="w-full p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Reverse Plate Pricing Tool */}
      <section className="bg-stone-900 text-white p-5 rounded-xl shadow-md">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
          Menu Plate Reverse-Pricing Engine
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block text-xs text-stone-300 mb-1">Raw Ingredient + Pack Cost per Plate (₦)</label>
            <input
              type="number"
              value={plateIngredientCost}
              onChange={(e) => setPlateIngredientCost(Number(e.target.value) || 0)}
              className="w-full p-2.5 rounded-lg bg-stone-800 border border-stone-700 text-white font-medium"
            />
          </div>
          <div className="bg-stone-800 px-4 py-2.5 rounded-lg border border-stone-700">
            <span className="block text-xs text-stone-400">Minimum Selling Price (for 30% COGS)</span>
            <span className="text-xl font-bold text-emerald-400">{formatNaira(recommendedPlatePrice)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}