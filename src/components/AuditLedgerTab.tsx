import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import type { DraftState } from '../hooks/useHospitalityStorage';

interface Props {
  state: DraftState;
  setState: React.Dispatch<React.SetStateAction<DraftState>>;
}

export function AuditLedgerTab({ state, setState }: Props) {
  const [openSection, setOpenSection] = useState<'cogs' | 'labor' | 'overhead' | null>('cogs');
  const [plateIngredientCost, setPlateIngredientCost] = useState<number>(1800);

  const { revenue, cogsItems, laborItems, overheadItems } = state;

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

  const targetCogs = revenue * 0.3;
  const targetLabor = revenue * 0.3;
  const targetOverhead = revenue * 0.3;
  const targetProfit = revenue * 0.1;

  const actualProfit = revenue - (actualCogs + actualLabor + actualOverhead);
  const cogsPct = revenue > 0 ? (actualCogs / revenue) * 100 : 0;
  const laborPct = revenue > 0 ? (actualLabor / revenue) * 100 : 0;
  const overheadPct = revenue > 0 ? (actualOverhead / revenue) * 100 : 0;
  const profitPct = revenue > 0 ? (actualProfit / revenue) * 100 : 0;
  const primeCostPct = cogsPct + laborPct;
  const primeCostTotal = actualCogs + actualLabor;
  const primeCostCeiling = targetCogs + targetLabor;

  const recommendedPlatePrice = plateIngredientCost / 0.3;

  const formatNaira = (val: number) =>
    '₦' + Math.round(val).toLocaleString('en-US');

  const updateCogs = (field: keyof DraftState['cogsItems'], val: number) => {
    setState((prev) => ({ ...prev, cogsItems: { ...prev.cogsItems, [field]: val } }));
  };

  const updateLabor = (field: keyof DraftState['laborItems'], val: number) => {
    setState((prev) => ({ ...prev, laborItems: { ...prev.laborItems, [field]: val } }));
  };

  const updateOverhead = (field: keyof DraftState['overheadItems'], val: number) => {
    setState((prev) => ({ ...prev, overheadItems: { ...prev.overheadItems, [field]: val } }));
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
      ['PRIME COST', 'COGS + Labor Combined', primeCostTotal, `${primeCostPct.toFixed(1)}%`, '60.0% Max'],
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

  // Proportional bar widths for "Where the naira goes"
  const safeRev = Math.max(revenue, 1);
  const wCogs = Math.min(100, (actualCogs / safeRev) * 100);
  const wLabor = Math.min(100 - wCogs, (actualLabor / safeRev) * 100);
  const wOverhead = Math.min(100 - wCogs - wLabor, (actualOverhead / safeRev) * 100);
  const wProfit = Math.max(0, Math.min(100 - wCogs - wLabor - wOverhead, (actualProfit / safeRev) * 100));

  return (
    <div className="space-y-5">
      {/* Page Title & Export CSV */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-[28px] font-bold text-[#1A241E] leading-tight">
            30:30:30:10 audit
          </h2>
          <p className="text-xs text-[#6B726D] mt-0.5">
            Compare an event or month against the 30% COGS, 30% labor, 30% overhead and 10% profit rule.
          </p>
        </div>

        <button
          type="button"
          onClick={exportItemizedCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCFBF7] hover:bg-[#EFECE4] text-[#1A241E] text-xs font-semibold rounded-xl border border-[#DFD8C8] shadow-2xs self-start sm:self-auto transition cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#173B27]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Total Gross Sales & 4 Benchmark Pills */}
      <section className="bg-[#FCFBF7] p-4 rounded-2xl border border-[#E3DDD0] shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1.5">
              Total gross sales / event revenue
            </label>
            <div className="flex items-center bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl px-3.5 py-2">
              <span className="text-sm font-semibold text-[#6B726D] mr-2">₦</span>
              <input
                type="number"
                value={revenue}
                onChange={(e) => setState((prev) => ({ ...prev, revenue: Number(e.target.value) || 0 }))}
                className="w-full bg-transparent text-lg font-extrabold text-[#1A241E] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-[#F5F2EB] p-3 rounded-xl border border-[#EAE4D7]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#6B726D]">
                <span className="w-2 h-2 rounded-full bg-[#173B27]" />
                <span>30% COGS cap</span>
              </div>
              <div className="text-sm font-extrabold text-[#1A241E] mt-1">{formatNaira(targetCogs)}</div>
            </div>

            <div className="bg-[#F5F2EB] p-3 rounded-xl border border-[#EAE4D7]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#6B726D]">
                <span className="w-2 h-2 rounded-full bg-[#D98A2B]" />
                <span>30% labor cap</span>
              </div>
              <div className="text-sm font-extrabold text-[#1A241E] mt-1">{formatNaira(targetLabor)}</div>
            </div>

            <div className="bg-[#F5F2EB] p-3 rounded-xl border border-[#EAE4D7]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#6B726D]">
                <span className="w-2 h-2 rounded-full bg-[#6A9B7E]" />
                <span>30% overhead cap</span>
              </div>
              <div className="text-sm font-extrabold text-[#1A241E] mt-1">{formatNaira(targetOverhead)}</div>
            </div>

            <div className="bg-[#F5F2EB] p-3 rounded-xl border border-[#EAE4D7]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#6B726D]">
                <span className="w-2 h-2 rounded-full bg-[#9DB8A7]" />
                <span>10% profit goal</span>
              </div>
              <div className="text-sm font-extrabold text-[#1A241E] mt-1">{formatNaira(targetProfit)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Prime Cost & Dark Forest Net Profit Hero Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Prime Cost Card */}
        <div className="bg-[#FCFBF7] p-5 rounded-2xl border border-[#E3DDD0] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D]">
                Prime cost (COGS + Labor)
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${primeCostPct > 60
                    ? 'bg-[#FDF2F0] text-[#B83A2D]'
                    : 'bg-[#E5EFE8] text-[#173B27]'
                  }`}
              >
                {primeCostPct > 60 ? 'Over ceiling' : 'Within ceiling'}
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="text-3xl font-extrabold text-[#1A241E]">{primeCostPct.toFixed(1)}%</span>
              <span className="text-xs font-semibold text-[#6B726D]">{formatNaira(primeCostTotal)}</span>
            </div>
          </div>

          <div className="mt-4">
            {/* Progress Track with 60% Marker */}
            <div className="relative h-2 bg-[#EAE4D7] rounded-full overflow-visible">
              <div
                className={`h-full rounded-full transition-all ${primeCostPct > 60 ? 'bg-[#B83A2D]' : 'bg-[#173B27]'
                  }`}
                style={{ width: `${Math.min(100, (primeCostPct / 75) * 100)}%` }}
              />
              {/* 60% Ceiling Tick (60 / 75 = 80%) */}
              <div
                className="absolute -top-1.5 bottom-[-6px] w-[1.5px] bg-[#1A241E]"
                style={{ left: '80%' }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#6B726D] mt-2">
              <span>
                {primeCostTotal <= primeCostCeiling
                  ? `${formatNaira(primeCostCeiling - primeCostTotal)} under the 60% industry ceiling`
                  : `${formatNaira(primeCostTotal - primeCostCeiling)} over the 60% industry ceiling`}
              </span>
              <span className="font-semibold text-[#1A241E]">Ceiling 60%</span>
            </div>
          </div>
        </div>

        {/* Net Profit Margin Card (Deep Forest Green) */}
        <div className="bg-[#173B27] text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A4BFA9]">
                Net profit margin
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3C65F] text-[#173B27]">
                Target ≥ 10%
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold text-white">{formatNaira(actualProfit)}</span>
              <span className="text-sm font-bold text-[#A4BFA9]">{profitPct.toFixed(1)}%</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="relative h-2 bg-[#264E38] rounded-full overflow-visible">
              <div
                className="h-full rounded-full bg-[#F3C65F] transition-all"
                style={{ width: `${Math.max(0, Math.min(100, (profitPct / 20) * 100))}%` }}
              />
              {/* 10% Target Tick (10 / 20 = 50%) */}
              <div
                className="absolute -top-1.5 bottom-[-6px] w-[1.5px] bg-white/80"
                style={{ left: '50%' }}
              />
            </div>

            <div className="text-[11px] text-[#C5D8C9] mt-2">
              {actualProfit >= targetProfit
                ? `Exceeds the 10% target by ${formatNaira(actualProfit - targetProfit)}.`
                : `Short of the 10% target by ${formatNaira(targetProfit - actualProfit)}.`}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace: Left Drawers (8 cols) + Right Summary & Reverse Pricer (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: 3 Collapsible Drawers */}
        <div className="lg:col-span-8 space-y-4">
          {/* 1. Cost of goods sold */}
          <section className="bg-[#FCFBF7] rounded-2xl border border-[#E3DDD0] shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'cogs' ? null : 'cogs')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-[#F7F4EC] transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-[#173B27] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <div className="text-sm font-bold text-[#1A241E]">Cost of goods sold</div>
                  <div className="text-[11px] text-[#6B726D]">
                    Inventory-adjusted: beginning stock + purchases − closing stock
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#1A241E]">{formatNaira(actualCogs)}</div>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${cogsPct > 30 ? 'bg-[#FDF2F0] text-[#B83A2D]' : 'bg-[#E5EFE8] text-[#173B27]'
                      }`}
                  >
                    {cogsPct.toFixed(1)}% of 30%
                  </span>
                </div>
                {openSection === 'cogs' ? (
                  <ChevronUp className="w-4 h-4 text-[#6B726D]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6B726D]" />
                )}
              </div>
            </button>

            {/* Thin Threshold Bar */}
            <div className="px-4 pb-2">
              <div className="h-1 bg-[#EAE4D7] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${cogsPct > 30 ? 'bg-[#B83A2D]' : 'bg-[#173B27]'}`}
                  style={{ width: `${Math.min(100, (cogsPct / 30) * 100)}%` }}
                />
              </div>
            </div>

            {openSection === 'cogs' && (
              <div className="p-4 pt-2 border-t border-[#EAE4D7] bg-[#F8F6F0] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                      Beginning stock value (+)
                    </label>
                    <div className="flex items-center bg-white border border-[#E3DDD0] rounded-xl px-3 py-2">
                      <span className="text-[#6B726D] mr-1.5">₦</span>
                      <input
                        type="number"
                        value={cogsItems.beginningInventory}
                        onChange={(e) => updateCogs('beginningInventory', Number(e.target.value) || 0)}
                        className="w-full font-semibold text-[#1A241E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                      Proteins &amp; fresh produce (+)
                    </label>
                    <div className="flex items-center bg-white border border-[#E3DDD0] rounded-xl px-3 py-2">
                      <span className="text-[#6B726D] mr-1.5">₦</span>
                      <input
                        type="number"
                        value={cogsItems.proteinsAndProduce}
                        onChange={(e) => updateCogs('proteinsAndProduce', Number(e.target.value) || 0)}
                        className="w-full font-semibold text-[#1A241E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                      Dry goods, oil &amp; spices (+)
                    </label>
                    <div className="flex items-center bg-white border border-[#E3DDD0] rounded-xl px-3 py-2">
                      <span className="text-[#6B726D] mr-1.5">₦</span>
                      <input
                        type="number"
                        value={cogsItems.dryGoodsAndSpices}
                        onChange={(e) => updateCogs('dryGoodsAndSpices', Number(e.target.value) || 0)}
                        className="w-full font-semibold text-[#1A241E] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                      Takeaway packs &amp; foil (+)
                    </label>
                    <div className="flex items-center bg-white border border-[#E3DDD0] rounded-xl px-3 py-2">
                      <span className="text-[#6B726D] mr-1.5">₦</span>
                      <input
                        type="number"
                        value={cogsItems.packagingAndDisposables}
                        onChange={(e) => updateCogs('packagingAndDisposables', Number(e.target.value) || 0)}
                        className="w-full font-semibold text-[#1A241E] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#173B27] mb-1">
                    Closing / unused inventory leftover (−)
                  </label>
                  <div className="flex items-center bg-[#E7F0EA] border border-[#C6D9CC] rounded-xl px-3 py-2">
                    <span className="text-[#173B27] font-semibold mr-1.5">₦</span>
                    <input
                      type="number"
                      value={cogsItems.closingInventory}
                      onChange={(e) => updateCogs('closingInventory', Number(e.target.value) || 0)}
                      className="w-full bg-transparent font-bold text-[#173B27] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Equation Strip */}
                <div className="bg-[#EFECE4] px-3.5 py-2 rounded-xl flex items-center justify-between text-[11px] text-[#5C6660]">
                  <span>
                    {cogsItems.beginningInventory.toLocaleString()} +{' '}
                    {cogsItems.proteinsAndProduce.toLocaleString()} +{' '}
                    {cogsItems.dryGoodsAndSpices.toLocaleString()} +{' '}
                    {cogsItems.packagingAndDisposables.toLocaleString()} −{' '}
                    {cogsItems.closingInventory.toLocaleString()}
                  </span>
                  <span className="font-extrabold text-[#1A241E]">= {formatNaira(actualCogs)}</span>
                </div>
              </div>
            )}
          </section>

          {/* 2. Burdened labor costs */}
          <section className="bg-[#FCFBF7] rounded-2xl border border-[#E3DDD0] shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'labor' ? null : 'labor')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-[#F7F4EC] transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-[#D98A2B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <div className="text-sm font-bold text-[#1A241E]">Burdened labor costs</div>
                  <div className="text-[11px] text-[#6B726D]">
                    Chefs, prep hands, servers and staff logistics
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#1A241E]">{formatNaira(actualLabor)}</div>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${laborPct > 30 ? 'bg-[#FDF2F0] text-[#B83A2D]' : 'bg-[#E5EFE8] text-[#173B27]'
                      }`}
                  >
                    {laborPct.toFixed(1)}% of 30%
                  </span>
                </div>
                {openSection === 'labor' ? (
                  <ChevronUp className="w-4 h-4 text-[#6B726D]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6B726D]" />
                )}
              </div>
            </button>

            <div className="px-4 pb-2">
              <div className="h-1 bg-[#EAE4D7] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D98A2B]"
                  style={{ width: `${Math.min(100, (laborPct / 30) * 100)}%` }}
                />
              </div>
            </div>

            {openSection === 'labor' && (
              <div className="p-4 pt-3 border-t border-[#EAE4D7] bg-[#F8F6F0] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Kitchen &amp; prep wages (₦)
                  </label>
                  <input
                    type="number"
                    value={laborItems.kitchenPrepWages}
                    onChange={(e) => updateLabor('kitchenPrepWages', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Service &amp; event staff (₦)
                  </label>
                  <input
                    type="number"
                    value={laborItems.serviceAndEventStaff}
                    onChange={(e) => updateLabor('serviceAndEventStaff', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Staff feeding &amp; transport (₦)
                  </label>
                  <input
                    type="number"
                    value={laborItems.staffTransportAndFeeding}
                    onChange={(e) => updateLabor('staffTransportAndFeeding', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
              </div>
            )}
          </section>

          {/* 3. Operating overhead & energy */}
          <section className="bg-[#FCFBF7] rounded-2xl border border-[#E3DDD0] shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'overhead' ? null : 'overhead')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-[#F7F4EC] transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-[#6A9B7E] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <div className="text-sm font-bold text-[#1A241E]">Operating overhead &amp; energy</div>
                  <div className="text-[11px] text-[#6B726D]">
                    Generator fuel, cooking gas, venue/rent and dispatch
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#1A241E]">{formatNaira(actualOverhead)}</div>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${overheadPct > 30 ? 'bg-[#FDF2F0] text-[#B83A2D]' : 'bg-[#E5EFE8] text-[#173B27]'
                      }`}
                  >
                    {overheadPct.toFixed(1)}% of 30%
                  </span>
                </div>
                {openSection === 'overhead' ? (
                  <ChevronUp className="w-4 h-4 text-[#6B726D]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6B726D]" />
                )}
              </div>
            </button>

            <div className="px-4 pb-2">
              <div className="h-1 bg-[#EAE4D7] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#6A9B7E]"
                  style={{ width: `${Math.min(100, (overheadPct / 30) * 100)}%` }}
                />
              </div>
            </div>

            {openSection === 'overhead' && (
              <div className="p-4 pt-3 border-t border-[#EAE4D7] bg-[#F8F6F0] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Generator fuel / diesel (₦)
                  </label>
                  <input
                    type="number"
                    value={overheadItems.generatorFuelAndDiesel}
                    onChange={(e) => updateOverhead('generatorFuelAndDiesel', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Cooking gas / LPG (₦)
                  </label>
                  <input
                    type="number"
                    value={overheadItems.cookingGasLPG}
                    onChange={(e) => updateOverhead('cookingGasLPG', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Venue / kitchen rent (₦)
                  </label>
                  <input
                    type="number"
                    value={overheadItems.venueOrRentAllocation}
                    onChange={(e) => updateOverhead('venueOrRentAllocation', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Dispatch &amp; logistics (₦)
                  </label>
                  <input
                    type="number"
                    value={overheadItems.dispatchAndLogistics}
                    onChange={(e) => updateOverhead('dispatchAndLogistics', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
                    Marketing, Paystack / POS fees (₦)
                  </label>
                  <input
                    type="number"
                    value={overheadItems.marketingAndPosFees}
                    onChange={(e) => updateOverhead('marketingAndPosFees', Number(e.target.value) || 0)}
                    className="w-full p-2 bg-white border border-[#E3DDD0] rounded-xl font-semibold"
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: "Where the naira goes" + Reverse-pricing engine */}
        <div className="lg:col-span-4 space-y-4">
          {/* Where the naira goes */}
          <section className="bg-[#FCFBF7] p-5 rounded-2xl border border-[#E3DDD0] shadow-2xs">
            <h3 className="font-serif text-lg font-bold text-[#1A241E]">Where the naira goes</h3>
            <p className="text-[11px] text-[#6B726D] mt-0.5">
              Actual split of {formatNaira(revenue)} against the 30:30:30:10 target
            </p>

            {/* Actual Stacked Bar */}
            <div className="mt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1.5">
                Actual
              </div>
              <div className="h-5 w-full rounded-lg overflow-hidden flex gap-0.5 bg-[#EAE4D7]">
                <div style={{ width: `${wCogs}%` }} className="bg-[#173B27] h-full" />
                <div style={{ width: `${wLabor}%` }} className="bg-[#D98A2B] h-full" />
                <div style={{ width: `${wOverhead}%` }} className="bg-[#6A9B7E] h-full" />
                <div style={{ width: `${wProfit}%` }} className="bg-[#13291D] h-full" />
              </div>
            </div>

            {/* Target Stacked Bar */}
            <div className="mt-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1.5">
                Target
              </div>
              <div className="h-3 w-full rounded-md overflow-hidden flex gap-0.5 opacity-60">
                <div className="w-[30%] bg-[#5B7767] h-full" />
                <div className="w-[30%] bg-[#E8BA7E] h-full" />
                <div className="w-[30%] bg-[#A4C4B1] h-full" />
                <div className="w-[10%] bg-[#CBD6CE] h-full" />
              </div>
            </div>

            {/* Legend Breakdown */}
            <div className="mt-4 pt-3 border-t border-[#EAE4D7] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-[#1A241E]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#173B27]" />
                  <span>COGS</span>
                </div>
                <div>
                  <span className="font-bold text-[#1A241E]">{formatNaira(actualCogs)}</span>{' '}
                  <span className="text-[11px] text-[#6B726D]">{cogsPct.toFixed(1)}% / 30%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-[#1A241E]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#D98A2B]" />
                  <span>Labor</span>
                </div>
                <div>
                  <span className="font-bold text-[#1A241E]">{formatNaira(actualLabor)}</span>{' '}
                  <span className="text-[11px] text-[#6B726D]">{laborPct.toFixed(1)}% / 30%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-[#1A241E]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#6A9B7E]" />
                  <span>Overhead</span>
                </div>
                <div>
                  <span className="font-bold text-[#1A241E]">{formatNaira(actualOverhead)}</span>{' '}
                  <span className="text-[11px] text-[#6B726D]">{overheadPct.toFixed(1)}% / 30%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-[#1A241E]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#13291D]" />
                  <span>Net profit</span>
                </div>
                <div>
                  <span className="font-bold text-[#1A241E]">{formatNaira(actualProfit)}</span>{' '}
                  <span className="text-[11px] text-[#6B726D]">{profitPct.toFixed(1)}% / 10%</span>
                </div>
              </div>
            </div>
          </section>

          {/* Reverse-pricing engine (Dark Forest Card) */}
          <section className="bg-[#1C2A22] text-white p-5 rounded-2xl shadow-sm">
            <h3 className="font-serif text-lg font-bold text-[#F3C65F]">Reverse-pricing engine</h3>
            <p className="text-[11px] text-[#B3BEB7] mt-0.5">
              Minimum price that holds a plate at 30% food cost
            </p>

            <div className="mt-4">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#B3BEB7] mb-1.5">
                Raw ingredient + pack cost per plate
              </label>
              <div className="flex items-center bg-[#27382E] border border-[#384D41] rounded-xl px-3.5 py-2.5">
                <span className="text-sm font-semibold text-[#B3BEB7] mr-2">₦</span>
                <input
                  type="number"
                  value={plateIngredientCost}
                  onChange={(e) => setPlateIngredientCost(Number(e.target.value) || 0)}
                  className="w-full bg-transparent text-sm font-bold text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#2E4036] flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#B3BEB7]">Minimum selling price</div>
                <div className="text-[10px] text-[#8A9990]">
                  {formatNaira(plateIngredientCost)} ÷ 0.30
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#7CC494]">
                {formatNaira(recommendedPlatePrice)}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}