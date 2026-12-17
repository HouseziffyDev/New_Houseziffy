
"use client";

import { adminFetch, apiUrl } from "@/lib/api";

import { auth } from "@/lib/firebase";
import ProfileMenu from "@/components/ProfileMenu";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import FaqSection from "@/components/FaqSection";
import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

type Property = {
  id: string;
  title: string;
  city: string;
  type: string;
  bhk: string;
  price: string;
  images: string[];
  status: string;
  listingPurpose?: "SALE";
  approvalRemarks?: string | null;
};

const categories = [
  "All properties",
  "Buy",
  "New Projects",
];

export default function Home() {
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [bhk, setBhk] = useState("");
  const [category, setCategory] = useState("All properties");
  const [message, setMessage] = useState("");

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    if (!currentUser) {
      void Promise.resolve().then(() => {
        if (active) setIsAdmin(false);
      });
      return;
    }

    async function checkAdminAccess() {
      try {
        const response = await adminFetch(apiUrl("/api/admin/me"), {
          cache: "no-store",
        });
        const result = await response.json();

        if (active) {
          setIsAdmin(response.ok && result.isAdmin === true);
        }
      } catch (error) {
        console.error("Admin access check error:", error);
        if (active) setIsAdmin(false);
      }
    }

    void checkAdminAccess();

    return () => {
      active = false;
    };
  }, [currentUser]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("admin") === "denied") {
      void Promise.resolve().then(() => setMessage("Admin access is restricted."));
      url.searchParams.delete("admin");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadProperties() {
      try {
        const response = await fetch(apiUrl("/api/properties"), {
          cache: "no-store",
        });

        if (!response.ok) {
          console.log(
            "Properties API response:",
            response.status,
            response.statusText
          );
          throw new Error("Unable to fetch properties");
        }

        const result = await response.json();

        if (!isMounted) return;

        setPropertiesError("");
        if (result.success && Array.isArray(result.properties)) {
          setProperties(result.properties);
        } else {
          setProperties([]);
        }
      } catch (error) {
        console.error("Unable to load properties:", error);

        if (isMounted) {
          setProperties([]);
          setPropertiesError(
            "Unable to load properties right now. Please try again later."
          );
        }
      } finally {
        if (isMounted) {
          setPropertiesLoading(false);
        }
      }
    }

    loadProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  function formatPrice(price: string) {
    const numericPrice = Number(
      String(price).replace(/[₹,\s]/g, "")
    );

    if (!Number.isFinite(numericPrice)) {
      return "Price on Request";
    }

    return `₹${numericPrice.toLocaleString("en-IN")}`;
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      `Showing results for ${location || "all locations"} · ${
        propertyType || "Property Type"
      } · ${bhk || "Any BHK"}`
    );

    document.getElementById("properties")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function handleLogout() {
    try {
      setLogoutLoading(true);
      await signOut(auth);
      setMessage("You have been logged out successfully.");
    } catch (error) {
      console.error("Logout error:", error);
      setMessage("Unable to logout. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  }

  const publishedProperties = properties.filter(
    (property) =>
      property.status === "Published" && property.listingPurpose === "SALE"
  );

  const filteredProperties = publishedProperties.filter((property) => {
    const matchesCategory =
      category === "All properties" ||
      (category === "Buy" &&
        property.listingPurpose === "SALE") ||
      (category === "New Projects" &&
        (property.type === "New Project" ||
          property.type === "New Projects"));

    const matchesLocation =
      !location ||
      property.city.toLowerCase().includes(location.toLowerCase()) ||
      property.title.toLowerCase().includes(location.toLowerCase());

    const matchesType =
      !propertyType ||
      (propertyType === "Buy" &&
        property.listingPurpose === "SALE") ||
      (propertyType === "New Projects" &&
        property.type.toLowerCase().includes("new project"));

    const matchesBhk =
      !bhk || property.bhk.toLowerCase() === bhk.toLowerCase();

    return (
      matchesCategory &&
      matchesLocation &&
      matchesType &&
      matchesBhk
    );
  });

  return (
    <main className="min-h-screen bg-[#f7f6f3] text-[#171717]">

      <PublicHeader>
        {authLoading ? (
          <span className="text-xs text-gray-400">Loading...</span>
        ) : currentUser ? (
          <ProfileMenu
            email={currentUser.email}
            isAdmin={isAdmin}
            isLoggingOut={logoutLoading}
            onLogout={handleLogout}
          />
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#333333]"
          >
            Login
          </Link>
        )}
      </PublicHeader>

      {/* HERO */}
      <section
        className="relative flex min-h-[400px] items-center justify-center bg-cover bg-center px-4 py-12 text-center sm:min-h-[490px] sm:px-5 sm:py-16"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,.76), rgba(0,0,0,.38)), url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1800&auto=format&fit=crop')",
        }}
      >
        <div className="w-full max-w-[900px]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[3px] text-[#d4d4d4]">
            Find a place to call your own
          </p>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white min-[390px]:text-4xl sm:text-5xl md:text-6xl">
            Find a home that feels
            <br />
            right for you.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-200 sm:text-base">
            Explore homes across Noida, Greater Noida, Ghaziabad and Delhi.
            Discover a space that fits your life.
          </p>

          {/* PROPERTY SEARCH */}
          <form
            onSubmit={handleSearch}
            className="mt-7 grid min-w-0 gap-2 rounded-xl bg-white p-3 text-left shadow-2xl md:mt-9 md:grid-cols-[1.5fr_1fr_1fr_auto]"
          >
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, sector or locality"
              aria-label="Search city, sector or locality"
              className="min-w-0 rounded-lg bg-[#f5f5f4] px-4 py-4 text-sm text-black outline-none transition focus:ring-2 focus:ring-[#999999]"
            />

            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              aria-label="Property type"
              className="rounded-lg bg-[#f5f5f4] px-3 py-4 text-sm text-[#333333] outline-none focus:ring-2 focus:ring-[#999999]"
            >
              <option value="">Property Type</option>
              <option value="Buy">Buy</option>
              <option value="New Projects">New Projects</option>
            </select>

            <select
              value={bhk}
              onChange={(e) => setBhk(e.target.value)}
              aria-label="Number of bedrooms"
              className="rounded-lg bg-[#f5f5f4] px-3 py-4 text-sm text-[#333333] outline-none focus:ring-2 focus:ring-[#999999]"
            >
              <option value="">Any BHK</option>
              <option value="1 BHK">1 BHK</option>
              <option value="2 BHK">2 BHK</option>
              <option value="3 BHK">3 BHK</option>
              <option value="4 BHK">4 BHK</option>
            </select>

            <button
              type="submit"
              className="rounded-lg bg-black px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#333333]"
            >
              Search Homes
            </button>
          </form>
        </div>
      </section>

      {/* PROPERTY LISTINGS */}
      <section
        id="properties"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="mb-7">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-[#777777]">
            Find your next home
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl">
            Explore Properties
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Explore available properties and find the right space for you.
          </p>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-full border px-5 py-2.5 text-xs font-semibold transition ${
                category === item
                  ? "border-black bg-black text-white"
                  : "border-[#dedbd6] bg-white text-gray-600 hover:border-black hover:text-black"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {message && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-[#e7e5e4] bg-white p-3 text-sm text-gray-700"
          >
            {message}
          </div>
        )}

        {/* PROPERTY RESULTS */}
        {propertiesLoading ? (
          <div className="rounded-xl border border-[#e7e5e4] bg-white px-6 py-16 text-center">
            <p className="text-sm text-gray-500">
              Loading properties...
            </p>
          </div>
        ) : propertiesError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center text-sm text-red-700"
          >
            {propertiesError}
          </div>
        ) : filteredProperties.length > 0 ? (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {filteredProperties.length} properties found
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((property) => (
                <article
                  key={property.id}
                  className="group overflow-hidden rounded-xl border border-[#e7e5e4] bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* PROPERTY IMAGE */}
                  <div className="relative h-52 w-full overflow-hidden bg-[#eeece8]">
                    {Array.isArray(property.images) &&
                    property.images.length > 0 ? (
                      <Image
                        src={property.images[0]}
                        alt={property.title}
                        fill
                        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="text-5xl text-gray-400">⌂</span>
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black shadow-sm">
                      {property.type}
                    </span>
                  </div>

                  {/* PROPERTY DETAILS */}
                  <div className="p-5">
                    <h3 className="line-clamp-1 text-base font-semibold text-[#171717]">
                      {property.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {property.city}
                    </p>

                    <p className="mt-3 text-sm text-gray-600">
                      {property.bhk}
                    </p>

                    <div className="mt-5 border-t border-[#eeeeee] pt-4">
                      <p className="text-xl font-semibold text-black">
                        {formatPrice(property.price)}
                      </p>
                    </div>

                    <Link
                      href={`/property/${property.id}`}
                      className="mt-5 block w-full rounded-lg border border-black bg-black px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white hover:text-black"
                    >
                      View Property Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-[#d6d3ce] bg-white px-6 py-16 text-center">
            <div className="mb-4 text-4xl text-gray-400">⌂</div>

            <h3 className="text-xl font-semibold text-[#171717]">
              {publishedProperties.length === 0
                ? "New listings coming soon"
                : "No matching properties found"}
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500">
              {publishedProperties.length === 0
                ? "Properties published by the Houseziffy team will appear here. Check back soon to explore available homes."
                : "Try changing your location, property type or BHK filters to see more listings."}
            </p>
          </div>
        )}

        {/* TRUST SECTION */}
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Clear property information",
              description:
                "Explore property details and available information before making a decision.",
              icon: "✓",
            },
            {
              title: "Local market discovery",
              description:
                "Discover residential properties across Delhi NCR.",
              icon: "⌖",
            },
            {
              title: "Support when you need it",
              description:
                "Find useful information as you explore property listings.",
              icon: "♡",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#e7e5e4] bg-white p-7"
            >
              <div className="mb-4 text-2xl text-[#777777]">
                {item.icon}
              </div>

              <h3 className="font-semibold text-[#171717]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto grid max-w-[1200px] gap-8 border-t border-[#e7e5e4] px-5 py-16 sm:px-6 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2px] text-gray-500">
            About Houseziffy
          </p>

          <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#171717]">
            A simpler way to find your perfect home.
          </h2>
        </div>

        <p className="text-sm leading-8 text-gray-600">
          Houseziffy helps people discover residential properties for sale.
          Our goal is to make property discovery easier with
          clear information, useful location details and support from our
          team.
          <Link
            href="/about"
            className="mt-4 inline-flex font-semibold text-[#9b6b2e] transition hover:text-[#172c42] hover:underline"
          >
            Learn more about Houseziffy
          </Link>
        </p>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6"
      >
        <div className="rounded-2xl bg-[#111111] px-6 py-12 text-center text-white sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[2px] text-gray-400">
            Get in touch
          </p>

          <h2 className="mt-3 text-3xl font-semibold">
            Let us help you find a home.
          </h2>

          <p className="mt-3 text-sm text-gray-300">
            Have a question? Our team is here to help.
          </p>

          <a
            href="mailto:info@houseziffy.in"
            className="mt-7 inline-block rounded-lg bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
          >
            Contact Houseziffy
          </a>
        </div>
      </section>

      <FaqSection />
      <SiteFooter />
    </main>
  );
}
