import { prisma } from "../lib/prisma.js";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const enquiryId = searchParams.get("enquiryId")?.trim();

  if (!enquiryId) {
    return Response.json(
      { success: false, message: "An enquiry ID is required." },
      { status: 400 }
    );
  }

  try {
    const followUps = await prisma.enquiryFollowUp.findMany({
      where: { enquiryId },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ success: true, followUps });
  } catch (error) {
    console.error("Fetch enquiry follow-ups error:", error);
    return Response.json(
      { success: false, message: "Unable to fetch follow-up notes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Please submit a valid follow-up note." },
      { status: 400 }
    );
  }

  const enquiryId =
    typeof body.enquiryId === "string" ? body.enquiryId.trim() : "";
  const remarks = typeof body.remarks === "string" ? body.remarks.trim() : "";

  if (!enquiryId || !remarks || remarks.length > 2000) {
    return Response.json(
      { success: false, message: "A note of up to 2,000 characters is required." },
      { status: 400 }
    );
  }

  let nextFollowUpAt: Date | null = null;
  if (body.nextFollowUpAt !== undefined && body.nextFollowUpAt !== null && body.nextFollowUpAt !== "") {
    if (typeof body.nextFollowUpAt !== "string") {
      return Response.json(
        { success: false, message: "The follow-up date is invalid." },
        { status: 400 }
      );
    }
    nextFollowUpAt = new Date(body.nextFollowUpAt);
    if (Number.isNaN(nextFollowUpAt.getTime())) {
      return Response.json(
        { success: false, message: "The follow-up date is invalid." },
        { status: 400 }
      );
    }
  }

  try {
    const followUp = await prisma.enquiryFollowUp.create({
      data: { enquiryId, remarks, nextFollowUpAt },
    });

    return Response.json({ success: true, followUp }, { status: 201 });
  } catch (error) {
    console.error("Create enquiry follow-up error:", error);
    return Response.json(
      { success: false, message: "Unable to save the follow-up note." },
      { status: 500 }
    );
  }
}
