
"use client";

import { adminFetch, apiUrl } from "@/lib/api";

import { useEffect, useState } from "react";

type PropertyStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "Rejected"
  | "Published";

type Property = {
  id: string;
  title: string;
  city: string;
  type: string;
  bhk: string;
  price: string;
  status: PropertyStatus;
  approvalRemarks?: string | null;
};

export default function PropertyApprovals() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState("Pending Approval");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch properties from PostgreSQL
  async function loadProperties() {
    try {
      setError("");

      const response = await adminFetch(apiUrl("/api/admin/properties"), {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load properties");
      }

      setProperties(result.properties);
    } catch (err) {
      console.error("Load properties error:", err);
      setError("Unable to load properties. Please refresh the page.");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadProperties);
  }, []);

  // Update property status in PostgreSQL
  async function updateProperty(
    id: string,
    updates: {
      status: PropertyStatus;
      approvalRemarks?: string | null;
    }
  ) {
    try {
      setUpdatingId(id);
      setError("");

      const response = await adminFetch(apiUrl("/api/properties"), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          ...updates,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update property");
      }

      setProperties((previous) =>
        previous.map((property) =>
          property.id === id ? result.property : property
        )
      );
    } catch (err) {
      console.error("Update property error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the property."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Approve property
  function approveProperty(id: string) {
    updateProperty(id, {
      status: "Approved",
      approvalRemarks: null,
    });
  }

  // Reject property
  function rejectProperty(id: string) {
    const remarks = window.prompt(
      "Please enter the reason for rejection:"
    );

    if (!remarks || !remarks.trim()) return;

    updateProperty(id, {
      status: "Rejected",
      approvalRemarks: remarks.trim(),
    });
  }

  // Publish approved property
  function publishProperty(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to publish this property?"
    );

    if (!confirmed) return;

    updateProperty(id, {
      status: "Published",
    });
  }

  const filteredProperties = properties.filter((property) => {
    return filter === "All" || property.status === filter;
  });

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f8]">
        Loading approvals...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f6f8] text-[#263747]">
      <section className="min-w-0">
          <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 sm:py-5 md:px-9">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#b18443]">
              Houseziffy Management
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#172c42]">
              Approvals & Publishing
            </h2>
          </header>

          <div className="px-4 py-6 sm:px-6 md:px-9 md:py-8">
            {/* INTRO */}
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-[#172c42]">
                Property Review Centre
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Review submitted properties, approve or reject listings,
                and publish approved properties.
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="mb-7 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Pending Approval",
                  value: properties.filter(
                    (p) => p.status === "Pending Approval"
                  ).length,
                },
                {
                  label: "Approved",
                  value: properties.filter(
                    (p) => p.status === "Approved"
                  ).length,
                },
                {
                  label: "Rejected",
                  value: properties.filter(
                    (p) => p.status === "Rejected"
                  ).length,
                },
                {
                  label: "Published",
                  value: properties.filter(
                    (p) => p.status === "Published"
                  ).length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-gray-500">{item.label}</p>

                  <p className="mt-3 text-3xl font-bold text-[#172c42]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* FILTER */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[#172c42]">
                Property Submissions
              </h3>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
              >
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Published">Published</option>
                <option value="All">All Properties</option>
              </select>
            </div>

            {/* PROPERTY TABLE */}
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Property</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Type</th>
                    <th className="px-5 py-4 font-semibold">Price</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Remarks</th>
                    <th className="px-5 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProperties.map((property) => (
                    <tr key={property.id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#172c42]">
                          {property.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {property.bhk}
                        </p>
                      </td>

                      <td className="px-5 py-4">{property.city}</td>
                      <td className="px-5 py-4">{property.type}</td>
                      <td className="px-5 py-4">{property.price}</td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          {property.status}
                        </span>
                      </td>

                      <td className="max-w-[180px] px-5 py-4 text-xs text-gray-500">
                        {property.approvalRemarks || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-3">
                          {property.status === "Pending Approval" && (
                            <>
                              <button
                                disabled={updatingId === property.id}
                                onClick={() => approveProperty(property.id)}
                                className="font-semibold text-green-700 disabled:opacity-50"
                              >
                                {updatingId === property.id
                                  ? "Updating..."
                                  : "Approve"}
                              </button>

                              <button
                                disabled={updatingId === property.id}
                                onClick={() => rejectProperty(property.id)}
                                className="font-semibold text-red-600 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {property.status === "Approved" && (
                            <button
                              disabled={updatingId === property.id}
                              onClick={() => publishProperty(property.id)}
                              className="rounded-lg bg-[#172c42] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                            >
                              {updatingId === property.id
                                ? "Publishing..."
                                : "Publish"}
                            </button>
                          )}

                          {property.status === "Rejected" && (
                            <span className="text-xs text-gray-400">
                              Needs revision
                            </span>
                          )}

                          {property.status === "Published" && (
                            <span className="text-xs font-semibold text-green-700">
                              Live
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProperties.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-16 text-center">
                        <p className="text-lg font-bold text-[#172c42]">
                          No properties found
                        </p>

                        <p className="mt-2 text-sm text-gray-500">
                          Properties submitted for approval will appear here.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-gray-400">
              Only approved properties can be published. All status changes
              are saved directly to the PostgreSQL database.
            </p>
          </div>
      </section>
    </main>
  );
}
