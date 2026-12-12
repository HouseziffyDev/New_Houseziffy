import { prisma } from "../lib/prisma.js";

const enquiryStatuses = [
  "NEW",
  "CONTACTED",
  "SITE_VISIT_SCHEDULED",
  "CONVERTED",
  "CLOSED",
] as const;

const enquiryTypes = ["Buying", "Investment", "Site Visit", "General"] as const;

function isEnquiryType(value: string): value is (typeof enquiryTypes)[number] {
  return enquiryTypes.some((type) => type === value);
}

function isEnquiryStatus(value: unknown): value is (typeof enquiryStatuses)[number] {
  return (
    typeof value === "string" &&
    enquiryStatuses.some((status) => status === value)
  );
}

function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 && /^\+?[0-9\s()-]+$/.test(value);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Please submit valid enquiry details." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const propertyId =
    typeof body.propertyId === "string" ? body.propertyId.trim() : "";
  const enquiryType =
    typeof body.enquiryType === "string" ? body.enquiryType.trim() : "";
  const preferredContactTime =
    typeof body.preferredContactTime === "string"
      ? body.preferredContactTime.trim()
      : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 120) {
    return Response.json(
      { success: false, message: "Please enter your name (up to 120 characters)." },
      { status: 400 }
    );
  }

  if (!isValidPhone(phone)) {
    return Response.json(
      { success: false, message: "Please enter a valid phone number." },
      { status: 400 }
    );
  }

  if (!isValidEmail(email) || email.length > 254) {
    return Response.json(
      { success: false, message: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (body.consent !== true) {
    return Response.json(
      { success: false, message: "Consent is required to send an enquiry." },
      { status: 400 }
    );
  }

  if (!propertyId) {
    return Response.json(
      { success: false, message: "A valid property is required." },
      { status: 400 }
    );
  }

  if (!isEnquiryType(enquiryType)) {
    return Response.json(
      { success: false, message: "Please select a valid enquiry type." },
      { status: 400 }
    );
  }

  if (preferredContactTime.length > 120 || message.length > 2000) {
    return Response.json(
      { success: false, message: "Preferred contact time or message is too long." },
      { status: 400 }
    );
  }

  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true, status: true },
    });

    if (!property || property.status !== "PUBLISHED") {
      return Response.json(
        { success: false, message: "This property is not available for enquiries." },
        { status: 404 }
      );
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        propertyId,
        name,
        phone,
        email,
        enquiryType,
        preferredContactTime: preferredContactTime || null,
        message: message || null,
        consent: true,
        status: "NEW",
      },
    });

    return Response.json({ success: true, enquiry: { id: enquiry.id } }, { status: 201 });
  } catch (error) {
    console.error("Create enquiry error:", error);
    return Response.json(
      { success: false, message: "Unable to send your enquiry. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        propertyId: true,
        name: true,
        phone: true,
        email: true,
        enquiryType: true,
        preferredContactTime: true,
        message: true,
        source: true,
        status: true,
        consent: true,
        createdAt: true,
        updatedAt: true,
        property: { select: { id: true, title: true, city: true } },
      },
    });

    return Response.json({ success: true, enquiries });
  } catch (error) {
    console.error("Fetch enquiries error:", error);
    return Response.json(
      { success: false, message: "Unable to fetch enquiries." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Please submit a valid status update." },
      { status: 400 }
    );
  }

  const keys = Object.keys(body);
  if (
    keys.some((key) => key !== "id" && key !== "status") ||
    typeof body.id !== "string" ||
    !body.id.trim() ||
    !isEnquiryStatus(body.status)
  ) {
    return Response.json(
      { success: false, message: "Only a valid enquiry status can be changed." },
      { status: 400 }
    );
  }

  try {
    const enquiry = await prisma.enquiry.update({
      where: { id: body.id.trim() },
      data: { status: body.status },
      select: {
        id: true,
        propertyId: true,
        name: true,
        phone: true,
        email: true,
        enquiryType: true,
        preferredContactTime: true,
        message: true,
        source: true,
        status: true,
        consent: true,
        createdAt: true,
        updatedAt: true,
        property: { select: { id: true, title: true, city: true } },
      },
    });

    return Response.json({ success: true, enquiry });
  } catch (error) {
    console.error("Update enquiry status error:", error);
    return Response.json(
      { success: false, message: "Unable to update enquiry status." },
      { status: 500 }
    );
  }
}
