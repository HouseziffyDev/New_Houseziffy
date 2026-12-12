"use client";

import { adminFetch, apiUrl } from "@/lib/api";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";

type EnquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "SITE_VISIT_SCHEDULED"
  | "CONVERTED"
  | "CLOSED";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  enquiryType: string;
  preferredContactTime: string | null;
  message: string | null;
  status: EnquiryStatus;
  createdAt: string;
  property: { id: string; title: string; city: string };
};

type FollowUp = {
  id: string;
  remarks: string;
  nextFollowUpAt: string | null;
  createdAt: string;
};

const statuses: Array<{ value: EnquiryStatus; label: string }> = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "SITE_VISIT_SCHEDULED", label: "Site Visit" },
  { value: "CONVERTED", label: "Converted" },
  { value: "CLOSED", label: "Closed" },
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [followUpsForId, setFollowUpsForId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [note, setNote] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [error, setError] = useState("");
  const [noteError, setNoteError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  async function loadEnquiries() {
    try {
      setError("");
      const response = await adminFetch(apiUrl("/api/enquiries"), {
        cache: "no-store",
      });
      const result: { success?: boolean; enquiries?: Enquiry[]; message?: string } =
        await response.json();

      if (!response.ok || !result.success || !Array.isArray(result.enquiries)) {
        throw new Error(result.message || "Unable to load enquiries.");
      }

      setEnquiries(result.enquiries);
      setSelectedId((current) =>
        result.enquiries?.some((enquiry) => enquiry.id === current)
          ? current
          : result.enquiries?.[0]?.id ?? ""
      );
    } catch (loadError) {
      console.error("Load enquiries error:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load enquiries. Please refresh the page."
      );
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadEnquiries);
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    let active = true;
    async function loadFollowUps() {
      try {
        setNoteError("");
        const response = await adminFetch(
          apiUrl(`/api/enquiry-followups?enquiryId=${encodeURIComponent(selectedId)}`),
          { cache: "no-store" }
        );
        const result: { success?: boolean; followUps?: FollowUp[]; message?: string } =
          await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.followUps)) {
          throw new Error(result.message || "Unable to load follow-up notes.");
        }
        if (active) {
          setFollowUps(result.followUps);
          setFollowUpsForId(selectedId);
        }
      } catch (loadError) {
        console.error("Load follow-up notes error:", loadError);
        if (active) {
          setNoteError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load follow-up notes."
          );
        }
      }
    }

    void loadFollowUps();
    return () => {
      active = false;
    };
  }, [selectedId]);

  const selectedEnquiry = enquiries.find((enquiry) => enquiry.id === selectedId);
  const summary = [
    { label: "Total", value: enquiries.length },
    ...statuses.map((status) => ({
      label: status.label,
      value: enquiries.filter((enquiry) => enquiry.status === status.value).length,
    })),
  ];

  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return enquiries.filter((enquiry) => {
      const searchable =
        `${enquiry.name} ${enquiry.phone} ${enquiry.email} ${enquiry.property.title} ${enquiry.property.city}`
          .toLocaleLowerCase();
      return (
        (!query || searchable.includes(query)) &&
        (filter === "ALL" || enquiry.status === filter)
      );
    });
  }, [enquiries, filter, search]);

  async function updateStatus(id: string, status: EnquiryStatus) {
    try {
      setUpdatingId(id);
      setError("");
      const response = await adminFetch(apiUrl("/api/enquiries"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result: { success?: boolean; enquiry?: Enquiry; message?: string } =
        await response.json();
      const updatedEnquiry = result.enquiry;
      if (!response.ok || !result.success || !updatedEnquiry) {
        throw new Error(result.message || "Unable to update enquiry status.");
      }
      setEnquiries((current) =>
        current.map((enquiry) =>
          enquiry.id === id ? updatedEnquiry : enquiry
        )
      );
    } catch (updateError) {
      console.error("Update enquiry status error:", updateError);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update enquiry status."
      );
    } finally {
      setUpdatingId("");
    }
  }

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId || !note.trim()) return;

    try {
      setSavingNote(true);
      setNoteError("");
      const response = await adminFetch(apiUrl("/api/enquiry-followups"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: selectedId,
          remarks: note.trim(),
          nextFollowUpAt: nextFollowUpAt || null,
        }),
      });
      const result: { success?: boolean; followUp?: FollowUp; message?: string } =
        await response.json();
      const addedFollowUp = result.followUp;
      if (!response.ok || !result.success || !addedFollowUp) {
        throw new Error(result.message || "Unable to save follow-up note.");
      }
      setFollowUps((current) => [
        addedFollowUp,
        ...(followUpsForId === selectedId ? current : []),
      ]);
      setFollowUpsForId(selectedId);
      setNote("");
      setNextFollowUpAt("");
    } catch (saveError) {
      console.error("Save follow-up note error:", saveError);
      setNoteError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save follow-up note."
      );
    } finally {
      setSavingNote(false);
    }
  }

  function statusSelect(enquiry: Enquiry) {
    return (
      <select
        aria-label={`Status for ${enquiry.name}`}
        value={enquiry.status}
        disabled={updatingId === enquiry.id}
        onChange={(event) => {
        const nextStatus = statuses.find(
          (status) => status.value === event.target.value
        );
        if (nextStatus) void updateStatus(enquiry.id, nextStatus.value);
        }}
        className="min-h-10 rounded-lg border border-gray-300 bg-white px-2.5 text-sm text-[#263747] disabled:opacity-60"
      >
        {statuses.map((status) => (
          <option key={status.value} value={status.value}>{status.label}</option>
        ))}
      </select>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f6f8] text-[#263747]">
      <header className="border-b border-gray-200 bg-white px-4 py-5 sm:px-6 md:px-9">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#b18443]">
          Houseziffy Management
        </p>
        <h1 className="mt-1 text-xl font-bold text-[#172c42]">Enquiries</h1>
      </header>

      <div className="px-4 py-6 sm:px-6 md:px-9 md:py-8">
        {error && (
          <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {summary.map((card) => (
            <div key={card.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-gray-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-[#172c42]">
                {loaded ? card.value : "..."}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem]">
            <label className="text-sm font-medium text-gray-600">
              Search enquiries
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, phone, email or property"
                className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
              />
            </label>
            <label className="text-sm font-medium text-gray-600">
              Filter by status
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#b18443]"
              >
                <option value="ALL">All statuses</option>
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="mt-5 space-y-3 md:hidden">
          {filteredEnquiries.map((enquiry) => (
            <article
              key={enquiry.id}
              onClick={() => setSelectedId(enquiry.id)}
              className={`rounded-xl border bg-white p-4 shadow-sm ${selectedId === enquiry.id ? "border-[#b18443]" : "border-gray-200"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-[#172c42]">{enquiry.name}</h2>
                  <p className="mt-1 text-sm text-gray-500">{enquiry.phone}</p>
                  <p className="break-all text-sm text-gray-500">{enquiry.email}</p>
                </div>
                {statusSelect(enquiry)}
              </div>
              <Link
                href={`/property/${enquiry.property.id}`}
                onClick={(event) => event.stopPropagation()}
                className="mt-3 inline-block text-sm font-medium text-[#8b642d] hover:underline"
              >
                {enquiry.property.title} · {enquiry.property.city}
              </Link>
              <p className="mt-2 text-xs text-gray-400">
                {enquiry.enquiryType} · {formatDate(enquiry.createdAt)}
              </p>
            </article>
          ))}
          {loaded && !error && filteredEnquiries.length === 0 && (
            <EmptyState hasEnquiries={enquiries.length > 0} />
          )}
        </div>

        <div className="mt-5 hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm md:block">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">Enquiry</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEnquiries.map((enquiry) => (
                <tr
                  key={enquiry.id}
                  onClick={() => setSelectedId(enquiry.id)}
                  className={`cursor-pointer ${selectedId === enquiry.id ? "bg-[#fbf8f2]" : "hover:bg-gray-50"}`}
                >
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#172c42]">{enquiry.name}</p>
                    <p className="mt-1 text-gray-500">{enquiry.phone}</p>
                    <p className="text-gray-500">{enquiry.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Link
                      href={`/property/${enquiry.property.id}`}
                      onClick={(event) => event.stopPropagation()}
                      className="font-medium text-[#8b642d] hover:underline"
                    >
                      {enquiry.property.title}
                    </Link>
                    <p className="mt-1 text-gray-500">{enquiry.property.city}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p>{enquiry.enquiryType}</p>
                    {enquiry.message && (
                      <p className="mt-1 max-w-xs truncate text-gray-500">{enquiry.message}</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                    {formatDate(enquiry.createdAt)}
                  </td>
                  <td className="px-4 py-4">{statusSelect(enquiry)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loaded && !error && filteredEnquiries.length === 0 && (
            <EmptyState hasEnquiries={enquiries.length > 0} />
          )}
        </div>

        {!loaded && (
          <p className="mt-6 rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Loading enquiries...
          </p>
        )}

        {selectedEnquiry && (
          <section className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#172c42]">Enquiry details</h2>
              <p className="mt-4 text-sm text-gray-600">
                <span className="font-semibold text-[#263747]">Property:</span>{" "}
                <Link
                  href={`/property/${selectedEnquiry.property.id}`}
                  className="text-[#8b642d] hover:underline"
                >
                  {selectedEnquiry.property.title}
                </Link>
              </p>
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-semibold text-[#263747]">Preferred contact:</span>{" "}
                {selectedEnquiry.preferredContactTime || "Not specified"}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                {selectedEnquiry.message || "No message provided."}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#172c42]">Follow-up notes</h2>
              {noteError && (
                <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {noteError}
                </p>
              )}
              <form onSubmit={addNote} className="mt-4 space-y-3">
                <label className="block text-sm font-medium text-gray-600">
                  Add a note
                  <textarea
                    required
                    maxLength={2000}
                    rows={3}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
                  />
                </label>
                <label className="block text-sm font-medium text-gray-600">
                  Next follow-up (optional)
                  <input
                    type="datetime-local"
                    value={nextFollowUpAt}
                    onChange={(event) => setNextFollowUpAt(event.target.value)}
                    className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-[#b18443]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={savingNote || !note.trim()}
                  className="min-h-11 rounded-lg bg-[#172c42] px-5 py-2 text-sm font-semibold text-white hover:bg-[#263f58] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingNote ? "Saving..." : "Add Note"}
                </button>
              </form>

              <div className="mt-6 space-y-3">
                {(followUpsForId === selectedId ? followUps : []).map((followUp) => (
                  <article key={followUp.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">{followUp.remarks}</p>
                    <p className="mt-2 text-xs text-gray-400">
                      {formatDate(followUp.createdAt)}
                      {followUp.nextFollowUpAt
                        ? ` · Next follow-up: ${formatDate(followUp.nextFollowUpAt)}`
                        : ""}
                    </p>
                  </article>
                ))}
                {followUpsForId === selectedId && followUps.length === 0 && !noteError && (
                  <p className="text-sm text-gray-500">No follow-up notes yet.</p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function EmptyState({ hasEnquiries }: { hasEnquiries: boolean }) {
  return (
    <div className="px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5eddf] text-xl text-[#9b6b2e]">
        {hasEnquiries ? "⌕" : "✉"}
      </span>
      <h2 className="mt-4 font-semibold text-[#172c42]">
        {hasEnquiries ? "No matching enquiries" : "No enquiries yet"}
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        {hasEnquiries
          ? "Try a different search or status filter."
          : "New customer enquiries will appear here."}
      </p>
    </div>
  );
}
