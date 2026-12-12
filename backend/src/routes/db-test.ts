import { prisma } from "../lib/prisma.js";

export async function GET() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT NOW() AS current_time`;

    return Response.json({
      success: true,
      message: "Houseziffy database connected successfully!",
      databaseTime: result,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return Response.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}