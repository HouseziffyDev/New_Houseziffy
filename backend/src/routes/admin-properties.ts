import { prisma } from "../lib/prisma.js";
import { formatProperty } from "./properties.js";

export async function GET() {
  try {
    const properties = await prisma.property.findMany({
      where: { listingPurpose: "SALE" },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({
      success: true,
      properties: properties.map(formatProperty),
    });
  } catch (error) {
    console.error("Fetch admin properties error:", error);

    return Response.json(
      { success: false, message: "Unable to fetch properties." },
      { status: 500 }
    );
  }
}
