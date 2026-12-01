import React, { useState } from 'react';
import { Download, ArrowRightLeft } from 'lucide-react';
import type { DraftState } from '../hooks/useHospitalityStorage';

type MenuItem = DraftState['menuItems'][number];

interface Props {
  items: MenuItem[];
  setState: React.Dispatch<React.SetStateAction<DraftState>>;
  onSyncToAudit: () => void;
}

export function BlendedMenuMatrixTab({ items, setState, onSyncToAudit }: Props) {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<MenuItem['category']>('Main');
  const [newCost, setNewCost] = useState<string>('');
  const [newPrice, setNewPrice] = useState<string>('');
  const [newUnits, setNewUnits] = useState<string>('');

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCost || !newPrice || !newUnits) return;

    const item: MenuItem = {
      id: Date.now().toString(),
      name: newName.trim(),
      category: newCategory,
      unitCost: Number(newCost) || 0,
      sellingPrice: Number(newPrice) || 0,
      unitsSold: Number(newUnits) || 0,
    };

    setState((prev) => ({ ...prev, menuItems: [...prev.menuItems, item] }));
    setNewName('');
    setNewCost('');
    setNewPrice('');
    setNewUnits('');
  };

  const updateItemField = (id: string, field: keyof MenuItem, value: number) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((item) =>
        item.id === id ? { ...item, [field]: Math.max(0, value) } : item
      ),
    }));
  };

  const removeItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((item) => item.id !== id),
    }));
  };

  const totalUnits = items.reduce((sum, i) => sum + i.unitsSold, 0);
  const totalRevenue = items.reduce((sum, i) => sum + i.sellingPrice * i.unitsSold, 0);
  const totalCogs = items.reduce((sum, i) => sum + i.unitCost * i.unitsSold, 0);
  const totalContributionMargin = totalRevenue - totalCogs;

  const blendedCogsPct = totalRevenue > 0 ? (totalCogs / totalRevenue) * 100 : 0;
  const weightedAvgUnitCM = totalUnits > 0 ? totalContributionMargin / totalUnits : 0;
  const popularityThresholdPct = items.length > 0 ? (100 / items.length) * 0.7 : 0;
  const cogsDeltaPts = blendedCogsPct - 30;

  const getClassification = (item: MenuItem) => {
    const unitCM = item.sellingPrice - item.unitCost;
    const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
    const isHighProfit = unitCM >= weightedAvgUnitCM;
    const isHighPop = mixPct >= popularityThresholdPct;

    if (isHighProfit && isHighPop) {
      return {
        label: 'Star',
        badge: 'bg-[#E5EFE8] text-[#173B27]',
        dot: '#173B27',
      };
    }
    if (!isHighProfit && isHighPop) {
      return {
        label: 'Plowhorse',
        badge: 'bg-[#FBF0D9] text-[#9C6114]',
        dot: '#D98A2B',
      };
    }
    if (isHighProfit && !isHighPop) {
      return {
        label: 'Puzzle',
        badge: 'bg-[#E3EEF7] text-[#1E5682]',
        dot: '#2D7BB8',
      };
    }
    return {
      label: 'Dog',
      badge: 'bg-[#FBE8E5] text-[#A83226]',
      dot: '#B83A2D',
    };
  };

  const formatNaira = (val: number) => '₦' + Math.round(val).toLocaleString('en-US');

  const exportMenuCSV = () => {
    const headers = [
      'Dish Name',
      'Category',
      'Unit Cost (NGN)',
      'Selling Price (NGN)',
      'Item COGS %',
      'Unit CM (NGN)',
      'Units Sold',
      'Sales Mix %',
      'Total Revenue (NGN)',
      'Total COGS (NGN)',
      'Total CM (NGN)',
      'Menu Matrix Class',
    ];

    const rows = items.map((item) => {
      const itemCogsPct = item.sellingPrice > 0 ? (item.unitCost / item.sellingPrice) * 100 : 0;
      const unitCM = item.sellingPrice - item.unitCost;
      const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
      return [
        `"${item.name}"`,
        item.category,
        item.unitCost,
        item.sellingPrice,
        `${itemCogsPct.toFixed(1)}%`,
        unitCM,
        item.unitsSold,
        `${mixPct.toFixed(1)}%`,
        item.sellingPrice * item.unitsSold,
        item.unitCost * item.unitsSold,
        unitCM * item.unitsSold,
        getClassification(item).label,
      ];
    });

    const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blended_menu_matrix_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Compute plot coordinates for the 4-Quadrant Map
  const maxMix = Math.max(popularityThresholdPct * 2, ...items.map((i) => (totalUnits > 0 ? (i.unitsSold / totalUnits) * 100 : 0)), 1);
  const maxCM = Math.max(weightedAvgUnitCM * 2, ...items.map((i) => i.sellingPrice - i.unitCost), 1);

  return (
    <div className="space-y-5">
      {/* Header & Top Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-[28px] font-bold text-[#1A241E] leading-tight">
            Menu matrix
          </h2>
          <p className="text-xs text-[#6B726D] mt-0.5">
            Blended food cost and quadrant classification, weighted by portions sold.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSyncToAudit}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#D98A2B] hover:bg-[#C27820] text-[#1A241E] text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Sync sales &amp; COGS to audit</span>
          </button>

          <button
            type="button"
            onClick={exportMenuCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCFBF7] hover:bg-[#EFECE4] text-[#1A241E] text-xs font-semibold rounded-xl border border-[#DFD8C8] shadow-2xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#173B27]" />
            <span>Export matrix CSV</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Blended Menu COGS (Dark Forest Card) */}
        <div className="bg-[#173B27] text-white p-4 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A4BFA9]">
                Blended menu COGS
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  cogsDeltaPts > 0
                    ? 'bg-[#F3C65F] text-[#173B27]'
                    : 'bg-[#7CC494] text-[#173B27]'
                }`}
              >
                {cogsDeltaPts > 0 ? `+${cogsDeltaPts.toFixed(1)} pts` : `${cogsDeltaPts.toFixed(1)} pts`}
              </span>
            </div>
            <div className="text-3xl font-extrabold mt-2">{blendedCogsPct.toFixed(1)}%</div>
          </div>

          <div className="mt-3">
            <div className="relative h-1.5 bg-[#264E38] rounded-full">
              <div
                className="h-full rounded-full bg-[#F3C65F]"
                style={{ width: `${Math.min(100, (blendedCogsPct / 40) * 100)}%` }}
              />
              {/* 30% Target Tick (30/40 = 75%) */}
              <div className="absolute -top-1 bottom-[-4px] w-[1.5px] bg-white" style={{ left: '75%' }} />
            </div>
            <p className="text-[11px] text-[#C5D8C9] mt-2">
              {blendedCogsPct > 30
                ? 'Over the 30% target. Push drinks and sides.'
                : 'Within the 30% hospitality target.'}
            </p>
          </div>
        </div>

        {/* Total Gross Menu Sales */}
        <div className="bg-[#FCFBF7] p-4 rounded-2xl border border-[#E3DDD0] shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D]">
            Total gross menu sales
          </span>
          <div className="text-2xl font-extrabold text-[#1A241E] my-2">{formatNaira(totalRevenue)}</div>
          <p className="text-[11px] text-[#6B726D]">
            {totalUnits.toLocaleString()} portions sold across {items.length} items
          </p>
        </div>

        {/* Total Contribution Margin */}
        <div className="bg-[#FCFBF7] p-4 rounded-2xl border border-[#E3DDD0] shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D]">
            Total contribution margin
          </span>
          <div className="text-2xl font-extrabold text-[#173B27] my-2">
            {formatNaira(totalContributionMargin)}
          </div>
          <p className="text-[11px] text-[#6B726D]">Covers labor, overhead and net profit</p>
        </div>

        {/* Matrix Benchmarks */}
        <div className="bg-[#F2EFE7] p-4 rounded-2xl border border-[#E3DDD0] flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B726D]">
            Matrix benchmarks
          </span>
          <div className="space-y-2 my-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#6B726D]">Average CM</span>
              <span className="font-extrabold text-[#1A241E]">{formatNaira(weightedAvgUnitCM)} / item</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6B726D]">Popularity cutoff</span>
              <span className="font-extrabold text-[#1A241E]">≥ {popularityThresholdPct.toFixed(1)}% mix</span>
            </div>
          </div>
        </div>
      </section>

      {/* Add Dish Form */}
      <form
        onSubmit={addItem}
        className="bg-[#FCFBF7] p-4 rounded-2xl border border-[#E3DDD0] shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-4">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
            Dish or drink
          </label>
          <input
            type="text"
            placeholder="e.g. Grilled Croaker & Yam"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl text-xs text-[#1A241E] focus:outline-none focus:border-[#173B27]"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
            Category
          </label>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MenuItem['category'])}
            className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl text-xs font-semibold text-[#1A241E] focus:outline-none"
          >
            <option value="Main">Main</option>
            <option value="Protein">Protein</option>
            <option value="Side">Side</option>
            <option value="Drink">Drink</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
            Unit cost (₦)
          </label>
          <input
            type="number"
            placeholder="1500"
            value={newCost}
            onChange={(e) => setNewCost(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl text-xs font-semibold text-right focus:outline-none"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
            Menu price (₦)
          </label>
          <input
            type="number"
            placeholder="4500"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="w-full px-3 py-2 bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl text-xs font-semibold text-right focus:outline-none"
            required
          />
        </div>

        <div className="sm:col-span-2 flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B726D] mb-1">
              Qty sold
            </label>
            <input
              type="number"
              placeholder="40"
              value={newUnits}
              onChange={(e) => setNewUnits(e.target.value)}
              className="w-full px-2.5 py-2 bg-[#F5F2EB] border border-[#E3DDD0] rounded-xl text-xs font-semibold text-right focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 bg-[#173B27] hover:bg-[#102B1C] text-white text-xs font-bold rounded-xl self-end whitespace-nowrap cursor-pointer"
          >
            + Add
          </button>
        </div>
      </form>

      {/* Main Split: Left Menu Table (8 cols) + Right Quadrant Map (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Menu Item Table */}
        <section className="lg:col-span-8 bg-[#FCFBF7] rounded-2xl border border-[#E3DDD0] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#F2EFE7] text-[#6B726D] text-[10px] uppercase tracking-wider border-b border-[#E3DDD0]">
                <tr>
                  <th className="p-3.5">Menu item</th>
                  <th className="p-3.5">Unit cost</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">COGS</th>
                  <th className="p-3.5">Unit CM</th>
                  <th className="p-3.5">Sold / Mix</th>
                  <th className="p-3.5">Quadrant</th>
                  <th className="p-3.5 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4D7]">
                {items.map((item) => {
                  const itemCogsPct = item.sellingPrice > 0 ? (item.unitCost / item.sellingPrice) * 100 : 0;
                  const unitCM = item.sellingPrice - item.unitCost;
                  const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
                  const classification = getClassification(item);

                  return (
                    <tr key={item.id} className="hover:bg-[#F7F4EC]">
                      <td className="p-3.5">
                        <div className="font-bold text-[#1A241E]">{item.name}</div>
                        <div className="text-[11px] text-[#6B726D]">{item.category}</div>
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={item.unitCost}
                          onChange={(e) => updateItemField(item.id, 'unitCost', Number(e.target.value))}
                          className="w-20 px-2 py-1.5 bg-[#F5F2EB] border border-[#E3DDD0] rounded-lg text-right font-semibold"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          value={item.sellingPrice}
                          onChange={(e) => updateItemField(item.id, 'sellingPrice', Number(e.target.value))}
                          className="w-20 px-2 py-1.5 bg-[#F5F2EB] border border-[#E3DDD0] rounded-lg text-right font-semibold"
                        />
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`font-bold ${
                            itemCogsPct > 35
                              ? 'text-[#B83A2D]'
                              : itemCogsPct > 30
                              ? 'text-[#C27820]'
                              : 'text-[#173B27]'
                          }`}
                        >
                          {itemCogsPct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-[#1A241E]">{formatNaira(unitCM)}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={item.unitsSold}
                            onChange={(e) => updateItemField(item.id, 'unitsSold', Number(e.target.value))}
                            className="w-14 px-2 py-1 bg-[#F5F2EB] border border-[#E3DDD0] rounded-lg text-right font-semibold"
                          />
                          <div className="w-14">
                            <div className="text-[10px] font-bold text-[#1A241E]">{mixPct.toFixed(1)}%</div>
                            <div className="h-1 bg-[#EAE4D7] rounded-full mt-0.5">
                              <div
                                className="h-full bg-[#173B27] rounded-full"
                                style={{ width: `${Math.min(100, (mixPct / 40) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${classification.badge}`}
                        >
                          {classification.label}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-[#8C938E] hover:text-[#B83A2D] font-bold px-1.5 cursor-pointer"
                          title="Remove dish"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer Totals */}
          <div className="bg-[#F2EFE7] px-4 py-2.5 border-t border-[#E3DDD0] flex flex-wrap items-center justify-between text-[11px] text-[#6B726D]">
            <span>{items.length} menu items</span>
            <span className="font-semibold text-[#1A241E]">
              {totalUnits} portions • {formatNaira(totalRevenue)} gross •{' '}
              {formatNaira(totalContributionMargin)} contribution margin
            </span>
          </div>
        </section>

        {/* Right: Visual Quadrant Map & Legend */}
        <section className="lg:col-span-4 bg-[#FCFBF7] p-5 rounded-2xl border border-[#E3DDD0] shadow-2xs">
          <h3 className="font-serif text-lg font-bold text-[#1A241E]">Quadrant map</h3>
          <p className="text-[11px] text-[#6B726D] mt-0.5">
            Popularity against contribution margin
          </p>

          {/* 2x2 Quadrant Canvas */}
          <div className="relative h-56 mt-4 rounded-xl overflow-hidden border border-[#E3DDD0] grid grid-cols-2 grid-rows-2 text-[9px] font-bold tracking-wider uppercase">
            {/* Top-Left: Puzzle */}
            <div className="bg-[#EBF2F7] p-2 text-[#487599] border-r border-b border-dashed border-[#CBD4CD]">
              Puzzle
            </div>
            {/* Top-Right: Star */}
            <div className="bg-[#E6EFE9] p-2 text-right text-[#2E5E42] border-b border-dashed border-[#CBD4CD]">
              Star
            </div>
            {/* Bottom-Left: Dog */}
            <div className="bg-[#F9ECEA] p-2 flex items-end text-[#A3483E] border-r border-dashed border-[#CBD4CD]">
              Dog
            </div>
            {/* Bottom-Right: Plowhorse */}
            <div className="bg-[#FBF2E1] p-2 flex items-end justify-end text-[#9C6A24]">
              Plowhorse
            </div>

            {/* Plotted Dish Dots */}
            {items.map((item) => {
              const unitCM = item.sellingPrice - item.unitCost;
              const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
              const cls = getClassification(item);
              const leftPct = Math.max(10, Math.min(88, (mixPct / maxMix) * 100));
              const bottomPct = Math.max(12, Math.min(86, (unitCM / maxCM) * 100));
              const shortLabel = item.name.split(' ')[0];

              return (
                <div
                  key={item.id}
                  style={{ left: `${leftPct}%`, bottom: `${bottomPct}%` }}
                  className="absolute -translate-x-1/2 translate-y-1/2 flex flex-col items-center pointer-events-none"
                >
                  <span className="text-[9px] font-extrabold text-[#1A241E] bg-white/85 px-1 rounded shadow-2xs mb-0.5 whitespace-nowrap">
                    {shortLabel}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: cls.dot }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider text-[#6B726D] mt-1.5">
            <span>↑ Higher margin</span>
            <span>More popular →</span>
          </div>

          {/* Action Legend */}
          <div className="mt-4 pt-3 border-t border-[#EAE4D7] space-y-2.5 text-[11px]">
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5EFE8] text-[#173B27] shrink-0 w-18 text-center">
                Star
              </span>
              <span className="text-[#5C6660]">Keep the recipe strict and feature it prominently.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBF0D9] text-[#9C6114] shrink-0 w-18 text-center">
                Plowhorse
              </span>
              <span className="text-[#5C6660]">Bundle with high-margin drinks or tweak the price.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E3EEF7] text-[#1E5682] shrink-0 w-18 text-center">
                Puzzle
              </span>
              <span className="text-[#5C6660]">Reposition on the menu or promote harder.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBE8E5] text-[#A83226] shrink-0 w-18 text-center">
                Dog
              </span>
              <span className="text-[#5C6660]">Rework the dish or remove it.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}