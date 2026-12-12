
"use client";

import { adminFetch, apiUrl } from "@/lib/api";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

type PropertyStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "Rejected"
  | "Published";

type ListingPurpose = "SALE";

type Property = {
  id: string;
  title: string;
  city: string;
  type: string;
  bhk: string;
  price: string;
  images: string[];
  videos: string[];
  status: PropertyStatus;
  approvalRemarks?: string | null;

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
  listingPurpose?: ListingPurpose;
  salePrice?: string | null;
};

type PropertyForm = {
  title: string;
  type: string;
  bhk: string;
  listingPurpose: ListingPurpose;

  state: string;
  city: string;
  locality: string;
  address: string;
  pincode: string;

  description: string;
  areaSqft: string;
  bathrooms: string;
  balconies: string;
  furnishing: string;
  amenities: string[];

  salePrice: string;
};

const emptyForm: PropertyForm = {
  title: "",
  type: "Residential",
  bhk: "2 BHK",
  listingPurpose: "SALE",

  state: "",
  city: "",
  locality: "",
  address: "",
  pincode: "",

  description: "",
  areaSqft: "",
  bathrooms: "",
  balconies: "",
  furnishing: "Unfurnished",
  amenities: [],

  salePrice: "",
};

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_VIDEOS = 5;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

const amenityOptions = [
  "Parking",
  "Lift",
  "Power Backup",
  "Security",
  "Swimming Pool",
  "Gym",
  "Clubhouse",
  "Garden",
  "Children's Play Area",
  "CCTV",
  "Visitor Parking",
  "Water Supply",
];

