
"use client";

import { adminFetch, apiUrl } from "@/lib/api";

import Link from "next/link";
import { useEffect, useState } from "react";

type DashboardStats = {
  totalProperties: number;
  pendingApprovals: number;
  publishedListings: number;
  draftProperties: number;
  rejectedProperties: number;
  totalEnquiries: number;
  newEnquiries: number;
  contactedEnquiries: number;
  siteVisitEnquiries: number;
  convertedEnquiries: number;
  closedEnquiries: number;
};

const modules = [
  {
    number: "01",
    title: "Property Inventory",
    description:
      "Add new properties, update details, manage pricing and images.",
    status: "Manage property listings",
    link: "/admin/properties",
  },
  {
    number: "02",
    title: "Property Approvals",
    description:
      "Review submitted properties, approve or reject listings.",
    status: "Manage approvals and publishing",
    link: "/admin/approvals",
  },
  {
    number: "03",
    title: "Enquiries",
    description:
      "Review customer enquiries, update their status and record follow-up notes.",
    status: "Manage customer enquiries",
    link: "/admin/enquiries",
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoaded(false);
        setError("");

        const response = await adminFetch(apiUrl("/api/admin-dashboard"), {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to load dashboard statistics."
          );
        }

        setStats(data.stats);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Unable to load dashboard data. Please refresh the page.");
      } finally {
        setLoaded(true);
      }
    }

    loadDashboard();
  }, []);

  const dashboardStats = [
    {
      title: "Total Properties",
      value: stats?.totalProperties ?? 0,
      description: "All properties in inventory",
      icon: "⌂",
    },
    {
      title: "Pending Approvals",
      value: stats?.pendingApprovals ?? 0,
      description: "Waiting for admin review",
      icon: "◷",
    },
    {
      title: "Published Listings",
      value: stats?.publishedListings ?? 0,
      description: "Visible on public website",
      icon: "✓",
    },
    {
      title: "Draft Properties",
      value: stats?.draftProperties ?? 0,
      description: "Properties saved as drafts",
      icon: "▤",
    },
    {
      title: "Rejected Properties",
      value: stats?.rejectedProperties ?? 0,
      description: "Listings rejected by admin",
      icon: "×",
    },
    {
      title: "Total Enquiries",
      value: stats?.totalEnquiries ?? 0,
      description: "All customer enquiries",
      icon: "✉",
    },
    {
      title: "New Enquiries",
      value: stats?.newEnquiries ?? 0,
      description: "Waiting for a first response",
      icon: "◷",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6f8] text-[#263747]">
      <section className="min-w-0">

          {/* HEADER */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-4 sm:px-6 sm:py-5 md:px-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b18443]">
                Houseziffy Management
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#172c42]">
                Admin Dashboard
              </h2>
            </div>

            <div className="rounded-lg border border-gray-200 px-4 py-2 text-sm">
              <span className="font-semibold">
                Administrator
              </span>
            </div>
          </header>

          <div className="px-4 py-6 sm:px-6 md:px-9 md:py-8">

            {/* WELCOME */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#172c42] sm:text-2xl">
                Welcome to Houseziffy
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Manage property inventory, approvals and publishing from one place.
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* STATISTICS */}
            <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
              {dashboardStats.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>

                    <span className="text-2xl text-[#b18443]">
                      {stat.icon}
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-[#172c42]">
                    {!loaded ? "..." : stat.value}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>

            {/* MANAGEMENT MODULES */}
            <div className="mt-10">
              <h3 className="text-lg font-bold text-[#172c42]">
                Management Modules
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Access and manage all modules of the Houseziffy admin portal.
              </p>

              <div className="mt-5 grid gap-5 lg:grid-cols-3">
                {modules.map((module) => (
                  <Link
                    key={module.number}
                    href={module.link}
                    className="block rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <p className="text-sm font-bold text-[#b18443]">
                      {module.number}
                    </p>

                    <h4 className="mt-3 text-lg font-bold text-[#172c42]">
                      {module.title}
                    </h4>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-gray-500">
                      {module.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-xs font-medium text-gray-400">
                        {module.status}
                      </span>

                      <span className="text-sm font-semibold text-[#b18443]">
                        Open Module →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* WORKFLOW */}
            <div className="mt-10 rounded-xl bg-[#172c42] p-7 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-[#e9c98f]">
                Property Publishing Workflow
              </p>

              <h3 className="mt-3 text-xl font-bold">
                Every property requires approval before publishing.
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300">
                Properties added to inventory will remain in draft or pending
                status until an authorized administrator approves them.
                Only approved and published properties will appear on the public website.
              </p>
            </div>

          </div>
      </section>
    </main>
  );
}
