"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDuration } from "@/lib/format";
import type { Service, ServiceInput, ServiceStatus } from "@/lib/types";
import { categories } from "@/lib/data";
import {
  CloseIcon,
  ClockIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
} from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PageLoader,
  Spinner,
} from "./ui";

const inputClass =
  "h-10 w-full rounded-lg border border-[#e2d6c4] bg-white px-3 text-[12px] text-[#241a2e] outline-none transition placeholder:text-[#b3a48f] focus:border-[#b8862a] disabled:bg-[#f6f1e8]";

type Draft = {
  serviceName: string;
  category: string;
  price: string;
  duration: string;
  description: string;
  image: string;
  status: ServiceStatus;
};

const emptyDraft: Draft = {
  serviceName: "",
  category: categories[0].name,
  price: "",
  duration: "30",
  description: "",
  image: "",
  status: "active",
};

export default function AdminServicesManager() {
  const [items, setItems] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await api.services.list({ all: true }));
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((service) => {
      const matchesSearch =
        !query ||
        `${service.serviceName} ${service.category}`
          .toLowerCase()
          .includes(query);
      const matchesCategory =
        category === "All Categories" || service.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [items, search, category]);

  const openAdd = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setDraft({
      serviceName: service.serviceName,
      category: service.category,
      price: `${service.price}`,
      duration: `${service.duration}`,
      description: service.description,
      image: service.image,
      status: service.status,
    });
    setModalOpen(true);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const result = await api.uploads.image(file, "services");
      setDraft((current) => ({ ...current, image: result.url }));
      toast.success("Service image uploaded.");
    } catch (uploadError) {
      toast.error(errorMessage(uploadError));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!draft.image) {
      toast.error("Please upload a service image.");
      return;
    }

    const payload: ServiceInput = {
      serviceName: draft.serviceName.trim(),
      category: draft.category,
      description: draft.description.trim(),
      price: Number(draft.price),
      duration: Number(draft.duration),
      image: draft.image,
      status: draft.status,
    };

    if (!payload.serviceName || !payload.description) {
      toast.error("Service name and description are required.");
      return;
    }
    if (!Number.isFinite(payload.price) || payload.price <= 0) {
      toast.error("Enter a valid price greater than zero.");
      return;
    }
    if (!Number.isInteger(payload.duration) || payload.duration <= 0) {
      toast.error("Enter a valid duration in minutes.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updated = await api.services.update(editingId, payload);
        setItems((current) =>
          current.map((item) => (item.id === editingId ? updated : item)),
        );
        toast.success("Service updated.");
      } else {
        const created = await api.services.create(payload);
        setItems((current) => [created, ...current]);
        toast.success("Service created.");
      }
      setModalOpen(false);
    } catch (saveError) {
      toast.error(errorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (service: Service) => {
    setBusyId(service.id);
    const next = service.status === "active" ? "inactive" : "active";
    try {
      const updated = await api.services.setStatus(service.id, next);
      setItems((current) =>
        current.map((item) => (item.id === service.id ? updated : item)),
      );
      toast.success(
        next === "active" ? "Service is now bookable." : "Service hidden from customers.",
      );
    } catch (statusError) {
      toast.error(errorMessage(statusError));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      await api.services.remove(id);
      setItems((current) => current.filter((service) => service.id !== id));
      setDeleteId(null);
      toast.success("Service deleted.");
    } catch (deleteError) {
      toast.error(errorMessage(deleteError));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <PageLoader label="Loading services..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-xl border border-[#e8dfd1] bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-lg border border-[#e2d6c4] bg-white px-3 transition focus-within:border-[#b8862a]">
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#b3a48f]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search services..."
            aria-label="Search services"
            className="w-full bg-transparent text-[12px] text-[#241a2e] outline-none placeholder:text-[#b3a48f]"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter services by category"
            className="h-10 w-full rounded-lg border border-[#e2d6c4] bg-white px-3 text-[12px] text-[#6b5a48] outline-none focus:border-[#b8862a] sm:w-[180px]"
          >
            <option value="All Categories">All Categories</option>
            {categories.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openAdd}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#241a2e] px-4 text-[11px] font-semibold text-white transition hover:bg-[#3b2a4d]"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Add Service
          </button>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-[#8a7b6a]">
        Showing <span className="font-medium text-[#3b2a4d]">{filtered.length}</span>{" "}
        of {items.length} services
      </p>

      {filtered.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-[#ddd2c1] bg-white">
          <EmptyState
            title="No services found"
            message="Try another keyword or add a new service to the catalogue."
            action={
              <button
                type="button"
                onClick={openAdd}
                className="rounded-full bg-[#a9761c] px-5 py-2 text-[10px] font-semibold text-white"
              >
                Add a service
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((service) => {
            const busy = busyId === service.id;
            return (
              <article
                key={service.id}
                className="overflow-hidden rounded-xl border border-[#e8dfd1] bg-white transition hover:shadow-[0_10px_30px_-18px_rgba(36,26,46,0.35)]"
              >
                <div className="relative h-32">
                  <Image
                    src={service.image}
                    alt={service.serviceName}
                    fill
                    sizes="(min-width: 1280px) 360px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.1em] text-white backdrop-blur">
                    {service.category}
                  </span>
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[8px] font-semibold ${
                      service.status === "active"
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-700 text-white"
                    }`}
                  >
                    {service.status}
                  </span>
                </div>

                <div className="p-3.5">
                  <h2 className="truncate text-[12px] font-semibold text-[#241a2e]">
                    {service.serviceName}
                  </h2>
                  <div className="mt-1.5 flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-[#a9761c]">
                      {formatCurrency(service.price)}
                    </span>
                    <span className="flex items-center gap-1 text-[#a3947f]">
                      <ClockIcon className="h-3 w-3" />
                      {formatDuration(service.duration)}
                    </span>
                  </div>

                  {deleteId === service.id ? (
                    <div className="mt-3 flex gap-2 border-t border-[#f3ece1] pt-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(service.id)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#b93b3b] py-1.5 text-[10px] font-semibold text-white disabled:opacity-50"
                      >
                        {busy && <Spinner className="h-3 w-3" />}
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(null)}
                        className="flex-1 rounded-md border border-[#e2d6c4] py-1.5 text-[10px] font-medium text-[#6b5a48]"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-1.5 border-t border-[#f3ece1] pt-3">
                      <button
                        type="button"
                        onClick={() => openEdit(service)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-md border border-[#e2d6c4] py-1.5 text-[9px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c]"
                      >
                        <EditIcon className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleStatus(service)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-md border border-[#e2d6c4] py-1.5 text-[9px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c] disabled:opacity-50"
                      >
                        {busy ? (
                          <Spinner className="h-3 w-3" />
                        ) : (
                          <ClockIcon className="h-3 w-3" />
                        )}
                        {service.status === "active" ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(service.id)}
                        aria-label={`Delete ${service.serviceName}`}
                        className="flex items-center justify-center rounded-md border border-[#e2d6c4] px-2 py-1.5 text-[#8a7b6a] transition hover:border-[#b93b3b] hover:text-[#b93b3b]"
                      >
                        <TrashIcon className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-[#140a20]/60 backdrop-blur-sm"
          />
          <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#e8dfd1] bg-[#fbf8f2] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#241a2e]">
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>
                <p className="mt-0.5 text-[11px] text-[#8a7b6a]">
                  {editingId
                    ? "Update the details of this service."
                    : "Add a new service to your salon menu."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d6c4] text-[#8a7b6a] transition hover:border-[#b93b3b] hover:text-[#b93b3b]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={save} className="mt-5 space-y-3">
              <div>
                <label
                  htmlFor="service-name"
                  className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                >
                  Service Name
                </label>
                <input
                  id="service-name"
                  required
                  value={draft.serviceName}
                  onChange={(event) =>
                    setDraft({ ...draft, serviceName: event.target.value })
                  }
                  placeholder="e.g. Keratin Treatment"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="service-category"
                    className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                  >
                    Category
                  </label>
                  <select
                    id="service-category"
                    value={draft.category}
                    onChange={(event) =>
                      setDraft({ ...draft, category: event.target.value })
                    }
                    className={inputClass}
                  >
                    {categories.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="service-duration"
                    className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                  >
                    Duration (min)
                  </label>
                  <input
                    id="service-duration"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={draft.duration}
                    onChange={(event) =>
                      setDraft({ ...draft, duration: event.target.value })
                    }
                    placeholder="30"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="service-price"
                    className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                  >
                    Price
                  </label>
                  <input
                    id="service-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={draft.price}
                    onChange={(event) =>
                      setDraft({ ...draft, price: event.target.value })
                    }
                    placeholder="60"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="service-status"
                    className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                  >
                    Availability
                  </label>
                  <select
                    id="service-status"
                    value={draft.status}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        status: event.target.value as ServiceStatus,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="active">Active (bookable)</option>
                    <option value="inactive">Inactive (hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="service-description"
                  className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]"
                >
                  Description
                </label>
                <textarea
                  id="service-description"
                  rows={3}
                  required
                  value={draft.description}
                  onChange={(event) =>
                    setDraft({ ...draft, description: event.target.value })
                  }
                  placeholder="Short description customers will see..."
                  className="w-full resize-none rounded-lg border border-[#e2d6c4] bg-white px-3 py-2.5 text-[12px] text-[#241a2e] outline-none transition placeholder:text-[#b3a48f] focus:border-[#b8862a]"
                />
              </div>

              <div>
                <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#8a7b6a]">
                  Service Image
                </span>
                <div className="flex items-center gap-3 rounded-lg border border-dashed border-[#ddd2c1] bg-white p-2.5">
                  {draft.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={draft.image}
                      alt="Service preview"
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#f6f1e8] text-[#a9761c]">
                      <UploadIcon className="h-5 w-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#e2d6c4] px-3 py-1.5 text-[10px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c] disabled:opacity-50"
                    >
                      {uploading ? (
                        <Spinner className="h-3 w-3" />
                      ) : (
                        <UploadIcon className="h-3 w-3" />
                      )}
                      {uploading ? "Uploading..." : draft.image ? "Replace image" : "Upload image"}
                    </button>
                    <p className="mt-1 text-[9px] text-[#a3947f]">
                      JPG, PNG or WebP, max 5 MB. Required for new services.
                    </p>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => upload(event.target.files?.[0])}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 flex-1 rounded-lg border border-[#e2d6c4] text-[11px] font-medium text-[#6b5a48] transition hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#a9761c] text-[11px] font-semibold text-white transition hover:bg-[#8f6215] disabled:opacity-50"
                >
                  {saving && <Spinner className="h-3.5 w-3.5" />}
                  {editingId ? "Save Changes" : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
