import React, { useState } from 'react';
import { Download, ArrowRightLeft, Trash2 } from 'lucide-react';
import type { HospitalitySnapshot } from '../hooks/useHospitalityStorage';

type DraftState = Omit<HospitalitySnapshot, 'id' | 'name' | 'savedAt'>;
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

    setState((prev) => ({
      ...prev,
      menuItems: [...prev.menuItems, item],
    }));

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

  // Volume-Weighted Blended Totals
  const totalUnits = items.reduce((sum, i) => sum + i.unitsSold, 0);
  const totalRevenue = items.reduce((sum, i) => sum + i.sellingPrice * i.unitsSold, 0);
  const totalCogs = items.reduce((sum, i) => sum + i.unitCost * i.unitsSold, 0);
  const totalContributionMargin = totalRevenue - totalCogs;

  const blendedCogsPct = totalRevenue > 0 ? (totalCogs / totalRevenue) * 100 : 0;
  const weightedAvgUnitCM = totalUnits > 0 ? totalContributionMargin / totalUnits : 0;
  const popularityThresholdPct = items.length > 0 ? (100 / items.length) * 0.7 : 0;

  const getClassification = (item: MenuItem) => {
    const unitCM = item.sellingPrice - item.unitCost;
    const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
    const isHighProfit = unitCM >= weightedAvgUnitCM;
    const isHighPop = mixPct >= popularityThresholdPct;

    if (isHighProfit && isHighPop) {
      return {
        label: 'Star',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        action: 'Keep recipe strict & feature prominently',
      };
    }
    if (!isHighProfit && isHighPop) {
      return {
        label: 'Plowhorse',
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        action: 'Bundle with high-margin drinks or tweak price',
      };
    }
    if (isHighProfit && !isHighPop) {
      return {
        label: 'Puzzle',
        badge: 'bg-sky-100 text-sky-800 border-sky-200',
        action: 'Upsell via server prompts & tasting photos',
      };
    }
    return {
      label: 'Dog',
      badge: 'bg-rose-100 text-rose-800 border-rose-200',
      action: 'Re-engineer recipe cost or drop from menu',
    };
  };

  const formatNaira = (val: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(val);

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
      const itemRev = item.sellingPrice * item.unitsSold;
      const itemTotalCost = item.unitCost * item.unitsSold;
      const itemTotalCM = unitCM * item.unitsSold;
      const cls = getClassification(item).label;

      return [
        `"${item.name}"`,
        item.category,
        item.unitCost,
        item.sellingPrice,
        `${itemCogsPct.toFixed(1)}%`,
        unitCM,
        item.unitsSold,
        `${mixPct.toFixed(1)}%`,
        itemRev,
        itemTotalCost,
        itemTotalCM,
        cls,
      ];
    });

    rows.push([]);
    rows.push([
      'BLENDED MENU TOTALS',
      '',
      '',
      '',
      `${blendedCogsPct.toFixed(1)}%`,
      Math.round(weightedAvgUnitCM),
      totalUnits,
      '100.0%',
      totalRevenue,
      totalCogs,
      totalContributionMargin,
      blendedCogsPct <= 30 ? 'ON TARGET (<=30%)' : 'OVER 30% CEILING',
    ]);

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

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onSyncToAudit}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
        >
          <ArrowRightLeft className="w-4 h-4" />
          Sync Sales &amp; COGS to 30:30:30:10 Audit
        </button>
        <button
          type="button"
          onClick={exportMenuCSV}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Matrix CSV
        </button>
      </div>

      {/* Blended KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`p-4 rounded-xl border ${
            blendedCogsPct > 30 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Blended Menu COGS %
          </span>
          <div className="text-2xl font-bold mt-1 text-stone-900">{blendedCogsPct.toFixed(1)}%</div>
          <p className="text-xs mt-1 text-stone-600">
            {blendedCogsPct <= 30
              ? 'Within the 30.0% hospitality ceiling.'
              : `${(blendedCogsPct - 30).toFixed(1)}% over target—push Drinks/Sides.`}
          </p>
        </div>

        <div className="p-4 rounded-xl border bg-white border-stone-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Total Gross Menu Sales
          </span>
          <div className="text-2xl font-bold mt-1 text-stone-900">{formatNaira(totalRevenue)}</div>
          <p className="text-xs mt-1 text-stone-500">{totalUnits.toLocaleString()} total portions sold</p>
        </div>

        <div className="p-4 rounded-xl border bg-white border-stone-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Total Contribution Margin
          </span>
          <div className="text-2xl font-bold mt-1 text-emerald-700">
            {formatNaira(totalContributionMargin)}
          </div>
          <p className="text-xs mt-1 text-stone-500">Covers Labor, Overhead &amp; Net Profit</p>
        </div>

        <div className="p-4 rounded-xl border bg-white border-stone-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Matrix Benchmarks
          </span>
          <div className="text-sm font-bold mt-1.5 text-stone-900">
            Avg CM: {formatNaira(weightedAvgUnitCM)} / item
          </div>
          <p className="text-xs mt-1 text-stone-500">
            Popularity Cutoff: ≥ {popularityThresholdPct.toFixed(1)}% mix
          </p>
        </div>
      </section>

      {/* Add Dish Form */}
      <form
        onSubmit={addItem}
        className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-stone-600 mb-1">Dish / Drink Name</label>
          <input
            type="text"
            placeholder="e.g. Grilled Croaker & Yam"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full p-2 border border-stone-300 rounded-lg text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Category</label>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MenuItem['category'])}
            className="w-full p-2 border border-stone-300 rounded-lg text-sm bg-white"
          >
            <option value="Main">Main</option>
            <option value="Protein">Protein</option>
            <option value="Side">Side</option>
            <option value="Drink">Drink</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Unit Cost (₦)</label>
          <input
            type="number"
            placeholder="1500"
            value={newCost}
            onChange={(e) => setNewCost(e.target.value)}
            className="w-full p-2 border border-stone-300 rounded-lg text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Menu Price (₦)</label>
          <input
            type="number"
            placeholder="4500"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="w-full p-2 border border-stone-300 rounded-lg text-sm"
            required
          />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-stone-600 mb-1">Qty Sold</label>
            <input
              type="number"
              placeholder="40"
              value={newUnits}
              onChange={(e) => setNewUnits(e.target.value)}
              className="w-full p-2 border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold rounded-lg self-end cursor-pointer"
          >
            Add
          </button>
        </div>
      </form>

      {/* Interactive Menu Matrix Table */}
      <section className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-stone-100 text-stone-600 text-xs uppercase border-b border-stone-200">
            <tr>
              <th className="p-3">Menu Item</th>
              <th className="p-3">Unit Cost (₦)</th>
              <th className="p-3">Selling Price (₦)</th>
              <th className="p-3">Item COGS %</th>
              <th className="p-3">Unit Profit (CM)</th>
              <th className="p-3">Portions Sold</th>
              <th className="p-3">Mix %</th>
              <th className="p-3">Quadrant &amp; Action</th>
              <th className="p-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {items.map((item) => {
              const itemCogsPct = item.sellingPrice > 0 ? (item.unitCost / item.sellingPrice) * 100 : 0;
              const unitCM = item.sellingPrice - item.unitCost;
              const mixPct = totalUnits > 0 ? (item.unitsSold / totalUnits) * 100 : 0;
              const classification = getClassification(item);

              return (
                <tr key={item.id} className="hover:bg-stone-50/80">
                  <td className="p-3">
                    <div className="font-semibold text-stone-900">{item.name}</div>
                    <span className="text-xs text-stone-400">{item.category}</span>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={item.unitCost}
                      onChange={(e) => updateItemField(item.id, 'unitCost', Number(e.target.value))}
                      className="w-24 p-1.5 border border-stone-300 rounded text-sm bg-white"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={item.sellingPrice}
                      onChange={(e) => updateItemField(item.id, 'sellingPrice', Number(e.target.value))}
                      className="w-24 p-1.5 border border-stone-300 rounded text-sm bg-white"
                    />
                  </td>
                  <td className="p-3">
                    <span
                      className={`font-semibold ${
                        itemCogsPct > 30 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {itemCogsPct.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-3 font-medium text-stone-900">{formatNaira(unitCM)}</td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={item.unitsSold}
                      onChange={(e) => updateItemField(item.id, 'unitsSold', Number(e.target.value))}
                      className="w-20 p-1.5 border border-stone-300 rounded text-sm bg-white"
                    />
                  </td>
                  <td className="p-3 text-stone-600">{mixPct.toFixed(1)}%</td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${classification.badge}`}
                    >
                      {classification.label}
                    </span>
                    <span className="block text-xs text-stone-500 mt-1">{classification.action}</span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}