
import { prisma } from "../lib/prisma.js";

export async function GET() {
  try {
    const [
      totalProperties,
      pendingApprovals,
      publishedListings,
      draftProperties,
      rejectedProperties,
      totalEnquiries,
      newEnquiries,
      contactedEnquiries,
      siteVisitEnquiries,
      convertedEnquiries,
      closedEnquiries,
    ] = await Promise.all([
      prisma.property.count({ where: { listingPurpose: "SALE" } }),

      prisma.property.count({
        where: { status: "PENDING_APPROVAL", listingPurpose: "SALE" },
      }),

      prisma.property.count({
        where: { status: "PUBLISHED", listingPurpose: "SALE" },
      }),

      prisma.property.count({
        where: { status: "DRAFT", listingPurpose: "SALE" },
      }),

      prisma.property.count({
        where: { status: "REJECTED", listingPurpose: "SALE" },
      }),
      prisma.enquiry.count(),
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.enquiry.count({ where: { status: "CONTACTED" } }),
      prisma.enquiry.count({ where: { status: "SITE_VISIT_SCHEDULED" } }),
      prisma.enquiry.count({ where: { status: "CONVERTED" } }),
      prisma.enquiry.count({ where: { status: "CLOSED" } }),
    ]);

    return Response.json({
      success: true,
      stats: {
        totalProperties,
        pendingApprovals,
        publishedListings,
        draftProperties,
        rejectedProperties,
        totalEnquiries,
        newEnquiries,
        contactedEnquiries,
        siteVisitEnquiries,
        convertedEnquiries,
        closedEnquiries,
      },
    });
  } catch (error) {
    console.error("Admin dashboard API error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to fetch admin dashboard statistics.",
      },
      { status: 500 }
    );
  }
}