export default function PropertyInventory() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideos, setUploadingVideos] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [form, setForm] = useState<PropertyForm>(emptyForm);
  const [images, setImages] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]);
  const videoUploadController = useRef<AbortController | null>(null);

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
      setError(
        err instanceof Error ? err.message : "Unable to load properties"
      );
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadProperties);
  }, []);

  function resetForm() {
    // Abort an active Cloudinary video upload before closing/resetting the form.
    videoUploadController.current?.abort();
    videoUploadController.current = null;

    setUploadingVideos(false);
    setUploadingImages(false);
    setForm({ ...emptyForm, amenities: [] });
    setImages([]);
    setVideos([]);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function updateField<K extends keyof PropertyForm>(
    field: K,
    value: PropertyForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function toggleAmenity(amenity: string) {
    setForm((previous) => ({
      ...previous,
      amenities: previous.amenities.includes(amenity)
        ? previous.amenities.filter((item) => item !== amenity)
        : [...previous.amenities, amenity],
    }));
  }

  // Upload images to Cloudinary
  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files || []);

    if (!selectedFiles.length) return;

    const cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    const uploadPreset =
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError("Cloudinary configuration is missing. Check your .env file.");
      input.value = "";
      return;
    }

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      setError("Maximum 10 images allowed per property.");
      input.value = "";
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      setError(`You can upload only ${remainingSlots} more image(s).`);
      input.value = "";
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("Only JPG, PNG and WebP images are allowed.");
        input.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError("Each image must be smaller than 5 MB.");
        input.value = "";
        return;
      }
    }

    try {
      setUploadingImages(true);
      setError("");

      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", uploadPreset);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: uploadData,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.secure_url) {
          throw new Error(
            result.error?.message || "Image upload failed."
          );
        }

        uploadedUrls.push(result.secure_url);
      }

      setImages((previous) => [...previous, ...uploadedUrls]);
    } catch (err) {
      console.error("Cloudinary upload error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload images."
      );
    } finally {
      setUploadingImages(false);
      input.value = "";
    }
  }

  // Upload property videos to Cloudinary with cancellation support.
  async function handleVideoUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files || []);

    if (!selectedFiles.length) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError("Cloudinary configuration is missing. Check your .env file.");
      input.value = "";
      return;
    }

    const remainingSlots = MAX_VIDEOS - videos.length;

    if (remainingSlots <= 0 || selectedFiles.length > remainingSlots) {
      setError(
        `You can upload only ${Math.max(0, remainingSlots)} more video(s). Maximum 5 videos allowed.`
      );
      input.value = "";
      return;
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        setError("Only MP4, WebM and MOV videos are allowed.");
        input.value = "";
        return;
      }

      if (file.size > MAX_VIDEO_SIZE) {
        setError("Each video must be smaller than 50 MB.");
        input.value = "";
        return;
      }
    }

    // Do not allow overlapping video upload sessions.
    if (videoUploadController.current) {
      setError("A video upload is already in progress.");
      input.value = "";
      return;
    }

    const controller = new AbortController();
    videoUploadController.current = controller;

    try {
      setUploadingVideos(true);
      setError("");

      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        if (controller.signal.aborted) break;

        const uploadData = new FormData();
        uploadData.append("file", file);
        uploadData.append("upload_preset", uploadPreset);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
          {
            method: "POST",
            body: uploadData,
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.secure_url) {
          throw new Error(
            result.error?.message || `Video upload failed for ${file.name}.`
          );
        }

        uploadedUrls.push(result.secure_url);
      }

      if (!controller.signal.aborted && uploadedUrls.length > 0) {
        setVideos((previous) => [...previous, ...uploadedUrls]);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        console.info("Cloudinary video upload cancelled by user.");
      } else {
        console.error("Cloudinary video upload error:", err);
        setError(
          err instanceof Error ? err.message : "Unable to upload videos."
        );
      }
    } finally {
      // Only the active upload session may clear its loading state.
      if (videoUploadController.current === controller) {
        videoUploadController.current = null;
        setUploadingVideos(false);
      }

      input.value = "";
    }
  }

  function removeVideo(index: number) {
    setVideos((previous) => previous.filter((_, videoIndex) => videoIndex !== index));
  }

  function removeImage(index: number) {
    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );
  }

  function setCoverImage(index: number) {
    setImages((previous) => {
      if (index <= 0 || index >= previous.length) return previous;
      const reordered = [...previous];
      const [selectedCover] = reordered.splice(index, 1);
      reordered.unshift(selectedCover);
      return reordered;
    });
  }

  function getDisplayPrice() {
    return form.salePrice.trim();
  }

  // Add or edit property
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (uploadingImages || uploadingVideos) {
      setError("Please wait until all media uploads are complete.");
      return;
    }

    if (!form.city.trim()) {
      setError("Please enter the city.");
      return;
    }

    if (!getDisplayPrice()) {
      setError("Please enter the sale price.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        price: getDisplayPrice(),
        areaSqft: form.areaSqft ? Number(form.areaSqft) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        balconies: form.balconies ? Number(form.balconies) : null,
        images,
        videos,
      };

      const response = await adminFetch(apiUrl("/api/properties"), {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId
            ? { id: editingId, ...payload }
            : payload
        ),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save property");
      }

      await loadProperties();
      resetForm();
    } catch (err) {
      console.error("Save property error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to save property"
      );
    } finally {
      setSaving(false);
    }
  }

  // Edit existing property
  function handleEdit(property: Property) {
    setForm({
      title: property.title || "",
      type: property.type || "Residential",
      bhk: property.bhk || "2 BHK",
      listingPurpose: property.listingPurpose || "SALE",

      state: property.state || "",
      city: property.city || "",
      locality: property.locality || "",
      address: property.address || "",
      pincode: property.pincode || "",

      description: property.description || "",
      areaSqft: property.areaSqft?.toString() || "",
      bathrooms: property.bathrooms?.toString() || "",
      balconies: property.balconies?.toString() || "",
      furnishing: property.furnishing || "Unfurnished",
      amenities: property.amenities || [],

      salePrice: property.salePrice || "",
    });

    // Support older properties that only have the old price field
    if (!property.salePrice) {
      setForm((previous) => ({
        ...previous,
        salePrice: property.price || "",
      }));
    }

    setImages(property.images || []);
    setVideos(property.videos || []);
    setEditingId(property.id);
    setShowForm(true);
    setError("");
  }

  // Delete property
  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this property?")) {
      return;
    }

    try {
      setError("");

      const response = await adminFetch(
        apiUrl(`/api/properties?id=${encodeURIComponent(id)}`),
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete property");
      }

      await loadProperties();
    } catch (err) {
      console.error("Delete property error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete property"
      );
    }
  }

  // Submit for approval
  async function submitForApproval(id: string) {
    try {
      setError("");

      const response = await adminFetch(apiUrl("/api/properties"), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status: "Pending Approval",
          approvalRemarks: null,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit for approval");
      }

      await loadProperties();
    } catch (err) {
      console.error("Approval submission error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to submit for approval"
      );
    }
  }

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(search.toLowerCase()) ||
      property.city.toLowerCase().includes(search.toLowerCase()) ||
      (property.locality || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || property.status === filter;

    return matchesSearch && matchesFilter;
  });

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f8]">
        <p className="text-sm text-gray-500">Loading properties...</p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#d6a85f]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[#263747]";

  return (
    <main className="min-h-screen bg-[#f4f6f8] text-[#263747]">
      <section className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-4 sm:px-6 sm:py-5 md:px-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b18443]">
                Houseziffy Management
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#172c42]">
                Property Inventory
              </h2>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="rounded-lg bg-[#172c42] px-5 py-3 text-sm font-semibold text-white hover:bg-[#253e58]"
            >
              + Add Property
            </button>
          </header>

          <div className="px-4 py-6 sm:px-6 md:px-9 md:py-8">

            {/* INTRO */}
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-[#172c42]">
                Manage Properties
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Add, update and manage your complete property inventory.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* SUMMARY */}
            <div className="mb-7 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  label: "Total Properties",
                  value: properties.length,
                },
                {
                  label: "Draft Properties",
                  value: properties.filter((p) => p.status === "Draft").length,
                },
                {
                  label: "Published Properties",
                  value: properties.filter((p) => p.status === "Published").length,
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

            {/* ADD / EDIT FORM */}
            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="mb-8 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#172c42]">
                      {editingId ? "Edit Property" : "Add New Property"}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Complete the property information below.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm text-gray-500"
                  >
                    Close ✕
                  </button>
                </div>

                {/* SECTION 1: BASIC DETAILS */}
                <div className="border-b border-gray-100 pb-7">
                  <h4 className="mb-5 text-base font-bold text-[#172c42]">
                    1. Basic Property Details
                  </h4>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className={labelClass}>Property Title *</label>
                      <input
                        required
                        value={form.title}
                        onChange={(e) => updateField("title", e.target.value)}
                        placeholder="e.g. 3 BHK Apartment in Sector 62"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Property Category *</label>
                      <select
                        required
                        value={form.type}
                        onChange={(e) => updateField("type", e.target.value)}
                        className={inputClass}
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Plot">Plot / Land</option>
                        <option value="Industrial">Industrial</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Configuration *</label>
                      <select
                        value={form.bhk}
                        onChange={(e) => updateField("bhk", e.target.value)}
                        className={inputClass}
                      >
                        <option>1 BHK</option>
                        <option>2 BHK</option>
                        <option>3 BHK</option>
                        <option>4 BHK</option>
                        <option>5+ BHK</option>
                        <option>Studio</option>
                        <option>Plot</option>
                        <option>Office Space</option>
                        <option>Shop</option>
                        <option>Other</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Listing Purpose *</label>
                      <div className="rounded-lg border border-[#d6a85f] bg-amber-50 px-4 py-3 text-sm font-semibold text-[#172c42]">
                        For Sale
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: LOCATION */}
                <div className="border-b border-gray-100 py-7">
                  <h4 className="mb-5 text-base font-bold text-[#172c42]">
                    2. Location Details
                  </h4>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className={labelClass}>State</label>
                      <input
                        value={form.state}
                        onChange={(e) => updateField("state", e.target.value)}
                        placeholder="e.g. Uttar Pradesh"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>City *</label>
                      <input
                        required
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        placeholder="e.g. Noida"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Locality / Sector</label>
                      <input
                        value={form.locality}
                        onChange={(e) => updateField("locality", e.target.value)}
                        placeholder="e.g. Sector 62"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Pincode</label>
                      <input
                        value={form.pincode}
                        onChange={(e) => updateField("pincode", e.target.value)}
                        placeholder="e.g. 201301"
                        maxLength={10}
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Full Address</label>
                      <textarea
                        rows={3}
                        value={form.address}
                        onChange={(e) => updateField("address", e.target.value)}
                        placeholder="Enter complete property address"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 3: PROPERTY FEATURES */}
                <div className="border-b border-gray-100 py-7">
                  <h4 className="mb-5 text-base font-bold text-[#172c42]">
                    3. Property Features & Specifications
                  </h4>

                  <div className="grid gap-5 md:grid-cols-3">
                    <div>
                      <label className={labelClass}>Area (sq. ft.)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={form.areaSqft}
                        onChange={(e) => updateField("areaSqft", e.target.value)}
                        placeholder="e.g. 1450"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Bathrooms</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.bathrooms}
                        onChange={(e) => updateField("bathrooms", e.target.value)}
                        placeholder="e.g. 3"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Balconies</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.balconies}
                        onChange={(e) => updateField("balconies", e.target.value)}
                        placeholder="e.g. 2"
                        className={inputClass}
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className={labelClass}>Furnishing Status</label>
                      <select
                        value={form.furnishing}
                        onChange={(e) => updateField("furnishing", e.target.value)}
                        className={inputClass}
                      >
                        <option value="Unfurnished">Unfurnished</option>
                        <option value="Semi-Furnished">Semi-Furnished</option>
                        <option value="Fully Furnished">Fully Furnished</option>
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className={labelClass}>Amenities</label>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {amenityOptions.map((amenity) => (
                          <label
                            key={amenity}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-3 text-sm hover:bg-gray-50"
                          >
                            <input
                              type="checkbox"
                              checked={form.amenities.includes(amenity)}
                              onChange={() => toggleAmenity(amenity)}
                              className="accent-[#172c42]"
                            />
                            {amenity}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <label className={labelClass}>Property Description</label>
                      <textarea
                        rows={5}
                        value={form.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        placeholder="Describe the property, its features, surroundings and other important details..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 4: PRICING */}
                <div className="border-b border-gray-100 py-7">
                  <h4 className="mb-5 text-base font-bold text-[#172c42]">
                    4. Pricing Details
                  </h4>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className={labelClass}>Sale Price (₹) *</label>
                      <input
                        required
                        value={form.salePrice}
                        onChange={(e) => updateField("salePrice", e.target.value)}
                        placeholder="e.g. 8500000"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    Enter the amount in rupees without the ₹ symbol. The
                    selected pricing amount will also be saved in the existing
                    Price field for compatibility.
                  </p>
                </div>

                {/* SECTION 5: IMAGE UPLOAD */}
                <div className="border-b border-gray-100 py-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-[#172c42]">
                        5. Property Images
                      </h4>

                      <p className="mt-1 text-xs text-gray-500">
                        Upload up to 10 photos. JPG, PNG or WebP, maximum 5 MB each.
                      </p>
                    </div>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {images.length}/{MAX_IMAGES} Photos
                    </span>
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-[#d6a85f] hover:bg-amber-50">
                    <span className="text-3xl">📷</span>

                    <span className="mt-3 text-sm font-semibold text-[#172c42]">
                      {uploadingImages
                        ? "Uploading images..."
                        : "Click to upload property photos"}
                    </span>

                    <span className="mt-1 text-xs text-gray-500">
                      {images.length} of 10 images selected
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingImages || images.length >= MAX_IMAGES}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  {uploadingImages && (
                    <p className="mt-3 text-sm font-medium text-blue-600">
                      Please wait. Uploading your photos to Cloudinary...
                    </p>
                  )}

                  {images.length > 0 && (
                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                      {images.map((image, index) => (
                        <div
                          key={`${image}-${index}`}
                          className="group relative overflow-hidden rounded-lg border border-gray-200 bg-white"
                        >
                          <Image
                            src={image}
                            alt={`Property image ${index + 1}`}
                            width={320}
                            height={128}
                            className="h-32 w-full object-cover"
                          />

                          {index === 0 ? (
                            <span className="absolute bottom-2 left-2 rounded bg-[#172c42] px-2 py-1 text-xs font-semibold text-white">
                              Cover Photo
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCoverImage(index)}
                              disabled={uploadingImages}
                              className="absolute bottom-2 left-2 rounded bg-white/95 px-2 py-1 text-xs font-semibold text-[#172c42] shadow hover:bg-amber-100 disabled:opacity-50"
                            >
                              Set as Cover
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            disabled={uploadingImages}
                            aria-label={`Remove photo ${index + 1}`}
                            className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SECTION 6: PROPERTY VIDEOS */}
                <div className="border-b border-gray-100 py-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-[#172c42]">6. Property Videos</h4>
                      <p className="mt-1 text-xs text-gray-500">Upload up to 5 videos. MP4, WebM or MOV, maximum 50 MB each.</p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {videos.length}/{MAX_VIDEOS} Videos
                    </span>
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-[#d6a85f] hover:bg-amber-50">
                    <span className="text-3xl">🎥</span>
                    <span className="mt-3 text-sm font-semibold text-[#172c42]">
                      {uploadingVideos ? "Uploading videos..." : "Click to upload property videos"}
                    </span>
                    <span className="mt-1 text-xs text-gray-500">{videos.length} of {MAX_VIDEOS} videos selected</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      multiple
                      disabled={uploadingVideos || videos.length >= MAX_VIDEOS}
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </label>

                  {uploadingVideos && (
                    <p className="mt-3 text-sm font-medium text-blue-600">Please wait. Uploading your videos to Cloudinary...</p>
                  )}

                  {videos.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {videos.map((video, index) => (
                        <div key={`${video}-${index}`} className="relative overflow-hidden rounded-lg border border-gray-200 bg-black">
                          <video src={video} controls preload="metadata" className="h-44 w-full object-contain" />
                          <div className="flex items-center justify-between bg-white px-3 py-2">
                            <span className="text-xs font-medium text-gray-600">Video {index + 1}</span>
                            <button
                              type="button"
                              onClick={() => removeVideo(index)}
                              disabled={uploadingVideos}
                              className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                            >Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* FORM ACTIONS */}
                <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex flex-col gap-3 border-t border-gray-100 bg-white/95 p-4 sm:static sm:mx-0 sm:flex-row sm:border-0 sm:bg-transparent sm:p-0">
                  <button
                    type="submit"
                    disabled={saving || uploadingImages || uploadingVideos}
                    className="rounded-lg bg-[#d6a85f] px-6 py-3 text-sm font-bold text-[#172c42] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadingImages || uploadingVideos
                      ? "Uploading Media..."
                      : saving
                        ? "Saving..."
                        : editingId
                          ? "Update Property"
                          : "Save Property"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* SEARCH AND FILTER */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by property, city or locality..."
                className="w-full min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-base outline-none"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-base sm:w-auto"
              >
                <option value="All">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Published">Published</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* PROPERTY TABLE */}
            <div className="space-y-3 md:hidden">
              {filteredProperties.map((property) => (
                <article key={property.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-[#172c42]">{property.title}</h3>
                      <p className="mt-1 text-sm text-gray-500">{property.locality ? `${property.locality}, ` : ""}{property.city}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">{property.status}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-gray-600">
                    <p>{property.bhk}</p>
                    <p>For Sale</p>
                    <p>₹{property.price}</p>
                    <p>{property.areaSqft ? `${property.areaSqft} sq. ft.` : "Area —"}</p>
                    <p className="col-span-2">{property.images?.length || 0} photos / {property.videos?.length || 0} videos</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <button type="button" onClick={() => handleEdit(property)} className="rounded-lg border px-3 py-2 text-sm font-semibold">Edit</button>
                    {(property.status === "Draft" || property.status === "Rejected") && (
                      <button type="button" onClick={() => submitForApproval(property.id)} className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">Submit for Approval</button>
                    )}
                    <button type="button" onClick={() => handleDelete(property.id)} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">Delete</button>
                  </div>
                </article>
              ))}
              {filteredProperties.length === 0 && <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">No properties found.</p>}
            </div>

            <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm md:block">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Property</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Purpose</th>
                    <th className="px-5 py-4 font-semibold">Price</th>
                    <th className="px-5 py-4 font-semibold">Area</th>
                    <th className="px-5 py-4 font-semibold">Media</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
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

                      <td className="px-5 py-4">
                        {property.locality
                          ? `${property.locality}, ${property.city}`
                          : property.city}
                      </td>

                      <td className="px-5 py-4">
                        For Sale
                      </td>

                      <td className="px-5 py-4">
                        ₹{property.price}
                      </td>

                      <td className="px-5 py-4">
                        {property.areaSqft
                          ? `${property.areaSqft} sq. ft.`
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        {property.images?.length || 0} photos / {property.videos?.length || 0} videos
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          {property.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(property)}
                            className="font-semibold text-blue-600"
                          >
                            Edit
                          </button>

                          {(property.status === "Draft" ||
                            property.status === "Rejected") && (
                            <button
                              type="button"
                              onClick={() => submitForApproval(property.id)}
                              className="font-semibold text-green-700"
                            >
                              Submit for Approval
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(property.id)}
                            className="font-semibold text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProperties.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-5 py-16 text-center">
                        <p className="text-lg font-bold text-[#172c42]">
                          No properties found
                        </p>

                        <p className="mt-2 text-sm text-gray-500">
                          Click Add Property to create your first listing.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-gray-400">
              Newly added properties are saved in the database as Draft.
              Submit them for approval before they can be published on the
              public website.
            </p>
          </div>
      </section>
    </main>
  );
}
