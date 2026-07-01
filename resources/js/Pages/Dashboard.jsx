import MainLayout from '@/Layouts/MainLayout';
import { formatRupiah } from '@/Utils/currency';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    PiggyBank,
    TrendingDown,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Sector,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

// ── Palette ──────────────────────────────────────────────────────────────────
const POCKET_DOTS = ['bg-blue-500', 'bg-blue-700', 'bg-emerald-500', 'bg-amber-500'];
const CAT_COLORS  = ['#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#8b5cf6', '#06b6d4', '#ec4899'];

// ── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, subtext, accent, textColor }) {
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <div className="flex items-start justify-between">
                <div className="min-w-0">
                    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
                    <p className={`mt-1.5 text-xl font-bold ${textColor ?? 'text-gray-900 dark:text-white'}`}>
                        {value}
                    </p>
                    {subtext && (
                        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{subtext}</p>
                    )}
                </div>
                {Icon && (
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${accent}`}>
                        <Icon className="h-5 w-5" />
                    </span>
                )}
            </div>
        </div>
    );
}

// ── Custom rounded bar ────────────────────────────────────────────────────────
function RoundedBar({ x, y, width, height, fill }) {
    if (!height || height <= 0) return null;
    const r = Math.min(6, width / 2);
    return (
        <path
            d={`M${x + r},${y} h${width - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${height - r} h-${width} v${-(height - r)} a${r},${r} 0 0 1 ${r},-${r}z`}
            fill={fill}
        />
    );
}

// ── Bar chart tooltip ─────────────────────────────────────────────────────────
function BarTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const item = payload[0].payload;
    return (
        <div className="rounded-xl border border-gray-100 bg-white px-4 py-2.5 shadow-xl dark:border-gray-700 dark:bg-gray-900">
            <p className="mb-0.5 text-xs text-gray-400">{item.name}</p>
            <p className="text-sm font-bold" style={{ color: item.fill }}>
                {item.prefix}{formatRupiah(item.value)}
            </p>
        </div>
    );
}

// ── Financial overview (bar chart) ────────────────────────────────────────────
function FinancialOverview({ income, expense, netProfit, monthLabel }) {
    const isProfit = netProfit >= 0;
    const chartData = [
        { name: 'Pemasukan',   value: income,             fill: '#10b981', prefix: '+'                  },
        { name: 'Pengeluaran', value: expense,             fill: '#f43f5e', prefix: '-'                  },
        { name: 'Net Profit',  value: Math.abs(netProfit), fill: isProfit ? '#6366f1' : '#f59e0b', prefix: isProfit ? '+' : '-' },
    ];

    return (
        <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Ringkasan Keuangan</h3>
                    <p className="mt-0.5 text-xs text-gray-400">Bulan {monthLabel}</p>
                </div>
                <span
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold ${
                        isProfit
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
                    }`}
                >
                    {isProfit
                        ? <ArrowUpRight className="h-3.5 w-3.5" />
                        : <ArrowDownRight className="h-3.5 w-3.5" />}
                    {isProfit ? 'Untung ' : 'Rugi '}
                    {formatRupiah(Math.abs(netProfit))}
                </span>
            </div>

            {/* Bar chart */}
            <div className="mt-4 h-52">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barCategoryGap="40%" margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fill: '#9ca3af' }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            tickFormatter={(v) =>
                                v >= 1_000_000
                                    ? `${(v / 1_000_000).toFixed(0)}jt`
                                    : `${(v / 1_000).toFixed(0)}rb`
                            }
                            tick={{ fontSize: 10, fill: '#9ca3af' }}
                            axisLine={false}
                            tickLine={false}
                            width={38}
                        />
                        <Tooltip
                            content={<BarTooltip />}
                            cursor={{ fill: 'rgba(0,0,0,0.03)', radius: 8 }}
                        />
                        <Bar dataKey="value" shape={<RoundedBar />} isAnimationActive animationDuration={700}>
                            {chartData.map((d) => (
                                <Cell key={d.name} fill={d.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Mini stats row */}
            <div className="mt-3 grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700">
                <div className="px-3 text-center">
                    <p className="text-xs text-gray-400">Pemasukan</p>
                    <p className="mt-0.5 truncate text-sm font-bold text-emerald-500">
                        +{formatRupiah(income)}
                    </p>
                </div>
                <div className="px-3 text-center">
                    <p className="text-xs text-gray-400">Pengeluaran</p>
                    <p className="mt-0.5 truncate text-sm font-bold text-rose-500">
                        -{formatRupiah(expense)}
                    </p>
                </div>
                <div className="px-3 text-center">
                    <p className="text-xs text-gray-400">Net Profit</p>
                    <p className={`mt-0.5 truncate text-sm font-bold ${isProfit ? 'text-blue-500' : 'text-amber-500'}`}>
                        {isProfit ? '+' : '-'}{formatRupiah(Math.abs(netProfit))}
                    </p>
                </div>
            </div>
        </div>
    );
}

// ── Donut active slice ────────────────────────────────────────────────────────
function ActiveSlice({ cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value }) {
    return (
        <g>
            <Sector
                cx={cx} cy={cy}
                innerRadius={innerRadius - 3}
                outerRadius={outerRadius + 9}
                startAngle={startAngle}
                endAngle={endAngle}
                fill={fill}
            />
            <Sector
                cx={cx} cy={cy}
                innerRadius={outerRadius + 13}
                outerRadius={outerRadius + 17}
                startAngle={startAngle}
                endAngle={endAngle}
                fill={fill}
            />
            <text x={cx} y={cy - 16} textAnchor="middle" fill={fill} fontSize={12} fontWeight={700}>
                {payload.category}
            </text>
            <text x={cx} y={cy + 2} textAnchor="middle" fill="#9ca3af" fontSize={11}>
                {formatRupiah(value)}
            </text>
            <text x={cx} y={cy + 18} textAnchor="middle" fill={fill} fontSize={12} fontWeight={600}>
                {(percent * 100).toFixed(1)}%
            </text>
        </g>
    );
}

// ── Expense by category chart ─────────────────────────────────────────────────
function CategoryChart({ data }) {
    const [activeIdx, setActiveIdx] = useState(null);
    const onEnter = useCallback((_, i) => setActiveIdx(i), []);
    const onLeave = useCallback(() => setActiveIdx(null), []);

    const total = data.reduce((s, d) => s + Number(d.total), 0);
    const max   = Math.max(...data.map((d) => Number(d.total)));

    return (
        <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Pengeluaran per Kategori</h3>
                    <p className="mt-0.5 text-xs text-gray-400">{data.length} kategori bulan ini</p>
                </div>
                <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
                    -{formatRupiah(total)}
                </span>
            </div>

            {/* Donut chart */}
            <div className="relative mx-auto mt-4 h-44 w-44 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="total"
                            nameKey="category"
                            cx="50%" cy="50%"
                            innerRadius={54}
                            outerRadius={80}
                            paddingAngle={3}
                            activeIndex={activeIdx ?? undefined}
                            activeShape={ActiveSlice}
                            onMouseEnter={onEnter}
                            onMouseLeave={onLeave}
                            isAnimationActive
                            animationDuration={800}
                        >
                            {data.map((entry, i) => (
                                <Cell
                                    key={entry.category}
                                    fill={CAT_COLORS[i % CAT_COLORS.length]}
                                    stroke="none"
                                    opacity={activeIdx === null || activeIdx === i ? 1 : 0.25}
                                    style={{ cursor: 'pointer', transition: 'opacity .2s' }}
                                />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                {/* Center idle text */}
                {activeIdx === null && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400">Total</span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {formatRupiah(total)}
                        </span>
                    </div>
                )}
            </div>

            {/* Legend */}
            <div className="mt-4 space-y-1.5">
                {data.map((entry, i) => {
                    const clr    = CAT_COLORS[i % CAT_COLORS.length];
                    const pct    = total > 0 ? (Number(entry.total) / total) * 100 : 0;
                    const active = activeIdx === i;
                    return (
                        <div
                            key={entry.category}
                            onMouseEnter={() => setActiveIdx(i)}
                            onMouseLeave={() => setActiveIdx(null)}
                            className={`cursor-pointer rounded-xl px-3 py-2 transition-colors ${
                                active
                                    ? 'bg-gray-100 dark:bg-gray-700/60'
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/30'
                            }`}
                        >
                            <div className="flex items-center justify-between text-xs">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span
                                        className="h-2 w-2 flex-shrink-0 rounded-full"
                                        style={{ background: clr }}
                                    />
                                    <span className="truncate font-medium text-gray-700 dark:text-gray-200">
                                        {entry.category}
                                    </span>
                                </div>
                                <div className="ml-2 flex flex-shrink-0 items-center gap-2">
                                    <span className="font-semibold" style={{ color: clr }}>
                                        {pct.toFixed(1)}%
                                    </span>
                                    <span className="text-gray-400 dark:text-gray-500">
                                        {formatRupiah(entry.total)}
                                    </span>
                                </div>
                            </div>
                            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${(Number(entry.total) / max) * 100}%`,
                                        background: clr,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Dashboard({
    monthLabel,
    totalSaldo,
    activePocketCount,
    income,
    expense,
    netProfit,
    expenseByCategory,
    pockets,
    recentTransactions,
}) {
    const isProfit = netProfit >= 0;

    return (
        <MainLayout
            title="Dashboard"
            subtitle={`Ringkasan keuangan bulan ${monthLabel}`}
        >
            <Head title="Dashboard" />

            {/* ── Stat cards ── */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    icon={Wallet}
                    label="Total Saldo"
                    value={formatRupiah(totalSaldo)}
                    subtext={`${activePocketCount} pocket aktif`}
                    accent="bg-blue-500"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Pemasukan"
                    value={`+${formatRupiah(income)}`}
                    subtext="Bulan ini"
                    accent="bg-emerald-500"
                    textColor="text-emerald-600 dark:text-emerald-400"
                />
                <StatCard
                    icon={TrendingDown}
                    label="Pengeluaran"
                    value={`-${formatRupiah(expense)}`}
                    subtext="Bulan ini"
                    accent="bg-rose-500"
                    textColor="text-rose-600 dark:text-rose-400"
                />
                <StatCard
                    icon={PiggyBank}
                    label="Net Profit"
                    value={`${isProfit ? '+' : '-'}${formatRupiah(Math.abs(netProfit))}`}
                    subtext={isProfit ? 'Untung bulan ini' : 'Merugi bulan ini'}
                    accent={isProfit ? 'bg-blue-500' : 'bg-amber-500'}
                    textColor={
                        isProfit
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                    }
                />
            </div>

            {/* ── Charts ── */}
            <div className="mt-6 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                <FinancialOverview
                    income={income}
                    expense={expense}
                    netProfit={netProfit}
                    monthLabel={monthLabel}
                />

                {expenseByCategory.length === 0 ? (
                    <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-3 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                            <TrendingDown className="h-8 w-8 text-gray-300 dark:text-gray-500" />
                        </div>
                        <div className="text-center">
                            <p className="font-medium text-gray-500 dark:text-gray-400">
                                Belum ada pengeluaran
                            </p>
                            <p className="mt-0.5 text-xs text-gray-400">
                                Data kategori akan muncul di sini
                            </p>
                        </div>
                    </div>
                ) : (
                    <CategoryChart data={expenseByCategory} />
                )}
            </div>

            {/* ── Pocket & recent transactions ── */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Multi Pocket */}
                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white">Multi Pocket</h3>
                        <Link
                            href={route('pocket.index')}
                            className="text-sm font-medium text-blue-600 hover:text-blue-500"
                        >
                            Kelola &rarr;
                        </Link>
                    </div>
                    <div className="mt-4 space-y-3">
                        {pockets.length === 0 ? (
                            <p className="text-sm text-gray-400">Belum ada pocket.</p>
                        ) : (
                            pockets.map((pocket, i) => (
                                <div
                                    key={pocket.id}
                                    className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 dark:bg-gray-700/40"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`h-2.5 w-2.5 rounded-full ${POCKET_DOTS[i % POCKET_DOTS.length]}`} />
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                            {pocket.name}
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {formatRupiah(pocket.balance)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white">Transaksi Terbaru</h3>
                        <Link
                            href={route('transaction.index')}
                            className="text-sm font-medium text-blue-600 hover:text-blue-500"
                        >
                            Lihat Semua &rarr;
                        </Link>
                    </div>
                    <div className="mt-4 space-y-2">
                        {recentTransactions.length === 0 ? (
                            <p className="text-sm text-gray-400">Belum ada transaksi.</p>
                        ) : (
                            recentTransactions.map((tx) => (
                                <div
                                    key={tx.id}
                                    className="flex items-center justify-between rounded-xl px-2 py-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                                tx.type === 'income'
                                                    ? 'bg-emerald-50 dark:bg-emerald-500/10'
                                                    : 'bg-rose-50 dark:bg-rose-500/10'
                                            }`}
                                        >
                                            {tx.type === 'income'
                                                ? <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                                                : <ArrowDownRight className="h-4 w-4 text-rose-500" />}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                                {tx.category}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {tx.pocket?.name} &middot; {tx.date}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-sm font-semibold ${
                                            tx.type === 'income'
                                                ? 'text-emerald-600'
                                                : 'text-rose-600'
                                        }`}
                                    >
                                        {tx.type === 'income' ? '+' : '-'}
                                        {formatRupiah(tx.amount)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
