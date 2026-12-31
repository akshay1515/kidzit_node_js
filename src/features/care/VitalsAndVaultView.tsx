import { useState } from 'react';
import {
  ChevronRight,
  FileText,
  FlaskConical,
  IdCard,
  Lock,
  Paperclip,
  Pill,
  Plus,
  Printer,
  Search,
  Share2,
  Stethoscope,
} from 'lucide-react';
import type { MedicalReport, VitalReading } from '../../app/types';
import { AnimatedNumber, TabPillGlide, TextSwap } from '../../components/Motion';
import { BottomSheet, Button, Card, ScreenHeader } from '../../components/ui';
import {
  computeVitalChartData,
  computeVitalStats,
  formatVitalDelta,
  type VitalTab,
} from './vitalsChartMath';

const VITAL_TABS: { value: VitalTab; label: string }[] = [
  { value: 'weight', label: 'Weight' },
  { value: 'bp', label: 'Blood Pressure' },
  { value: 'sugar', label: 'Blood Sugar' },
];

const VITAL_UNITS: Record<VitalTab, string> = {
  weight: 'kg',
  bp: 'mmHg',
  sugar: 'mg/dL',
};

export function VitalsView({
  readings,
  onBack,
  onAddReading,
  onOpenSummary,
  onToast,
}: {
  readings: VitalReading[];
  onBack: () => void;
  onAddReading: (reading: Omit<VitalReading, 'id'>) => void;
  onOpenSummary: () => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<VitalTab>('weight');
  const [open, setOpen] = useState(false);
  const [valueInput, setValueInput] = useState('');
  const [activePointId, setActivePointId] = useState<string | null>(null);

  const filtered = readings.filter((r) => r.type === tab);
  const latest = filtered[filtered.length - 1];
  const prev = filtered.length > 1 ? filtered[filtered.length - 2] : null;
  const isMonitorAccent = tab === 'sugar' && latest?.status === 'Monitor';
  const strokeColor = isMonitorAccent ? '#D9786C' : '#6A7E40';
  const dotFillColor = isMonitorAccent ? '#B34B3F' : '#3B4D14';
  const gradId = `kidzitVitalGrad-${tab}`;

  const chart = computeVitalChartData(filtered, tab, {
    left: 42,
    right: 292,
    top: 22,
    bottom: 98,
  });
  const stats = computeVitalStats(filtered, tab);
  const deltaLabel = formatVitalDelta(tab, latest, prev);
  const chartAnimKey = `${tab}-${filtered.length}-${latest?.id ?? 'empty'}`;
  const activePoint = activePointId
    ? chart.points.find((p) => p.reading.id === activePointId) ?? null
    : null;

  const handleTabChange = (next: VitalTab) => {
    setTab(next);
    setActivePointId(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(valueInput);
    if (!valueInput.trim() || Number.isNaN(num)) return;
    const label =
      tab === 'weight'
        ? `${num.toFixed(1)} kg`
        : tab === 'bp'
        ? valueInput.includes('/')
          ? valueInput
          : `${Math.round(num)} / 74`
        : `${Math.round(num)} mg/dL`;
    const status: VitalReading['status'] =
      tab === 'sugar' && num >= 95 ? 'Monitor' : tab === 'bp' && num >= 135 ? 'Monitor' : 'Normal';
    onAddReading({
      type: tab,
      date: 'Dec 30',
      week: 24,
      valueLabel: label,
      numericValue: num,
      status,
    });
    setValueInput('');
    setActivePointId(null);
    setOpen(false);
    onToast('Vital reading saved');
  };

  return (
    <div className="min-h-[calc(100dvh-132px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader centered title="Health & Vitals" onBack={onBack} />

        {/* Metric sliding pill selector */}
        <TabPillGlide
          options={VITAL_TABS}
          value={tab}
          onChange={handleTabChange}
          ariaLabel="Select vital metric"
          variant="olive"
          size="sm"
          className="w-full"
        />

        {/* Animated Chart Card */}
        <Card className="rounded-[24px] p-5 overflow-hidden">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12.5px] text-[#596246] tabular-nums">
                Latest Reading · Week {latest?.week ?? 24}
              </p>
              <p className="font-display text-[30px] leading-[36px] font-bold text-[#1B1C17] mt-1">
                <AnimatedNumber value={latest?.valueLabel ?? 'No data'} />
              </p>
              <p
                className={`text-[12.5px] font-medium mt-0.5 ${
                  latest?.status === 'Monitor' ? 'text-[#B34B3F]' : 'text-[#3B4D14]'
                }`}
              >
                <TextSwap text={deltaLabel} />
              </p>
            </div>
            <span
              key={`${tab}-${latest?.status ?? 'none'}`}
              className={`animate-text-swap px-3 py-1 rounded-full text-[11.5px] font-semibold shrink-0 ${
                latest?.status === 'Monitor'
                  ? 'bg-[#FDF1EF] text-[#B34B3F]'
                  : 'bg-[#F1F5E8] text-[#3B4D14]'
              }`}
            >
              {latest?.status === 'Monitor' ? 'Check' : 'Normal range'}
            </span>
          </div>

          <div
            className="relative mt-4 select-none"
            onMouseLeave={() => setActivePointId(null)}
          >
            <svg
              key={chartAnimKey}
              viewBox="0 0 310 128"
              className="w-full h-44 sm:h-48 overflow-visible"
              aria-label={`${tab === 'bp' ? 'Blood pressure' : tab === 'sugar' ? 'Blood sugar' : 'Weight'} trend chart`}
            >
              <defs>
                <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.26" />
                  <stop offset="85%" stopColor={strokeColor} stopOpacity="0.03" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Hairline horizontal grid + y-axis ticks */}
              {chart.gridLines.map((line, idx) => (
                <g
                  key={`${line.value}-${idx}`}
                  className="animate-chart-grid-fade"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <line
                    x1="40"
                    y1={line.y}
                    x2="296"
                    y2={line.y}
                    stroke="#EAE8DE"
                    strokeWidth="1"
                    strokeDasharray={idx === 2 ? undefined : '2.5 3.5'}
                  />
                  <text
                    x="33"
                    y={line.y + 3.5}
                    textAnchor="end"
                    fill="#76786B"
                    fontSize="9.5"
                    className="tabular-nums"
                  >
                    {line.label}
                  </text>
                </g>
              ))}

              {/* Clinical target threshold line for blood sugar */}
              {chart.thresholdY !== null && (
                <g className="animate-chart-threshold-fade">
                  <line
                    x1="40"
                    y1={chart.thresholdY}
                    x2="296"
                    y2={chart.thresholdY}
                    stroke="#D9786C"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    strokeOpacity="0.7"
                  />
                  <text
                    x="44"
                    y={chart.thresholdY - 4.5}
                    textAnchor="start"
                    fill="#B34B3F"
                    fontSize="8.8"
                    fontWeight="600"
                    style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3.5 }}
                  >
                    95 target
                  </text>
                </g>
              )}

              {/* Vertical guide crosshair on active point */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={20}
                  x2={activePoint.x}
                  y2={98}
                  stroke={dotFillColor}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  strokeOpacity="0.45"
                  className="transition-all duration-150"
                />
              )}

              {/* Gradient area sweeping left-to-right in sync with the curve */}
              {chart.areaPath && (
                <g className="animate-chart-area-reveal">
                  <path d={chart.areaPath} fill={`url(#${gradId})`} />
                </g>
              )}

              {/* Monotone cubic spline curve drawing left-to-right */}
              {chart.linePath && chart.points.length > 1 && (
                <path
                  d={chart.linePath}
                  pathLength={1}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-chart-line-draw"
                />
              )}

              {/* Interactive data points + week labels */}
              {chart.points.map((p) => {
                const isSelected = activePointId === p.reading.id;
                const frac =
                  chart.points.length <= 1 ? 0 : p.index / (chart.points.length - 1);
                const delayMs = Math.round(90 + Math.pow(frac, 1.45) * 440);
                const labelDelayMs = delayMs + 80;
                const isPointMonitor = p.reading.status === 'Monitor';
                const pointStroke = isPointMonitor ? '#D9786C' : strokeColor;
                const pointFill = p.isLatest
                  ? isPointMonitor
                    ? '#B34B3F'
                    : '#3B4D14'
                  : isSelected
                  ? dotFillColor
                  : '#FFFFFF';

                return (
                  <g key={p.reading.id}>
                    {/* Calm breathing halo behind the newest reading */}
                    {p.isLatest && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={8}
                        fill={isPointMonitor ? '#D9786C' : '#6A7E40'}
                        className="animate-chart-latest-halo pointer-events-none"
                      />
                    )}

                    {/* Extra ring when hovering/tapping a point */}
                    {isSelected && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={9.5}
                        fill={pointStroke}
                        fillOpacity="0.16"
                        className="pointer-events-none"
                      />
                    )}

                    {/* Visible dot */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 6 : p.isLatest ? 5.2 : 4.2}
                      fill={pointFill}
                      stroke={p.isLatest || isSelected ? '#FFFFFF' : pointStroke}
                      strokeWidth="2.3"
                      className="animate-chart-point-pop transition-[r] duration-150 pointer-events-none"
                      style={{ animationDelay: `${delayMs}ms` }}
                    />

                    {/* Week label */}
                    <text
                      x={p.x}
                      y="117"
                      textAnchor="middle"
                      fill={isSelected || p.isLatest ? dotFillColor : '#596246'}
                      fontSize="10"
                      fontWeight={isSelected || p.isLatest ? '600' : '500'}
                      className="animate-chart-label-rise pointer-events-none"
                      style={{ animationDelay: `${labelDelayMs}ms` }}
                    >
                      W{p.reading.week}
                    </text>

                    {/* Generous accessible hit target */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={18}
                      fill="transparent"
                      role="button"
                      tabIndex={0}
                      aria-label={`Week ${p.reading.week}, ${p.reading.date}: ${p.reading.valueLabel}`}
                      className="cursor-pointer focus:outline-none"
                      onMouseEnter={() => setActivePointId(p.reading.id)}
                      onFocus={() => setActivePointId(p.reading.id)}
                      onBlur={() => setActivePointId(null)}
                      onClick={() =>
                        setActivePointId((curr) =>
                          curr === p.reading.id ? null : p.reading.id
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActivePointId((curr) =>
                            curr === p.reading.id ? null : p.reading.id
                          );
                        }
                      }}
                    />
                  </g>
                );
              })}

              {/* Pixel-locked SVG Tooltip Callout above active point */}
              {activePoint && (() => {
                const boxW = 78;
                const boxH = 30;
                const clampedX = Math.max(boxW / 2 + 4, Math.min(310 - boxW / 2 - 4, activePoint.x));
                const showBelow = activePoint.y < 42;
                const boxY = showBelow ? activePoint.y + 12 : activePoint.y - boxH - 12;
                const arrowY = showBelow ? boxY : boxY + boxH;
                const arrowDir = showBelow ? -5 : 5;
                return (
                  <g
                    key={`tip-${activePoint.reading.id}`}
                    className="animate-chart-tooltip-in pointer-events-none"
                    role="status"
                  >
                    <rect
                      x={clampedX - boxW / 2}
                      y={boxY}
                      width={boxW}
                      height={boxH}
                      rx="7.5"
                      fill="#1B1C17"
                    />
                    <path
                      d={`M ${activePoint.x - 4.5} ${arrowY} L ${activePoint.x} ${arrowY + arrowDir} L ${activePoint.x + 4.5} ${arrowY} Z`}
                      fill="#1B1C17"
                    />
                    <text
                      x={clampedX}
                      y={boxY + 12.5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9.5"
                      fontWeight="600"
                      className="tabular-nums"
                    >
                      {activePoint.reading.valueLabel}
                    </text>
                    <text
                      x={clampedX}
                      y={boxY + 23.5}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.74)"
                      fontSize="7.6"
                      className="tabular-nums"
                    >
                      {activePoint.reading.date} · W{activePoint.reading.week}
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Calm summary strip */}
          <div className="mt-3 pt-3.5 border-t border-[#EAE8DE] grid grid-cols-3 gap-2 text-center tabular-nums">
            <div className="animate-chart-label-rise" style={{ animationDelay: '180ms' }}>
              <p className="text-[11px] font-medium text-[#76786B]">Low</p>
              <p className="text-[14px] font-semibold text-[#1B1C17] mt-0.5">
                {stats.lowLabel}{' '}
                <span className="text-[11px] font-normal text-[#76786B]">{VITAL_UNITS[tab]}</span>
              </p>
            </div>
            <div
              className="animate-chart-label-rise border-x border-[#EAE8DE]"
              style={{ animationDelay: '250ms' }}
            >
              <p className="text-[11px] font-medium text-[#76786B]">Average</p>
              <p className="text-[14px] font-semibold text-[#3B4D14] mt-0.5">
                {stats.avgLabel}{' '}
                <span className="text-[11px] font-normal text-[#76786B]">{VITAL_UNITS[tab]}</span>
              </p>
            </div>
            <div className="animate-chart-label-rise" style={{ animationDelay: '320ms' }}>
              <p className="text-[11px] font-medium text-[#76786B]">High</p>
              <p className="text-[14px] font-semibold text-[#1B1C17] mt-0.5">
                {stats.highLabel}{' '}
                <span className="text-[11px] font-normal text-[#76786B]">{VITAL_UNITS[tab]}</span>
              </p>
            </div>
          </div>
        </Card>

        {/* Recent Logs */}
        <section>
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="text-[17px] font-semibold text-[#1B1C17]">Recent Logs</h2>
            <button
              type="button"
              onClick={onOpenSummary}
              className="text-[13px] font-semibold text-[#3B4D14] hover:underline cursor-pointer"
            >
              Doctor PDF
            </button>
          </div>
          <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
            {[...filtered].reverse().map((r, idx) => {
              const highlighted = activePointId === r.id;
              return (
                <div
                  key={`${tab}-${r.id}`}
                  style={{ animationDelay: `${Math.min(idx * 55, 280)}ms` }}
                  onMouseEnter={() => setActivePointId(r.id)}
                  onMouseLeave={() => setActivePointId(null)}
                  className={`animate-chart-row-in px-4 py-3.5 flex items-center justify-between gap-3 tabular-nums transition-colors duration-150 ${
                    highlighted ? 'bg-[#F6F8EE]' : 'bg-white'
                  }`}
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#1B1C17]">{r.valueLabel}</p>
                    <p className="text-[12px] text-[#596246] mt-0.5">
                      {r.date}, 2026 · Week {r.week}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[11.5px] font-semibold ${
                      r.status === 'Monitor'
                        ? 'bg-[#FDF1EF] text-[#B34B3F]'
                        : 'bg-[#F1F5E8] text-[#3B4D14]'
                    }`}
                  >
                    {r.status === 'Monitor' ? 'Check' : 'Normal'}
                  </span>
                </div>
              );
            })}
          </Card>
        </section>
      </div>

      <div className="pt-2">
        <Button className="w-full h-[52px] rounded-[16px]" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>Log Reading</span>
        </Button>
      </div>

      <BottomSheet
        open={open}
        title={`Log ${tab === 'bp' ? 'blood pressure' : tab}`}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="vital-val" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              {tab === 'weight'
                ? 'Weight (kg)'
                : tab === 'bp'
                ? 'Reading (e.g. 118/76)'
                : 'Fasting sugar (mg/dL)'}
            </label>
            <input
              id="vital-val"
              required
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              placeholder={tab === 'weight' ? '62.8' : tab === 'bp' ? '118 / 76' : '92'}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] tabular-nums focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button type="submit" className="w-full">
            Save reading
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}

const REPORT_ICON_STYLE: Record<
  MedicalReport['category'],
  { bg: string; color: string; icon: React.ReactNode }
> = {
  Ultrasounds: { bg: '#EEF2E2', color: '#3B4D14', icon: <Stethoscope className="w-5 h-5" /> },
  'Lab Reports': { bg: '#F1F5E8', color: '#3B4D14', icon: <FlaskConical className="w-5 h-5" /> },
  Prescriptions: { bg: '#FDF1EF', color: '#B34B3F', icon: <Pill className="w-5 h-5" /> },
};

export function ReportVaultView({
  reports,
  onBack,
  onAddReport,
  onOpenSummary,
  onToast,
}: {
  reports: MedicalReport[];
  onBack: () => void;
  onAddReport: (report: Omit<MedicalReport, 'id'>) => void;
  onOpenSummary: () => void;
  onToast: (msg: string) => void;
}) {
  const [cat, setCat] = useState<'All' | MedicalReport['category']>('All');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState<MedicalReport['category']>('Lab Reports');

  const visible = reports.filter((r) => {
    const matchCat = cat === 'All' || r.category === cat;
    const matchQ =
      !query.trim() ||
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.provider.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReport({
      title: title.trim(),
      provider: provider.trim() || 'Uploaded document',
      category,
      date: 'Dec 30, 2026',
      summary: 'Stored privately in your encrypted report vault.',
    });
    setTitle('');
    setProvider('');
    setOpen(false);
    onToast('Report added to vault');
  };

  return (
    <div className="space-y-4 pb-20 animate-fade-in">
      <ScreenHeader centered title="Report Vault" onBack={onBack} />

      <div className="relative">
        <Search className="w-4 h-4 text-[#76786B] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search scans, labs, prescriptions"
          className="w-full h-[48px] pl-10 pr-4 rounded-[16px] bg-white border border-[#EAE8DE] text-[14px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none focus:border-[#3B4D14]"
        />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(['All', 'Ultrasounds', 'Lab Reports', 'Prescriptions'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[38px] px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#3B4D14] text-white'
                : 'bg-white text-[#1B1C17] border border-[#EAE8DE] hover:border-[#D5DBC3]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((r) => {
          const style = REPORT_ICON_STYLE[r.category];
          return (
            <Card
              key={r.id}
              onClick={onOpenSummary}
              className="rounded-[22px] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: style.bg, color: style.color }}
                >
                  {style.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[15.5px] font-semibold text-[#1B1C17] truncate">{r.title}</p>
                  <p className="text-[12.5px] text-[#596246] mt-0.5 truncate tabular-nums">
                    {r.date} · {r.provider}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3B4D14] mt-1">
                    <Lock className="w-3 h-3" />
                    <span>Encrypted PDF</span>
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
            </Card>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-4 lg:right-10 z-30 h-[50px] px-5 rounded-full bg-[#3B4D14] text-white shadow-float-plum text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-[#2F3E0F] cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Upload PDF / Photo</span>
      </button>

      <BottomSheet open={open} title="Add medical report" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="rep-title" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Report title
            </label>
            <input
              id="rep-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Growth Scan — Week 28"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div>
            <label htmlFor="rep-cat" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Category
            </label>
            <select
              id="rep-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as MedicalReport['category'])}
              className="w-full h-[46px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] focus:outline-none focus:border-[#3B4D14]"
            >
              <option value="Ultrasounds">Ultrasounds</option>
              <option value="Lab Reports">Lab Reports</option>
              <option value="Prescriptions">Prescriptions</option>
            </select>
          </div>
          <div>
            <label htmlFor="rep-lab" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Clinic or lab
            </label>
            <input
              id="rep-lab"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="e.g., Sunrise Diagnostics"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button type="submit" className="w-full">
            Save report
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}

export function DoctorSummaryView({
  patientName,
  dueDate,
  reports,
  onBack,
  onToast,
}: {
  patientName: string;
  dueDate: string;
  reports: MedicalReport[];
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  return (
    <div className="min-h-[calc(100dvh-132px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader
          title="Doctor Visit Summary"
          onBack={onBack}
          right={
            <button
              type="button"
              onClick={() => onToast('Summary PDF prepared to share')}
              className="h-[40px] px-3.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#E1E8CD] whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share PDF</span>
            </button>
          }
        />

        <Card className="rounded-[24px] p-5 space-y-5 shadow-[0_8px_24px_rgba(59,77,20,0.06)]">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EAE8DE]">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#3B4D14]">
                The KidzIt · Clinical Summary
              </p>
              <h2 className="font-display text-[26px] leading-[32px] font-bold text-[#1B1C17] mt-1">
                {patientName}
              </h2>
              <p className="text-[12.5px] text-[#596246] mt-0.5 tabular-nums">
                Week 24 · Due {dueDate} · Generated Dec 30
              </p>
            </div>
            <div className="w-11 h-11 rounded-[14px] bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
              <IdCard className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[12.5px] font-medium text-[#596246]">Recent Vitals</p>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              <div className="rounded-[14px] bg-[#FBFAF1] border border-[#EAE8DE] p-3">
                <p className="text-[11px] text-[#596246]">Weight</p>
                <p className="text-[14px] font-semibold text-[#1B1C17] mt-0.5">62.4 kg</p>
              </div>
              <div className="rounded-[14px] bg-[#FBFAF1] border border-[#EAE8DE] p-3">
                <p className="text-[11px] text-[#596246]">BP</p>
                <p className="text-[14px] font-semibold text-[#1B1C17] mt-0.5">114/72</p>
              </div>
              <div className="rounded-[14px] bg-[#FBFAF1] border border-[#EAE8DE] p-3">
                <p className="text-[11px] text-[#596246]">Fasting</p>
                <p className="text-[14px] font-semibold text-[#1B1C17] mt-0.5">98 mg/dL</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 tabular-nums pt-1">
              <div className="rounded-[14px] bg-[#FDF1EF] border border-[#F4DFDC] p-3">
                <p className="text-[11.5px] text-[#596246]">Avg Kick Session</p>
                <p className="text-[14px] font-semibold text-[#B34B3F] mt-0.5">10 kicks · 18m</p>
              </div>
              <div className="rounded-[14px] bg-[#F1F5E8] border border-[#E1E8D3] p-3">
                <p className="text-[11.5px] text-[#596246]">Daily Hydration</p>
                <p className="text-[14px] font-semibold text-[#3B4D14] mt-0.5">6.8 glasses / day</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[12.5px] font-medium text-[#596246]">Attached Reports</p>
            <div className="flex flex-wrap gap-2">
              {reports.slice(0, 3).map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-medium"
                >
                  <Paperclip className="w-3 h-3" />
                  <span>{r.title.replace(' — Week 20', ' · W20')}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAE8DE] space-y-2">
            <h3 className="text-[15px] font-semibold text-[#1B1C17]">Questions to Ask Your Doctor</h3>
            <ul className="space-y-1.5 text-[13.5px] leading-[20px] text-[#596246] list-disc pl-5">
              <li>Mild calf cramps at night — should we check magnesium?</li>
              <li>Safe travel guidelines for our Week 28 family trip?</li>
            </ul>
          </div>
        </Card>
      </div>

      <div className="pt-2">
        <Button
          className="w-full h-[52px] rounded-[16px]"
          onClick={() => onToast('Ready to export or print PDF')}
        >
          <Printer className="w-4 h-4" />
          <span>Export / Print PDF</span>
        </Button>
      </div>
    </div>
  );
}
