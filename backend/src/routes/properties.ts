
import { prisma } from "../lib/prisma.js";

const statusToFrontend: Record<string, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending Approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PUBLISHED: "Published",
};

const statusToDatabase: Record<string, string> = {
  Draft: "DRAFT",
  "Pending Approval": "PENDING_APPROVAL",
  Approved: "APPROVED",
  Rejected: "REJECTED",
  Published: "PUBLISHED",
};

const listingPurposes = ["SALE"] as const;

const allowedStatusTransitions: Record<string, string[]> = {
  DRAFT: ["PENDING_APPROVAL"],
  PENDING_APPROVAL: ["APPROVED", "REJECTED"],
  APPROVED: ["PUBLISHED"],
  REJECTED: [],
  PUBLISHED: [],
};

export function formatProperty(property: any) {
  const safeProperty = { ...property };
  delete safeProperty.monthlyRent;
  delete safeProperty.securityDeposit;
  delete safeProperty.leaseAmount;

  return {
    ...safeProperty,
    images: property.images ?? [],
    videos: property.videos ?? [],
    amenities: property.amenities ?? [],
    status: statusToFrontend[property.status] ?? property.status,
  };
}

function validateCloudinaryUrls(
  value: unknown,
  maxItems: number,
  resourceType: "image" | "video"
): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) {
    return null;
  }

  const valid = value.every((item) => {
    if (typeof item !== "string" || !item.trim()) return false;

    try {
      const url = new URL(item);

      return (
        url.protocol === "https:" &&
        url.hostname === "res.cloudinary.com" &&
        url.pathname.includes(`/${resourceType}/upload/`)
      );
    } catch {
      return false;
    }
  });

  return valid ? value.map((item) => item.trim()) : null;
}

function validateImages(value: unknown): string[] | null {
  return validateCloudinaryUrls(value, 10, "image");
}

function validateVideos(value: unknown): string[] | null {
  return validateCloudinaryUrls(value, 5, "video");
}

function validateOptionalString(value: unknown) {
  if (value === null) return { valid: true, value: null };
  if (typeof value !== "string") return { valid: false, value: undefined };

  return { valid: true, value: value.trim() };
}

function validateNumber(
  value: unknown,
  integerOnly = false
): { valid: boolean; value: number | null | undefined } {
  if (value === null || value === "") {
    return { valid: true, value: null };
  }

  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return { valid: false, value: undefined };
  }

  if (integerOnly && !Number.isInteger(value)) {
    return { valid: false, value: undefined };
  }

  return { valid: true, value };
}

function validateAmenities(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;

  if (
    !value.every(
      (item) => typeof item === "string" && item.trim().length > 0
    )
  ) {
    return null;
  }

  return value.map((item: string) => item.trim());
}

