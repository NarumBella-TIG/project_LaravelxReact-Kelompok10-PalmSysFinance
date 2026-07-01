import ConfirmModal from '@/Components/ConfirmModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Loading from '@/Components/Loading';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import MainLayout from '@/Layouts/MainLayout';
import { formatRupiah } from '@/Utils/currency';
import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ pockets, pocketTypes }) {
    const [showCreate, setShowCreate] = useState(false);
    const [showTransfer, setShowTransfer] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const createForm = useForm({
        name: '',
        type: '',
        initial_balance: '',
    });

    const transferForm = useForm({
        from_pocket_id: '',
        to_pocket_id: '',
        amount: '',
    });

    const submitCreate = (e) => {
        e.preventDefault();

        createForm.post(route('pocket.store'), {
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    };

    const submitTransfer = (e) => {
        e.preventDefault();

        transferForm.post(route('pocket.transfer'), {
            onSuccess: () => {
                transferForm.reset();
                setShowTransfer(false);
            },
        });
    };

    const executeDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('pocket.destroy', deleteTarget.id), {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <MainLayout
            title="Multi Pocket"
            subtitle="Kelola dana kebun, pribadi, dan talangan"
        >
            <Head title="Multi Pocket" />

            <div className="flex justify-end gap-3">
                <SecondaryButton onClick={() => setShowTransfer(true)}>
                    Transfer
                </SecondaryButton>
                <PrimaryButton onClick={() => setShowCreate((v) => !v)}>
                    + Buat Pocket
                </PrimaryButton>
            </div>

            {showCreate && (
                <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                        Buat Pocket Baru
                    </h3>

                    <form
                        onSubmit={submitCreate}
                        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3"
                    >
                        <div>
                            <InputLabel value="Nama Pocket" />
                            <TextInput
                                className="mt-1"
                                value={createForm.data.name}
                                onChange={(e) =>
                                    createForm.setData(
                                        'name',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.name}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Tipe" />
                            <SelectInput
                                className="mt-1"
                                value={createForm.data.type}
                                onChange={(e) =>
                                    createForm.setData(
                                        'type',
                                        e.target.value,
                                    )
                                }
                                required
                            >
                                <option value="">Pilih tipe</option>
                                {Object.entries(pocketTypes).map(
                                    ([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </SelectInput>
                            <InputError
                                message={createForm.errors.type}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Saldo Awal (Rp)" />
                            <TextInput
                                type="number"
                                min="0"
                                className="mt-1"
                                value={createForm.data.initial_balance}
                                onChange={(e) =>
                                    createForm.setData(
                                        'initial_balance',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.initial_balance}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex gap-3 sm:col-span-3">
                            <PrimaryButton disabled={createForm.processing}>
                                {createForm.processing && (
                                    <Loading className="mr-2 h-4 w-4" />
                                )}
                                Simpan
                            </PrimaryButton>
                            <SecondaryButton
                                type="button"
                                onClick={() => setShowCreate(false)}
                            >
                                Batal
                            </SecondaryButton>
                        </div>
                    </form>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pockets.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        Belum ada pocket.
                    </p>
                ) : (
                    pockets.map((pocket) => (
                        <div
                            key={pocket.id}
                            className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800"
                        >
                            <div className="flex items-start justify-between">
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                                    {pocketTypes[pocket.type]}
                                </span>
                                <button
                                    onClick={() => setDeleteTarget(pocket)}
                                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                                    aria-label="Hapus pocket"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                {pocket.name}
                            </p>
                            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                                {formatRupiah(pocket.balance)}
                            </p>
                        </div>
                    ))
                )}
            </div>

            <ConfirmModal
                show={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={executeDelete}
                processing={deleting}
                title={`Hapus Pocket "${deleteTarget?.name}"?`}
                message="Semua histori transaksi pocket ini akan ikut terhapus. Tindakan ini tidak dapat dibatalkan."
            />

            <Modal
                show={showTransfer}
                onClose={() => setShowTransfer(false)}
                maxWidth="md"
            >
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Transfer Antar Pocket
                    </h3>

                    <form onSubmit={submitTransfer} className="mt-4 space-y-4">
                        <div>
                            <InputLabel value="Dari Pocket" />
                            <SelectInput
                                className="mt-1"
                                value={transferForm.data.from_pocket_id}
                                onChange={(e) =>
                                    transferForm.setData(
                                        'from_pocket_id',
                                        e.target.value,
                                    )
                                }
                                required
                            >
                                <option value="">Pilih pocket</option>
                                {pockets.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} ({formatRupiah(p.balance)})
                                    </option>
                                ))}
                            </SelectInput>
                            <InputError
                                message={transferForm.errors.from_pocket_id}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Ke Pocket" />
                            <SelectInput
                                className="mt-1"
                                value={transferForm.data.to_pocket_id}
                                onChange={(e) =>
                                    transferForm.setData(
                                        'to_pocket_id',
                                        e.target.value,
                                    )
                                }
                                required
                            >
                                <option value="">Pilih pocket</option>
                                {pockets.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} ({formatRupiah(p.balance)})
                                    </option>
                                ))}
                            </SelectInput>
                            <InputError
                                message={transferForm.errors.to_pocket_id}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Jumlah (Rp)" />
                            <TextInput
                                type="number"
                                min="1"
                                className="mt-1"
                                value={transferForm.data.amount}
                                onChange={(e) =>
                                    transferForm.setData(
                                        'amount',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={transferForm.errors.amount}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex justify-end gap-3">
                            <SecondaryButton
                                type="button"
                                onClick={() => setShowTransfer(false)}
                            >
                                Batal
                            </SecondaryButton>
                            <PrimaryButton disabled={transferForm.processing}>
                                {transferForm.processing && (
                                    <Loading className="mr-2 h-4 w-4" />
                                )}
                                Transfer
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </MainLayout>
    );
}
