"use client";

import { apiUrl } from "@/lib/api";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useRef, useState, type FormEvent } from "react";

type Property = {
  id: string;
  title: string;
  city: string;
  type: string;
  bhk: string;
  price: string;
  images: string[];
  videos?: string[];
  status: string;
  listingPurpose?: "SALE";
  state?: string | null;
  locality?: string | null;
  address?: string | null;
  pincode?: string | null;
  description?: string | null;
  areaSqft?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  furnishing?: string | null;
  amenities?: string[];
  salePrice?: string | null;
};

type PropertyDetailsProps = {
  params: Promise<{ id: string }>;
};

type EnquiryForm = {
  name: string;
  phone: string;
  email: string;
  enquiryType: string;
  preferredContactTime: string;
  message: string;
  consent: boolean;
};

const emptyEnquiryForm: EnquiryForm = {
  name: "",
  phone: "",
  email: "",
  enquiryType: "Buying",
  preferredContactTime: "",
  message: "",
  consent: false,
};

type FactIconName = "bed" | "home" | "area" | "bath" | "balcony" | "furnishing";

const cardClass =
  "rounded-2xl border border-[#e7e5e4] bg-white p-5 shadow-sm sm:p-7";

function uniqueText(values: Array<string | null | undefined>) {
  const seen = new Set<string>();
  return values.reduce<string[]>((result, value) => {
    const text = value?.trim();
    const key = text?.toLocaleLowerCase();
    if (text && key && !seen.has(key)) {
      seen.add(key);
      result.push(text);
    }
    return result;
  }, []);
}

function formatLocation(property: Property) {
  const place = uniqueText([
    property.locality,
    property.city,
    property.state,
  ]).join(", ");
  const pincode = property.pincode?.trim();
  return `${place}${pincode ? ` - ${pincode}` : ""}`;
}

function formatStreetAddress(property: Property) {
  const parts = property.address
    ?.split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts?.length) return "";

  const locationParts = uniqueText([
    property.locality,
    property.city,
    property.state,
    property.pincode,
  ]).map((part) => part.toLocaleLowerCase());
  const distinctParts = parts.filter(
    (part) => !locationParts.includes(part.toLocaleLowerCase())
  );
  return distinctParts.join(", ");
}

function parsePrice(value?: string | number | null) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return { formatted: "Price on Request", compact: "", amount: null as number | null };
  }

  const normalized = raw
    .replace(/^(?:₹|INR|Rs\.?)/i, "")
    .replace(/[,\s]/g, "");
  const match = normalized.match(/^(\d+(?:\.\d+)?)(lakh|lac|l|crore|cr|c)?$/i);

  if (!match) {
    return { formatted: raw, compact: "", amount: null as number | null };
  }

  const number = Number(match[1]);
  const unit = match[2]?.toLowerCase();
  const multiplier =
    unit === "lakh" || unit === "lac" || unit === "l"
      ? 100_000
      : unit === "crore" || unit === "cr" || unit === "c"
        ? 10_000_000
        : 1;
  const amount = number * multiplier;
  const formatted = `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount)}`;

  if (amount >= 10_000_000) {
    return {
      formatted,
      compact: `${new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 2,
      }).format(amount / 10_000_000)} Crore`,
      amount,
    };
  }

  if (amount >= 100_000) {
    return {
      formatted,
      compact: `${new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 2,
      }).format(amount / 100_000)} Lakh`,
      amount,
    };
  }

  return { formatted, compact: "", amount };
}