// GET: Fetch published properties
export async function GET() {
  try {
    const properties = await prisma.property.findMany({
      where: {
        status: "PUBLISHED",
        listingPurpose: "SALE",
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({
      success: true,
      properties: properties.map(formatProperty),
    });
  } catch (error) {
    console.error("Fetch properties error:", error);

    return Response.json(
      {
        success: false,
        message:
          "Unable to fetch properties. Check DATABASE_URL and confirm database migrations are applied.",
      },
      { status: 500 }
    );
  }
}

// POST: Create property
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { title, city, type, bhk, salePrice } = body;

    if (
      ![title, city, type, bhk, salePrice].every(
        (value) => typeof value === "string" && value.trim()
      )
    ) {
      return Response.json(
        {
          success: false,
          message: "Title, city, type, BHK and price are required",
        },
        { status: 400 }
      );
    }

    const listingPurpose = body.listingPurpose ?? "SALE";

    if (!listingPurposes.includes(listingPurpose)) {
      return Response.json(
        {
          success: false,
          message: "Invalid listing purpose. Only SALE listings are supported.",
        },
        { status: 400 }
      );
    }

    let images: string[] = [];
    let videos: string[] = [];

    if (body.images !== undefined) {
      const validatedImages = validateImages(body.images);

      if (!validatedImages) {
        return Response.json(
          {
            success: false,
            message: "Invalid images. Maximum 10 Cloudinary image URLs allowed.",
          },
          { status: 400 }
        );
      }

      images = validatedImages;
    }

    if (body.videos !== undefined) {
      const validatedVideos = validateVideos(body.videos);

      if (!validatedVideos) {
        return Response.json(
          {
            success: false,
            message: "Invalid videos. Maximum 5 Cloudinary video URLs allowed.",
          },
          { status: 400 }
        );
      }

      videos = validatedVideos;
    }

    let amenities: string[] = [];

    if (body.amenities !== undefined) {
      const validatedAmenities = validateAmenities(body.amenities);

      if (!validatedAmenities) {
        return Response.json(
          {
            success: false,
            message: "Amenities must be an array of valid strings.",
          },
          { status: 400 }
        );
      }

      amenities = validatedAmenities;
    }

    const areaSqft = validateNumber(body.areaSqft);
    const bathrooms = validateNumber(body.bathrooms, true);
    const balconies = validateNumber(body.balconies, true);

    if (!areaSqft.valid || !bathrooms.valid || !balconies.valid) {
      return Response.json(
        {
          success: false,
          message: "Invalid area, bathroom or balcony value.",
        },
        { status: 400 }
      );
    }

    const optionalFields = [
      "state",
      "locality",
      "address",
      "pincode",
      "description",
      "furnishing",
    ];

    const optionalData: Record<string, any> = {};

    for (const field of optionalFields) {
      if (body[field] !== undefined) {
        const result = validateOptionalString(body[field]);

        if (!result.valid) {
          return Response.json(
            { success: false, message: `Invalid value for ${field}` },
            { status: 400 }
          );
        }

        optionalData[field] = result.value;
      }
    }

    const property = await prisma.property.create({
      data: {
        title: title.trim(),
        city: city.trim(),
        type: type.trim(),
        bhk: bhk.trim(),
        price: salePrice.trim(),

        state: optionalData.state,
        locality: optionalData.locality,
        address: optionalData.address,
        pincode: optionalData.pincode,

        description: optionalData.description,
        areaSqft: areaSqft.value,
        bathrooms: bathrooms.value,
        balconies: balconies.value,
        furnishing: optionalData.furnishing,
        amenities,

        listingPurpose,
        salePrice: salePrice.trim(),

        images,
        videos,
        status: "DRAFT",
      },
    });

    return Response.json(
      { success: true, property: formatProperty(property) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create property error:", error);

    return Response.json(
      { success: false, message: "Unable to create property" },
      { status: 500 }
    );
  }
}

// PATCH: Edit property or update status
export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      status,
      approvalRemarks,
      images,
      videos,
    } = body;

    if (!id || typeof id !== "string") {
      return Response.json(
        { success: false, message: "Valid property ID is required" },
        { status: 400 }
      );
    }

    const data: Record<string, any> = {};

    for (const field of ["title", "city", "type", "bhk"]) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== "string" || !body[field].trim()) {
          return Response.json(
            { success: false, message: `Invalid value for ${field}` },
            { status: 400 }
          );
        }

        data[field] = body[field].trim();
      }
    }

    const optionalFields = [
      "state",
      "locality",
      "address",
      "pincode",
      "description",
      "furnishing",
    ];

    for (const field of optionalFields) {
      if (body[field] !== undefined) {
        const result = validateOptionalString(body[field]);

        if (!result.valid) {
          return Response.json(
            { success: false, message: `Invalid value for ${field}` },
            { status: 400 }
          );
        }

        data[field] = result.value;
      }
    }

    if (body.salePrice !== undefined) {
      if (typeof body.salePrice !== "string" || !body.salePrice.trim()) {
        return Response.json(
          { success: false, message: "Sale price is required." },
          { status: 400 }
        );
      }

      data.salePrice = body.salePrice.trim();
      data.price = body.salePrice.trim();
    }

    if (body.areaSqft !== undefined) {
      const result = validateNumber(body.areaSqft);

      if (!result.valid) {
        return Response.json(
          { success: false, message: "Invalid area value" },
          { status: 400 }
        );
      }

      data.areaSqft = result.value;
    }

    if (body.bathrooms !== undefined) {
      const result = validateNumber(body.bathrooms, true);

      if (!result.valid) {
        return Response.json(
          { success: false, message: "Invalid bathrooms value" },
          { status: 400 }
        );
      }

      data.bathrooms = result.value;
    }

    if (body.balconies !== undefined) {
      const result = validateNumber(body.balconies, true);

      if (!result.valid) {
        return Response.json(
          { success: false, message: "Invalid balconies value" },
          { status: 400 }
        );
      }

      data.balconies = result.value;
    }

    if (body.listingPurpose !== undefined) {
      if (!listingPurposes.includes(body.listingPurpose)) {
        return Response.json(
          {
            success: false,
            message: "Invalid listing purpose. Only SALE listings are supported.",
          },
          { status: 400 }
        );
      }

      data.listingPurpose = body.listingPurpose;
    }

    if (body.amenities !== undefined) {
      const validatedAmenities = validateAmenities(body.amenities);

      if (!validatedAmenities) {
        return Response.json(
          { success: false, message: "Invalid amenities" },
          { status: 400 }
        );
      }

      data.amenities = validatedAmenities;
    }

    if (images !== undefined) {
      const validatedImages = validateImages(images);

      if (!validatedImages) {
        return Response.json(
          {
            success: false,
            message: "Invalid images. Maximum 10 Cloudinary image URLs allowed.",
          },
          { status: 400 }
        );
      }

      data.images = validatedImages;
    }

    if (videos !== undefined) {
      const validatedVideos = validateVideos(videos);

      if (!validatedVideos) {
        return Response.json(
          {
            success: false,
            message: "Invalid videos. Maximum 5 Cloudinary video URLs allowed.",
          },
          { status: 400 }
        );
      }

      data.videos = validatedVideos;
    }

    if (status !== undefined) {
      if (!statusToDatabase[status]) {
        return Response.json(
          { success: false, message: "Invalid property status" },
          { status: 400 }
        );
      }

      data.status = statusToDatabase[status];

      const currentProperty = await prisma.property.findUnique({
        where: { id },
        select: { status: true },
      });

      if (currentProperty && currentProperty.status !== data.status) {
        const allowedTransitions =
          allowedStatusTransitions[currentProperty.status] ?? [];

        if (!allowedTransitions.includes(data.status)) {
          const nextStatuses = allowedTransitions.length
            ? allowedTransitions.join(", ")
            : "none";

          return Response.json(
            {
              success: false,
              message: `Cannot change property status from ${currentProperty.status} to ${data.status}. Allowed next statuses: ${nextStatuses}.`,
            },
            { status: 400 }
          );
        }
      }
    }

    if (approvalRemarks !== undefined) {
      if (
        approvalRemarks !== null &&
        typeof approvalRemarks !== "string"
      ) {
        return Response.json(
          { success: false, message: "Invalid approval remarks" },
          { status: 400 }
        );
      }

      data.approvalRemarks = approvalRemarks;
    }

    const property = await prisma.property.update({
      where: { id },
      data,
    });

    return Response.json({
      success: true,
      property: formatProperty(property),
    });
  } catch (error) {
    console.error("Update property error:", error);

    return Response.json(
      { success: false, message: "Unable to update property" },
      { status: 500 }
    );
  }
}

// DELETE: Delete property
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return Response.json(
        { success: false, message: "Property ID is required" },
        { status: 400 }
      );
    }

    await prisma.property.delete({ where: { id } });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Delete property error:", error);

    return Response.json(
      { success: false, message: "Unable to delete property" },
      { status: 500 }
    );
  }
}
