import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Loading from '@/Components/Loading';
import OnlineStatusBadge from '@/Components/OnlineStatusBadge';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import useOnlineStatus from '@/Hooks/useOnlineStatus';
import MainLayout from '@/Layouts/MainLayout';
import { formatDate, formatRupiah } from '@/Utils/currency';
import * as offlineQueue from '@/Utils/offlineQueue';
import { generateUuid } from '@/Utils/uuid';
import { Head, router, useForm } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    CheckCircle2,
    CloudOff,
    RefreshCw,
    Wifi,
    WifiOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// ── Build FormData ─────────────────────────────────────────────────────────────
function buildTransactionFormData(fields, clientUuid) {
    const fd = new FormData();
    fd.append('client_uuid',  clientUuid);
    fd.append('pocket_id',    fields.pocket_id);
    fd.append('type',         fields.type);
    fd.append('category',     fields.category);
    fd.append('amount',       fields.amount);
    fd.append('date',         fields.date);
    fd.append('description',  fields.description ?? '');
    if (fields.photo) fd.append('photo', fields.photo);
    return fd;
}

// ── Toast popup (transient) ────────────────────────────────────────────────────
// type: 'offline' | 'syncing' | 'success'
function SyncToast({ toast }) {
    if (!toast) return null;

    const configs = {
        offline: {
            cls:  'alert-warning',
            icon: <CloudOff className="h-5 w-5 shrink-0" />,
            title: 'Disimpan Offline',
            desc:  'Transaksi akan otomatis dikirim saat sinyal kembali.',
        },
        syncing: {
            cls:  'alert-info',
            icon: <RefreshCw className="h-5 w-5 shrink-0 animate-spin" />,
            title: 'Menyinkronkan…',
            desc:  toast.desc ?? 'Mengirim transaksi ke server.',
        },
        success: {
            cls:  'alert-success',
            icon: <CheckCircle2 className="h-5 w-5 shrink-0" />,
            title: 'Sinkronisasi Berhasil',
            desc:  toast.desc ?? 'Semua transaksi berhasil dikirim.',
        },
    };

    const cfg = configs[toast.type];
    if (!cfg) return null;

    return (
        <div className="toast toast-bottom toast-center z-[60] pb-4">
            <div
                className={`alert ${cfg.cls} flex min-w-72 max-w-sm items-start gap-3 rounded-2xl px-4 py-3.5 shadow-2xl`}
            >
                {cfg.icon}
                <div>
                    <p className="text-sm font-bold">{cfg.title}</p>
                    <p className="text-xs opacity-80">{cfg.desc}</p>
                </div>
            </div>
        </div>
    );
}