function FactIcon({ name }: { name: FactIconName }) {
  const paths: Record<FactIconName, React.ReactNode> = {
    bed: <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 15h18M6 9V6h5v3m2 0V6h5v3M3 18v2m18-2v2" />,
    home: <path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z" />,
    area: <path d="m4 16 12-12 4 4L8 20H4zm9-9 4 4m-7-1 2 2m-5 1 2 2" />,
    bath: <path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm2 0V7a3 3 0 0 1 6 0v1m-8 12-1 2m17-2 1 2" />,
    balcony: <path d="M4 4h16v16H4zm0 5h16M8 9v11m4-11v11m4-11v11" />,
    furnishing: <path d="M5 12V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M4 12h16v6H4zm2 6v2m12-2v2" />,
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-bold text-[#172c42] sm:text-xl">{children}</h2>
      <span className="mt-3 block h-1 w-12 rounded-full bg-[#b18443]" />
    </div>
  );
}

function LoadingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f6f3]">
      <PublicHeader />
      <main
        aria-busy="true"
        aria-label="Loading property details"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8"
      >
        <div className="h-4 w-56 animate-pulse rounded bg-gray-200" />
        <div className="mt-7 h-9 w-3/4 animate-pulse rounded bg-gray-200 sm:w-1/2" />
        <div className="mt-3 h-5 w-2/3 animate-pulse rounded bg-gray-200 sm:w-1/3" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,0.9fr)]">
          <div className="space-y-5">
            <div className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-200 sm:aspect-[16/9]" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-xl bg-gray-200"
                />
              ))}
            </div>
            <div className="h-40 animate-pulse rounded-2xl bg-gray-200" />
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-gray-200" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function PropertyDetails({ params }: PropertyDetailsProps) {
  const { id } = use(params);
  const [property, setProperty] = useState<Property | null>(null);
  const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enquiryForm, setEnquiryForm] = useState<EnquiryForm>(emptyEnquiryForm);
  const [enquirySending, setEnquirySending] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState("");
  const enquirySectionRef = useRef<HTMLElement>(null);
  const enquirySubmittingRef = useRef(false);

  const imageCount = property?.images?.length ?? 0;

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (!user) return;
        setEnquiryForm((current) => ({
          ...current,
          name: current.name || user.displayName || "",
          email: current.email || user.email || "",
        }));
      }),
    []
  );

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!property || enquirySubmittingRef.current) return;

    enquirySubmittingRef.current = true;
    setEnquirySending(true);
    setEnquiryError("");
    setEnquirySuccess("");

    try {
      const response = await fetch(apiUrl("/api/enquiries"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...enquiryForm, propertyId: property.id }),
      });
      const result: { success?: boolean; message?: string } = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send your enquiry.");
      }

      setEnquiryForm(emptyEnquiryForm);
      setEnquirySuccess(
        "Thank you for your enquiry. Our team will be in touch with you soon."
      );
    } catch (submitError) {
      console.error("Submit enquiry error:", submitError);
      setEnquiryError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to send your enquiry. Please try again."
      );
    } finally {
      enquirySubmittingRef.current = false;
      setEnquirySending(false);
    }
  }

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    async function loadProperty() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(apiUrl("/api/properties"), {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load properties.");
        }

        const data: { properties?: Property[] } = await response.json();
        const properties = Array.isArray(data.properties) ? data.properties : [];
        const found = properties.find((item) => item.id === id);

        if (!found || found.status !== "Published") {
          if (isMounted) {
            setError("This property is not available right now.");
          }
          return;
        }

        if (isMounted) {
          setProperty(found);
          setSimilarProperties(
            properties
              .filter(
                (item) =>
                  item.id !== found.id &&
                  item.status === "Published" &&
                  item.city.trim().toLocaleLowerCase() ===
                    found.city.trim().toLocaleLowerCase()
              )
              .slice(0, 3)
          );
        }
      } catch (loadError) {
        console.error("Property details loading error:", loadError);
        if (isMounted) {
          setError("Something went wrong while loading this property.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadProperty();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (!galleryOpen && !activeVideo) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setGalleryOpen(false);
        setActiveVideo(null);
      } else if (galleryOpen && imageCount > 1 && event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedImage((index) => (index + 1) % imageCount);
      } else if (galleryOpen && imageCount > 1 && event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedImage((index) => (index - 1 + imageCount) % imageCount);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeVideo, galleryOpen, imageCount]);

  if (loading) return <LoadingPage />;

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f7f6f3]">
        <PublicHeader />
        <main className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f4ead9] text-3xl text-[#9b6b2e]">
            ⌂
          </span>
          <h1 className="mt-5 text-2xl font-bold text-[#172c42]">
            Property unavailable
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-gray-600">
            {error || "This property could not be found. Browse our current listings instead."}
          </p>
          <Link
            href="/#properties"
            className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-[#172c42] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263f58] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b18443]"
          >
            Back to Listings
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const images = Array.isArray(property.images)
    ? property.images.filter((image) => typeof image === "string" && image.trim())
    : [];
  const videos = Array.isArray(property.videos)
    ? property.videos.filter((video) => typeof video === "string" && video.trim())
    : [];
  const amenities = Array.isArray(property.amenities)
    ? property.amenities.filter((amenity) => typeof amenity === "string" && amenity.trim())
    : [];
  const location = formatLocation(property);
  const streetAddress = formatStreetAddress(property);
  const locationSummary = uniqueText([property.locality, property.city]).join(", ");
  const price = parsePrice(property.salePrice?.trim() || property.price);
  const pricePerSqft =
    price.amount !== null && property.areaSqft && property.areaSqft > 0
      ? `₹${new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 0,
        }).format(price.amount / property.areaSqft)}`
      : "";

  const allFacts: Array<{
    label: string;
    value: string;
    icon: FactIconName;
  }> = [
    { label: "BHK", value: property.bhk?.trim() || "", icon: "bed" },
    { label: "Property Type", value: property.type?.trim() || "", icon: "home" },
    {
      label: "Area",
      value:
        property.areaSqft != null
          ? `${new Intl.NumberFormat("en-IN").format(property.areaSqft)} sq. ft.`
          : "",
      icon: "area",
    },
    {
      label: "Bathrooms",
      value: property.bathrooms != null ? String(property.bathrooms) : "",
      icon: "bath",
    },
    {
      label: "Balconies",
      value: property.balconies != null ? String(property.balconies) : "",
      icon: "balcony",
    },
    { label: "Furnishing", value: property.furnishing?.trim() || "", icon: "furnishing" },
  ];
  const facts = allFacts.filter((fact) => fact.value);

  function showImage(index: number) {
    setSelectedImage(index);
    setGalleryOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#172c42]">
      <PublicHeader>
        <Link
          href="/#properties"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-medium text-[#445467] transition hover:text-[#9b6b2e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b18443]"
        >
          <span aria-hidden="true">←</span>
          Back to Listings
        </Link>
      </PublicHeader>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-gray-500 sm:text-sm">
          <ol className="flex min-w-0 flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#9b6b2e]">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/#properties" className="hover:text-[#9b6b2e]">Properties</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-[55vw] truncate text-gray-700 sm:max-w-md">
              {property.title}
            </li>
          </ol>
        </nav>

        <section className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#172c42] sm:text-3xl lg:text-4xl">
              {property.title}
            </h1>
            <span className="rounded-full border border-[#ead8b8] bg-[#f7eddc] px-3 py-1 text-xs font-semibold text-[#8b642d]">
              For Sale
            </span>
          </div>
          {location && (
            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-gray-600 sm:text-base">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="mt-0.5 h-5 w-5 shrink-0 text-[#b18443]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>{location}</span>
            </p>
          )}
        </section>

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,0.9fr)] lg:gap-8">
          <aside className="order-first h-fit min-w-0 lg:sticky lg:top-24 lg:order-last">
            <div className={cardClass}>
              <p className="text-sm font-medium text-gray-500">Property Price</p>
              <p className="mt-2 break-words text-3xl font-bold tracking-tight text-[#172c42] sm:text-4xl">
                {price.formatted}
              </p>
              {price.compact && (
                <p className="mt-1 text-sm font-medium text-gray-500">
                  {price.compact}
                </p>
              )}
              {(property.bhk || property.type) && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm font-medium text-gray-600">
                  {[property.bhk?.trim(), property.type?.trim()].filter(Boolean).join(" · ")}
                </p>
              )}
              {locationSummary && (
                <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-gray-600">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#b18443]" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {locationSummary}
                </p>
              )}
              {property.areaSqft != null && (
                <p className="mt-3 text-sm text-gray-600">
                  {new Intl.NumberFormat("en-IN").format(property.areaSqft)} sq. ft.
                </p>
              )}
              {pricePerSqft && (
                <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  Price per sq. ft.{" "}
                  <span className="font-semibold text-[#172c42]">{pricePerSqft}</span>
                </p>
              )}
              <button
                type="button"
                onClick={() =>
                  enquirySectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
                className="mt-6 min-h-12 w-full rounded-lg bg-[#172c42] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263f58] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b18443]"
              >
                Contact About Property
              </button>
            </div>
          </aside>

          <div className="order-last min-w-0 space-y-6 lg:order-first">
            {(images.length > 0 || videos.length > 0) && (
              <section aria-label="Property gallery" className="overflow-hidden rounded-2xl border border-[#e7e5e4] bg-white p-2.5 shadow-sm sm:p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#e9e7e2] sm:aspect-[16/9]">
                  {images.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => showImage(selectedImage)}
                      aria-label={`Open image ${selectedImage + 1} of ${images.length}`}
                      className="absolute inset-0 h-full w-full cursor-zoom-in"
                    >
                      <Image
                        src={images[selectedImage] || images[0]}
                        alt={`${property.title} — photo ${selectedImage + 1}`}
                        fill
                        priority
                        sizes="(max-width: 1023px) 100vw, 66vw"
                        className="object-cover"
                      />
                    </button>
                  ) : videos[0] ? (
                    <button
                      type="button"
                      onClick={() => setActiveVideo(videos[0])}
                      aria-label="Watch property video"
                      className="group absolute inset-0 h-full w-full"
                    >
                      <video
                        src={videos[0]}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25 text-white">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-2xl text-[#172c42] shadow-lg transition group-hover:scale-105">
                          ▶
                        </span>
                        <span className="rounded-full bg-black/60 px-4 py-1.5 text-sm font-semibold">
                          Watch Video
                        </span>
                      </span>
                    </button>
                  ) : null}
                  {images.length > 1 && (
                    <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white">
                      {selectedImage + 1} / {images.length}
                    </span>
                  )}
                </div>

                {(images.length > 1 || (images.length > 0 && videos.length > 0) || videos.length > 1) && (
                  <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1 sm:mt-3 sm:gap-3">
                    {images.map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => showImage(index)}
                        aria-label={`View and open image ${index + 1} of ${images.length}`}
                        aria-pressed={selectedImage === index}
                        className={`relative h-[68px] w-[92px] shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-[82px] sm:w-[116px] ${
                          selectedImage === index
                            ? "border-[#b18443]"
                            : "border-transparent opacity-80 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={image}
                          alt={`${property.title} — thumbnail ${index + 1}`}
                          fill
                          sizes="116px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                    {(images.length > 0 ? videos : videos.slice(1)).map((video, index) => (
                      <button
                        key={`${video}-${index}`}
                        type="button"
                        onClick={() => setActiveVideo(video)}
                        aria-label={`Watch property video ${index + 1}`}
                        className="group relative flex h-[68px] w-[112px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#172c42] text-white sm:h-[82px] sm:w-[138px]"
                      >
                        {images[0] && (
                          <Image
                            src={images[0]}
                            alt=""
                            fill
                            sizes="138px"
                            className="object-cover opacity-50 transition group-hover:opacity-40"
                          />
                        )}
                        <span className="relative flex items-center gap-2 text-xs font-semibold">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#172c42]">
                            ▶
                          </span>
                          Watch Video
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {facts.length > 0 && (
              <section className={cardClass}>
                <SectionHeading>Overview</SectionHeading>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="min-w-0 rounded-xl border border-[#eeeae3] bg-[#fcfbf9] p-3.5 sm:p-4"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5eddf] text-[#9b6b2e]">
                        <FactIcon name={fact.icon} />
                      </span>
                      <p className="mt-3 text-xs text-gray-500">{fact.label}</p>
                      <p className="mt-1 break-words text-sm font-semibold text-[#172c42]">
                        {fact.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {streetAddress && (
              <section className={cardClass}>
                <SectionHeading>Location Details</SectionHeading>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
                  <dt className="font-medium text-gray-500">Property address</dt>
                  <dd className="min-w-0 break-words leading-6 text-[#263747]">
                    {streetAddress}
                  </dd>
                </dl>
              </section>
            )}

            {property.description?.trim() && (
              <section className={cardClass}>
                <SectionHeading>About This Property</SectionHeading>
                <p className="max-w-3xl whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
                  {property.description.trim()}
                </p>
              </section>
            )}

            {amenities.length > 0 && (
              <section className={cardClass}>
                <SectionHeading>Amenities &amp; Facilities</SectionHeading>
                <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  {amenities.map((amenity, index) => (
                    <li
                      key={`${amenity}-${index}`}
                      className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#eeeae3] bg-[#fcfbf9] px-3 py-3 text-sm text-gray-700"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f5eddf] text-xs font-bold text-[#9b6b2e]">
                        ✓
                      </span>
                      <span className="break-words">{amenity}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <section
          ref={enquirySectionRef}
          className="mt-8 scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-5 shadow-sm sm:p-7"
        >
          <SectionHeading>Enquire About This Property</SectionHeading>
          <p className="mb-6 text-sm leading-6 text-gray-600">
            Share a few details and our property team will contact you.
          </p>

          {enquirySuccess && (
            <p role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
              {enquirySuccess}
            </p>
          )}
          {enquiryError && (
            <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {enquiryError}
            </p>
          )}

          <form onSubmit={submitEnquiry} className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ["name", "Full Name", "text", "Your full name"],
                ["phone", "Phone", "tel", "Your phone number"],
                ["email", "Email", "email", "you@example.com"],
              ] as const
            ).map(([name, label, type, placeholder]) => (
              <label key={name} className="block text-sm font-medium text-[#263747]">
                {label}
                <input
                  required
                  type={type}
                  value={enquiryForm[name]}
                  onChange={(event) =>
                    setEnquiryForm((current) => ({
                      ...current,
                      [name]: event.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
                />
              </label>
            ))}

            <label className="block text-sm font-medium text-[#263747]">
              Enquiry Type
              <select
                value={enquiryForm.enquiryType}
                onChange={(event) =>
                  setEnquiryForm((current) => ({
                    ...current,
                    enquiryType: event.target.value,
                  }))
                }
                className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
              >
                {["Buying", "Investment", "Site Visit", "General"].map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-[#263747]">
              Preferred Contact Time
              <input
                type="text"
                maxLength={120}
                value={enquiryForm.preferredContactTime}
                onChange={(event) =>
                  setEnquiryForm((current) => ({
                    ...current,
                    preferredContactTime: event.target.value,
                  }))
                }
                placeholder="e.g. Weekdays after 5 PM"
                className="mt-2 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
              />
            </label>

            <label className="block text-sm font-medium text-[#263747] sm:col-span-2">
              Message
              <textarea
                maxLength={2000}
                rows={4}
                value={enquiryForm.message}
                onChange={(event) =>
                  setEnquiryForm((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
                placeholder="Tell us how we can help (optional)"
                className="mt-2 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#b18443] focus:ring-2 focus:ring-[#b18443]/20"
              />
            </label>

            <label className="flex items-start gap-3 text-sm leading-6 text-gray-600 sm:col-span-2">
              <input
                required
                type="checkbox"
                checked={enquiryForm.consent}
                onChange={(event) =>
                  setEnquiryForm((current) => ({
                    ...current,
                    consent: event.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 shrink-0 accent-[#172c42]"
              />
              <span>I agree to be contacted about this property and consent to the use of my details for this enquiry.</span>
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={enquirySending}
                className="min-h-12 w-full rounded-lg bg-[#172c42] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263f58] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {enquirySending ? "Sending..." : "Send Enquiry"}
              </button>
            </div>
          </form>
        </section>

        {similarProperties.length > 0 && (
          <section className="mt-10 sm:mt-14">
            <div className="mb-5">
              <SectionHeading>Similar Properties</SectionHeading>
              <p className="text-sm text-gray-500">
                More homes for sale in {property.city}.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {similarProperties.map((similar) => {
                const similarPrice = parsePrice(
                  similar.salePrice?.trim() || similar.price
                );
                const cover = similar.images?.[0];
                return (
                  <article
                    key={similar.id}
                    className="group min-w-0 overflow-hidden rounded-2xl border border-[#e7e5e4] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <Link
                      href={`/property/${similar.id}`}
                      className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#b18443]"
                    >
                      <div className="relative h-48 overflow-hidden bg-[#eeece8]">
                        {cover ? (
                          <Image
                            src={cover}
                            alt={similar.title}
                            fill
                            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-5xl text-[#b18443]">
                            ⌂
                          </div>
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#172c42] shadow-sm">
                          {similar.type}
                        </span>
                      </div>
                      <div className="p-5">
                        <h3 className="line-clamp-1 text-base font-semibold text-[#172c42]">
                          {similar.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">{similar.city}</p>
                        {similar.bhk && (
                          <p className="mt-2 text-sm text-gray-600">{similar.bhk}</p>
                        )}
                        <p className="mt-4 border-t border-gray-100 pt-4 text-xl font-bold text-[#172c42]">
                          {similarPrice.formatted}
                        </p>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {galleryOpen && images.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property image gallery"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) setGalleryOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setGalleryOpen(false)}
            aria-label="Close image gallery"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 text-2xl text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ×
          </button>
          <p className="absolute left-4 top-6 text-sm font-medium text-white sm:left-8">
            {selectedImage + 1} / {images.length}
          </p>
          <div className="relative h-[72vh] w-full max-w-6xl sm:h-[82vh]">
            <Image
              src={images[selectedImage] || images[0]}
              alt={`${property.title} — photo ${selectedImage + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSelectedImage((index) => (index - 1 + images.length) % images.length)
                }
                aria-label="Previous image"
                className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/45 text-2xl text-white transition hover:bg-white/15 sm:left-6"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedImage((index) => (index + 1) % images.length)
                }
                aria-label="Next image"
                className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/45 text-2xl text-white transition hover:bg-white/15 sm:right-6"
              >
                ›
              </button>
            </>
          )}
        </div>
      )}

      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property video"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveVideo(null);
          }}
        >
          <div className="relative w-full max-w-5xl">
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
              className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/40 text-2xl text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              ×
            </button>
            <video
              src={activeVideo}
              poster={images[0]}
              controls
              autoPlay
              playsInline
              className="max-h-[80vh] w-full rounded-xl bg-black"
            />
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
