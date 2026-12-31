import { useState } from 'react';
import { Briefcase, Plus } from 'lucide-react';
import type { ChecklistItem } from '../../app/types';
import { calculateChecklistProgress } from '../../core/calculations';
import { AnimatedNumber, CheckboxTick, TabPillGlide } from '../../components/Motion';
import { BottomSheet, Button, Card, ScreenHeader } from '../../components/ui';

interface ChecklistViewProps {
  items: ChecklistItem[];
  onBack: () => void;
  onToggleItem: (id: string) => void;
  onAddItem: (item: Omit<ChecklistItem, 'id'>) => void;
}

type Category = ChecklistItem['category'];
const CATEGORIES: Category[] = ['Mom', 'Baby', 'Partner', 'Documents'];

export function ChecklistView({ items, onBack, onToggleItem, onAddItem }: ChecklistViewProps) {
  const [tab, setTab] = useState<Category>('Mom');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [qty, setQty] = useState('1 pc');
  const [shakeKey, setShakeKey] = useState(0);

  const stats = calculateChecklistProgress(items);
  const visible = items.filter((i) => i.category === tab);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setShakeKey((k) => k + 1);
      return;
    }
    onAddItem({ category: tab, label: label.trim(), qty: qty.trim() || '1', packed: false });
    setLabel('');
    setQty('1 pc');
    setSheetOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader title="Hospital Checklist" onBack={onBack} centered />

      <Card className="rounded-[22px] p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] text-[#596246]">Offline-ready bag list</p>
            <p className="text-[19px] font-semibold text-[#1B1C17] tabular-nums mt-0.5">
              <AnimatedNumber value={stats.packed} /> of {stats.total} packed ·{' '}
              <AnimatedNumber value={`${stats.percent}%`} />
            </p>
          </div>
        </div>
        <div className="mt-3.5 h-2 w-full rounded-full bg-[#F1F5E8] overflow-hidden">
          <div
            className="h-full bg-[#6A7E40] rounded-full transition-all duration-300"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
      </Card>

      <TabPillGlide
        ariaLabel="Hospital checklist categories"
        variant="olive"
        size="sm"
        value={tab}
        onChange={setTab}
        options={CATEGORIES.map((cat) => {
          const catItems = items.filter((i) => i.category === cat);
          const packedCount = catItems.filter((i) => i.packed).length;
          return {
            value: cat,
            label: (
              <span className="tabular-nums">
                {cat}{' '}
                <span className={tab === cat ? 'opacity-85' : 'text-[#596246]'}>
                  {packedCount}/{catItems.length}
                </span>
              </span>
            ),
          };
        })}
      />

      <Card key={tab} className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE] animate-clear-dissolve">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onToggleItem(item.id)}
            className="w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <CheckboxTick checked={item.packed} />
              <span
                className={`text-[15px] font-medium leading-[20px] transition-colors ${
                  item.packed ? 'text-[#596246] line-through' : 'text-[#1B1C17]'
                }`}
              >
                {item.label}
              </span>
            </div>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium tabular-nums shrink-0 ${
                item.packed
                  ? 'bg-[#F1F5E8] text-[#3B4D14]'
                  : 'bg-[#FBFAF1] text-[#596246] border border-[#EAE8DE]'
              }`}
            >
              {item.qty}
            </span>
          </button>
        ))}
      </Card>

      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="w-full min-h-[50px] rounded-[16px] bg-white border border-[#EAE8DE] text-[#3B4D14] text-[14.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#EEF2E2]/50 transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Add custom item</span>
      </button>

      <BottomSheet open={sheetOpen} title={`Add to ${tab} bag`} onClose={() => setSheetOpen(false)}>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div key={shakeKey} className={shakeKey > 0 ? 'animate-error-shake' : ''}>
            <label htmlFor="chk-label" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Item name
            </label>
            <input
              id="chk-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Soft baby towel"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div>
            <label htmlFor="chk-qty" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Quantity / note
            </label>
            <input
              id="chk-qty"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button type="submit" className="w-full">
            Add item
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}