// ── Persistent pending banner ──────────────────────────────────────────────────
function PendingBanner({ count, online, syncing, onSync }) {
    if (count === 0) return null;

    return (
        <div
            className={`alert mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 shadow-sm ${
                online ? 'alert-info' : 'alert-warning'
            }`}
        >
            <div className="flex items-center gap-3">
                {online
                    ? <Wifi className="h-5 w-5 shrink-0" />
                    : <WifiOff className="h-5 w-5 shrink-0" />
                }
                <div>
                    <p className="text-sm font-bold">
                        {online
                            ? `Koneksi pulih — ${count} transaksi siap disinkronkan`
                            : `${count} transaksi menunggu sinyal`}
                    </p>
                    <p className="text-xs opacity-75">
                        {online
                            ? 'Klik tombol untuk mengirim sekarang, atau biarkan otomatis.'
                            : 'Transaksi tersimpan lokal dan akan terkirim saat online.'}
                    </p>
                </div>
            </div>

            {online && (
                <button
                    onClick={onSync}
                    disabled={syncing}
                    className="btn btn-sm rounded-xl border-0 bg-white/30 font-semibold hover:bg-white/50 disabled:opacity-60"
                >
                    {syncing
                        ? <><RefreshCw className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Menyinkronkan…</>
                        : <><RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Sync Sekarang</>
                    }
                </button>
            )}
        </div>
    );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Index({ transactions, pockets, categories }) {
    const [showForm,   setShowForm]   = useState(false);
    const online                      = useOnlineStatus();
    const [pending,    setPending]    = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [syncing,    setSyncing]    = useState(false);
    const [toast,      setToast]      = useState(null);
    const toastTimer                  = useRef(null);

    const { data, setData, errors, setError, clearErrors, reset } = useForm({
        pocket_id:   '',
        type:        'expense',
        category:    '',
        amount:      '',
        date:        new Date().toISOString().slice(0, 10),
        photo:       null,
        description: '',
    });

    const categoryOptions = categories[data.type] ?? [];

    const loadPending = async () => setPending(await offlineQueue.getAll());

    useEffect(() => { loadPending(); }, []);

    // ── Show transient toast ──
    const showToast = (type, desc, duration = 4000) => {
        clearTimeout(toastTimer.current);
        setToast({ type, desc });
        toastTimer.current = setTimeout(() => setToast(null), duration);
    };

    // ── Sync ──
    const sync = async () => {
        if (syncing) return;
        const queued = await offlineQueue.getAll();
        if (queued.length === 0) return;

        setSyncing(true);
        showToast('syncing', `Mengirim ${queued.length} transaksi ke server…`, 60_000);

        let synced = 0;
        for (const action of [...queued].sort((a, b) => a.createdAt - b.createdAt)) {
            try {
                await window.axios.post(
                    route('transaction.store'),
                    buildTransactionFormData(action.fields, action.id),
                    { headers: { Accept: 'application/json' } },
                );
                await offlineQueue.remove(action.id);
                synced++;
            } catch {
                break;
            }
        }

        await loadPending();
        setSyncing(false);

        if (synced > 0) {
            showToast('success', `${synced} transaksi berhasil dikirim ke server.`);
            router.reload({ only: ['transactions', 'pockets'] });
        } else {
            setToast(null);
        }
    };

    useEffect(() => { if (online) sync(); }, [online]);

    // ── Submit form ──
    const submit = async (e) => {
        e.preventDefault();
        clearErrors();
        setSubmitting(true);

        const clientUuid = generateUuid();
        const fields     = { ...data };

        if (!navigator.onLine) {
            await offlineQueue.enqueue({ id: clientUuid, fields, createdAt: Date.now() });
            await loadPending();
            reset();
            setShowForm(false);
            setSubmitting(false);
            showToast('offline', 'Transaksi disimpan lokal dan akan terkirim saat sinyal kembali.');
            return;
        }

        try {
            await window.axios.post(
                route('transaction.store'),
                buildTransactionFormData(fields, clientUuid),
                { headers: { Accept: 'application/json' } },
            );
            reset();
            setShowForm(false);
            router.reload({ only: ['transactions', 'pockets'] });
        } catch (error) {
            if (error.response?.status === 422) {
                const serverErrors = error.response.data.errors ?? {};
                Object.entries(serverErrors).forEach(([field, messages]) => {
                    setError(field, messages[0]);
                });
            } else {
                await offlineQueue.enqueue({ id: clientUuid, fields, createdAt: Date.now() });
                await loadPending();
                reset();
                setShowForm(false);
                showToast('offline', 'Transaksi disimpan lokal dan akan terkirim saat sinyal kembali.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <MainLayout title="Transaksi" subtitle="Kelola pemasukan dan pengeluaran kebun">
            <Head title="Transaksi" />

            {/* ── Persistent pending banner ── */}
            <PendingBanner
                count={pending.length}
                online={online}
                syncing={syncing}
                onSync={sync}
            />

            {/* ── Top action bar ── */}
            <div className="flex items-center justify-end gap-3">
                <OnlineStatusBadge online={online} />
                <PrimaryButton onClick={() => setShowForm((v) => !v)}>
                    + Tambah Transaksi
                </PrimaryButton>
            </div>

            {/* ── Add transaction form ── */}
            {showForm && (
                <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <h3 className="font-bold text-gray-900 dark:text-white">Tambah Transaksi</h3>

                    {!online && (
                        <div className="alert alert-warning mt-3 rounded-xl py-2.5 text-sm">
                            <WifiOff className="h-4 w-4 shrink-0" />
                            <span>Kamu sedang offline — transaksi akan disimpan lokal.</span>
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel value="Pocket" />
                            <SelectInput
                                className="mt-1"
                                value={data.pocket_id}
                                onChange={(e) => setData('pocket_id', e.target.value)}
                                required
                            >
                                <option value="">Pilih pocket</option>
                                {pockets.map((p) => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </SelectInput>
                            <InputError message={errors.pocket_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Tipe" />
                            <SelectInput
                                className="mt-1"
                                value={data.type}
                                onChange={(e) => { setData('type', e.target.value); setData('category', ''); }}
                                required
                            >
                                <option value="income">Pemasukan</option>
                                <option value="expense">Pengeluaran</option>
                            </SelectInput>
                            <InputError message={errors.type} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Kategori" />
                            <SelectInput
                                className="mt-1"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                required
                            >
                                <option value="">Pilih kategori</option>
                                {categoryOptions.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </SelectInput>
                            <InputError message={errors.category} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Nominal (Rp)" />
                            <TextInput
                                type="number"
                                min="1"
                                className="mt-1"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                required
                            />
                            <InputError message={errors.amount} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Tanggal" />
                            <TextInput
                                type="date"
                                className="mt-1"
                                value={data.date}
                                onChange={(e) => setData('date', e.target.value)}
                                required
                            />
                            <InputError message={errors.date} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Foto Nota (opsional)" />
                            <input
                                type="file"
                                accept="image/*"
                                className="mt-1 block w-full text-sm text-gray-600 dark:text-gray-300"
                                onChange={(e) => setData('photo', e.target.files[0])}
                            />
                            <InputError message={errors.photo} className="mt-2" />
                        </div>

                        <div className="sm:col-span-2">
                            <InputLabel value="Deskripsi (opsional)" />
                            <TextInput
                                className="mt-1"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                            <InputError message={errors.description} className="mt-2" />
                        </div>

                        <div className="flex gap-3 sm:col-span-2">
                            <PrimaryButton disabled={submitting}>
                                {submitting && <Loading className="mr-2 h-4 w-4" />}
                                Simpan
                            </PrimaryButton>
                            <SecondaryButton type="button" onClick={() => setShowForm(false)}>
                                Batal
                            </SecondaryButton>
                        </div>
                    </form>
                </div>
            )}

            {/* ── Transaction list ── */}
            <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                {transactions.length === 0 && pending.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        Belum ada transaksi. Tambah transaksi pertamamu!
                    </p>
                ) : (
                    <div className="space-y-2">
                        {/* Pending offline items */}
                        {pending.map((action) => {
                            const tx     = action.fields;
                            const pocket = pockets.find((p) => String(p.id) === String(tx.pocket_id));
                            return (
                                <div
                                    key={action.id}
                                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 dark:border-amber-500/20 dark:bg-amber-500/10"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/20">
                                            <CloudOff className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                                {tx.category}
                                            </p>
                                            <p className="text-xs text-amber-600 dark:text-amber-400">
                                                {pocket?.name} · {formatDate(tx.date)} · Menunggu sinyal
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                                    </span>
                                </div>
                            );
                        })}

                        {/* Synced transactions */}
                        {transactions.map((tx) => (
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
                                            {tx.pocket?.name} · {formatDate(tx.date)}
                                            {tx.description ? ` · ${tx.description}` : ''}
                                        </p>
                                    </div>
                                </div>
                                <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Toast popup ── */}
            <SyncToast toast={toast} />
        </MainLayout>
    );
}
