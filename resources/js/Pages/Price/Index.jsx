import ConfirmModal from '@/Components/ConfirmModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Loading from '@/Components/Loading';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import MainLayout from '@/Layouts/MainLayout';
import { formatDate, formatRupiah } from '@/Utils/currency';
import { Head, router, useForm } from '@inertiajs/react';
import {
    FlaskConical,
    Leaf,
    MoreVertical,
    Package,
    Pencil,
    Sprout,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

function getCommodityIcon(name) {
    if (/tbs|tandan/i.test(name)) return Sprout;
    if (/herbisida|roundup/i.test(name)) return FlaskConical;
    if (/pupuk/i.test(name)) return Package;
    return Leaf;
}

export default function Index({ prices }) {
    const [showCreate, setShowCreate] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const createForm = useForm({
        name: '',
        unit: 'kg',
        price: '',
        price_date: new Date().toISOString().slice(0, 10),
        source: '',
    });

    const updateForm = useForm({
        price: '',
        price_date: '',
        source: '',
    });

    const submitCreate = (e) => {
        e.preventDefault();

        createForm.post(route('price.store'), {
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    };

    const startEdit = (item) => {
        setEditingId(item.id);
        updateForm.setData({
            price: item.price,
            price_date: item.price_date,
            source: item.source,
        });
    };

    const submitUpdate = (e) => {
        e.preventDefault();

        updateForm.put(route('price.update', editingId), {
            onSuccess: () => setEditingId(null),
        });
    };

    const executeDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('price.destroy', deleteTarget.id), {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const closeMenu = () => {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
    };

    const editingItem = prices.find((p) => p.id === editingId);

    return (
        <MainLayout
            title="Harga Komoditas"
            subtitle="Referensi harga sawit dan pupuk terkini"
        >
            <Head title="Harga Komoditas" />

            <div className="flex justify-end">
                <PrimaryButton onClick={() => setShowCreate((v) => !v)}>
                    + Tambah Harga
                </PrimaryButton>
            </div>

            {showCreate && (
                <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                        Tambah Harga Baru
                    </h3>

                    <form
                        onSubmit={submitCreate}
                        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        <div>
                            <InputLabel value="Nama Komoditas" />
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
                            <InputLabel value="Satuan" />
                            <TextInput
                                className="mt-1"
                                placeholder="kg / liter"
                                value={createForm.data.unit}
                                onChange={(e) =>
                                    createForm.setData(
                                        'unit',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.unit}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Harga (Rp)" />
                            <TextInput
                                type="number"
                                min="0"
                                className="mt-1"
                                value={createForm.data.price}
                                onChange={(e) =>
                                    createForm.setData(
                                        'price',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.price}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Tanggal" />
                            <TextInput
                                type="date"
                                className="mt-1"
                                value={createForm.data.price_date}
                                onChange={(e) =>
                                    createForm.setData(
                                        'price_date',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.price_date}
                                className="mt-2"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <InputLabel value="Sumber" />
                            <TextInput
                                className="mt-1"
                                value={createForm.data.source}
                                onChange={(e) =>
                                    createForm.setData(
                                        'source',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={createForm.errors.source}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex gap-3 sm:col-span-2">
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

            {editingItem && (
                <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                        Update: {editingItem.name}
                    </h3>

                    <form
                        onSubmit={submitUpdate}
                        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3"
                    >
                        <div>
                            <InputLabel value="Harga Baru (Rp)" />
                            <TextInput
                                type="number"
                                min="0"
                                className="mt-1"
                                value={updateForm.data.price}
                                onChange={(e) =>
                                    updateForm.setData(
                                        'price',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={updateForm.errors.price}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Tanggal Update" />
                            <TextInput
                                type="date"
                                className="mt-1"
                                value={updateForm.data.price_date}
                                onChange={(e) =>
                                    updateForm.setData(
                                        'price_date',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={updateForm.errors.price_date}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel value="Sumber" />
                            <TextInput
                                className="mt-1"
                                value={updateForm.data.source}
                                onChange={(e) =>
                                    updateForm.setData(
                                        'source',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={updateForm.errors.source}
                                className="mt-2"
                            />
                        </div>

                        <div className="flex gap-3 sm:col-span-3">
                            <PrimaryButton disabled={updateForm.processing}>
                                {updateForm.processing && (
                                    <Loading className="mr-2 h-4 w-4" />
                                )}
                                Update
                            </PrimaryButton>
                            <SecondaryButton
                                type="button"
                                onClick={() => setEditingId(null)}
                            >
                                Batal
                            </SecondaryButton>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmModal
                show={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={executeDelete}
                processing={deleting}
                title={`Hapus "${deleteTarget?.name}"?`}
                message="Data harga komoditas ini akan dihapus permanen dan tidak bisa dikembalikan."
            />

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {prices.map((item) => {
                    const Icon = getCommodityIcon(item.name);

                    return (
                        <div
                            key={item.id}
                            className="card bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-gray-800"
                        >
                            <div className="card-body p-5">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="avatar placeholder">
                                            <div className="w-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                        </div>
                                        <h3 className="card-title text-base text-gray-900 dark:text-white">
                                            {item.name}
                                        </h3>
                                    </div>

                                    <div className="dropdown dropdown-end">
                                        <label
                                            tabIndex={0}
                                            className="btn btn-ghost btn-circle btn-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                            aria-label="Menu aksi"
                                        >
                                            <MoreVertical className="h-4 w-4" />
                                        </label>
                                        <ul
                                            tabIndex={0}
                                            className="dropdown-content menu z-10 w-36 rounded-box bg-white p-2 shadow-lg dark:bg-gray-700"
                                        >
                                            <li>
                                                <a
                                                    onClick={() => {
                                                        startEdit(item);
                                                        closeMenu();
                                                    }}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                    Edit
                                                </a>
                                            </li>
                                            <li>
                                                <a
                                                    onClick={() => {
                                                        setDeleteTarget(item);
                                                        closeMenu();
                                                    }}
                                                    className="text-rose-500"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                    Hapus
                                                </a>
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatRupiah(item.price)}
                                    <span className="text-sm font-normal text-gray-400">
                                        /{item.unit}
                                    </span>
                                </p>

                                <div className="card-actions mt-3 items-center justify-between">
                                    <span className="badge badge-outline badge-sm">
                                        {formatDate(item.price_date)}
                                    </span>
                                    <span className="badge badge-ghost badge-sm">
                                        {item.source}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </MainLayout>
    );
}
