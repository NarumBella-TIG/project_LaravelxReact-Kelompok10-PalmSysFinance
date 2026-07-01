import ConfirmModal from '@/Components/ConfirmModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Loading from '@/Components/Loading';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import MainLayout from '@/Layouts/MainLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Pencil, Receipt, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent }) {
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${accent}`}>
                    <Icon className="h-5 w-5" />
                </span>
            </div>
        </div>
    );
}

// ── Edit user modal ────────────────────────────────────────────────────────────
function EditUserModal({ user, onClose }) {
    const { data, setData, put, processing, errors, reset } = useForm({
        name:  user?.name  ?? '',
        email: user?.email ?? '',
        phone: user?.phone === '-' ? '' : (user?.phone ?? ''),
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('admin.update', user.id), {
            onSuccess: () => { reset(); onClose(); },
        });
    };

    return (
        <Modal show={!!user} onClose={onClose} maxWidth="md">
            <div className="p-6 dark:bg-gray-800">
                <h3 className="font-bold text-gray-900 dark:text-white">Edit Akun User</h3>
                <p className="mt-1 text-sm text-gray-400">Ubah informasi akun pemilik kebun.</p>

                <form onSubmit={submit} className="mt-5 space-y-4">
                    <div>
                        <InputLabel value="Nama Lengkap" />
                        <TextInput
                            className="mt-1"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Email" />
                        <TextInput
                            type="email"
                            className="mt-1"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                        <InputError message={errors.email} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="No HP (opsional)" />
                        <TextInput
                            className="mt-1"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                        <InputError message={errors.phone} className="mt-1" />
                    </div>
                    <div className="flex justify-end gap-3 pt-1">
                        <SecondaryButton type="button" onClick={onClose}>Batal</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing && <Loading className="mr-2 h-4 w-4" />}
                            Simpan
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </Modal>
    );
}

// ── Change password modal ──────────────────────────────────────────────────────
function ChangePasswordModal({ user, onClose }) {
    const { data, setData, put, processing, errors, reset } = useForm({
        password:              '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('admin.password', user.id), {
            onSuccess: () => { reset(); onClose(); },
        });
    };

    return (
        <Modal show={!!user} onClose={onClose} maxWidth="sm">
            <div className="p-6 dark:bg-gray-800">
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-500/15">
                        <KeyRound className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </span>
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Ganti Password</h3>
                        <p className="text-xs text-gray-400">{user?.name}</p>
                    </div>
                </div>

                <form onSubmit={submit} className="mt-5 space-y-4">
                    <div>
                        <InputLabel value="Password Baru" />
                        <TextInput
                            type="password"
                            className="mt-1"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel value="Konfirmasi Password" />
                        <TextInput
                            type="password"
                            className="mt-1"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password_confirmation} className="mt-1" />
                    </div>
                    <div className="flex justify-end gap-3 pt-1">
                        <SecondaryButton type="button" onClick={onClose}>Batal</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing && <Loading className="mr-2 h-4 w-4" />}
                            Simpan Password
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </Modal>
    );
}

// ── Tab: Daftar User ───────────────────────────────────────────────────────────
function DaftarUser({ owners }) {
    const [editTarget,     setEditTarget]     = useState(null);
    const [passwordTarget, setPasswordTarget] = useState(null);
    const [deleteTarget,   setDeleteTarget]   = useState(null);
    const [deleting,       setDeleting]       = useState(false);

    const executeDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.destroy', deleteTarget.id), {
            onFinish: () => { setDeleting(false); setDeleteTarget(null); },
        });
    };

    return (
        <>
            <div className="rounded-2xl bg-white shadow-sm dark:bg-gray-800">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-700">
                                {['Nama', 'Email', 'No HP', 'Pocket', 'Transaksi', 'Bergabung', 'Aksi'].map((h, i) => (
                                    <th
                                        key={h}
                                        className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-gray-400 ${
                                            i === 3 || i === 4 ? 'text-center' : ''
                                        } ${i === 2 ? 'hidden sm:table-cell' : ''} ${i === 5 ? 'hidden lg:table-cell' : ''}`}
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                            {owners.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400">
                                        Belum ada pemilik kebun yang terdaftar.
                                    </td>
                                </tr>
                            ) : (
                                owners.map((owner) => (
                                    <tr key={owner.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                        {/* Nama */}
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-semibold text-white">
                                                    {owner.name.charAt(0).toUpperCase()}
                                                </span>
                                                <span className="font-medium text-gray-900 dark:text-white">{owner.name}</span>
                                            </div>
                                        </td>
                                        {/* Email */}
                                        <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{owner.email}</td>
                                        {/* No HP */}
                                        <td className="hidden px-5 py-3.5 text-gray-500 dark:text-gray-400 sm:table-cell">{owner.phone}</td>
                                        {/* Pocket */}
                                        <td className="px-5 py-3.5 text-center">
                                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                                {owner.pocket_count}
                                            </span>
                                        </td>
                                        {/* Transaksi */}
                                        <td className="px-5 py-3.5 text-center">
                                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
                                                {owner.transaction_count}
                                            </span>
                                        </td>
                                        {/* Bergabung */}
                                        <td className="hidden px-5 py-3.5 text-gray-400 dark:text-gray-500 lg:table-cell">
                                            {owner.joined_at}
                                        </td>
                                        {/* Aksi */}
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => setEditTarget(owner)}
                                                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
                                                    title="Edit akun"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => setPasswordTarget(owner)}
                                                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10 dark:hover:text-amber-400"
                                                    title="Ganti password"
                                                >
                                                    <KeyRound className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(owner)}
                                                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                                    title="Hapus akun"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <EditUserModal     user={editTarget}     onClose={() => setEditTarget(null)}     />
            <ChangePasswordModal user={passwordTarget} onClose={() => setPasswordTarget(null)} />
            <ConfirmModal
                show={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={executeDelete}
                processing={deleting}
                title={`Hapus Akun "${deleteTarget?.name}"?`}
                message="Semua pocket dan transaksi milik user ini akan ikut terhapus permanen. Tindakan ini tidak dapat dibatalkan."
            />
        </>
    );
}

// ── Tab: Tambah User ───────────────────────────────────────────────────────────
function TambahUser({ onSuccess }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name:                  '',
        email:                 '',
        phone:                 '',
        password:              '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.store'), {
            onSuccess: () => { reset(); onSuccess(); },
        });
    };

    return (
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
            <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/15">
                    <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </span>
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Tambah Pemilik Kebun</h3>
                    <p className="text-xs text-gray-400">Akun baru akan memiliki role <span className="font-medium text-blue-500">owner</span>.</p>
                </div>
            </div>

            <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <InputLabel value="Nama Lengkap" />
                    <TextInput
                        className="mt-1"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Budi Santoso"
                        required
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div>
                    <InputLabel value="Email" />
                    <TextInput
                        type="email"
                        className="mt-1"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="budi@email.com"
                        required
                    />
                    <InputError message={errors.email} className="mt-1" />
                </div>

                <div>
                    <InputLabel value="No HP (opsional)" />
                    <TextInput
                        className="mt-1"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="0812xxxxxxxx"
                    />
                    <InputError message={errors.phone} className="mt-1" />
                </div>

                <div className="sm:col-span-2 sm:border-t sm:border-gray-100 sm:pt-4 dark:sm:border-gray-700" />

                <div>
                    <InputLabel value="Password" />
                    <TextInput
                        type="password"
                        className="mt-1"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                    <InputError message={errors.password} className="mt-1" />
                </div>

                <div>
                    <InputLabel value="Konfirmasi Password" />
                    <TextInput
                        type="password"
                        className="mt-1"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                    <InputError message={errors.password_confirmation} className="mt-1" />
                </div>

                <div className="flex gap-3 sm:col-span-2">
                    <PrimaryButton disabled={processing}>
                        {processing && <Loading className="mr-2 h-4 w-4" />}
                        Buat Akun
                    </PrimaryButton>
                    <SecondaryButton type="button" onClick={() => reset()}>
                        Reset
                    </SecondaryButton>
                </div>
            </form>
        </div>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────
const TABS = [
    { key: 'list',   label: 'Daftar User' },
    { key: 'create', label: 'Tambah User' },
];

export default function Index({ owners, totalOwners, totalTransactions }) {
    const [activeTab, setActiveTab] = useState('list');

    return (
        <MainLayout
            title="Manajemen User"
            subtitle="Kelola akun pemilik kebun yang terdaftar"
        >
            <Head title="Manajemen User" />

            {/* Stat cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard icon={Users}   label="Total Pemilik Kebun" value={totalOwners}       accent="bg-blue-500" />
                <StatCard icon={Receipt} label="Total Transaksi"      value={totalTransactions} accent="bg-blue-600" />
            </div>

            {/* Tabs */}
            <div className="mt-6">
                <div className="flex gap-1 rounded-xl bg-gray-200/70 p-1 dark:bg-gray-700/50 sm:w-fit">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex-1 rounded-lg px-5 py-2 text-sm font-medium transition sm:flex-none ${
                                activeTab === tab.key
                                    ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-800 dark:text-white'
                                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="mt-4">
                    {activeTab === 'list'
                        ? <DaftarUser owners={owners} />
                        : <TambahUser onSuccess={() => setActiveTab('list')} />
                    }
                </div>
            </div>
        </MainLayout>
    );
}
