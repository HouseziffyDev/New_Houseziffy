import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";

const sampleProperties = [
  {
    title: "Sunny 2 BHK Apartment",
    city: "Pune",
    type: "Apartment",
    bhk: "2 BHK",
    price: "₹75 lakh",
    salePrice: "₹75 lakh",
    description: "A bright apartment close to local shops and transit.",
    areaSqft: 1050,
    bathrooms: 2,
    listingPurpose: "SALE" as const,
  },
  {
    title: "Family Home with Garden",
    city: "Bengaluru",
    type: "Independent House",
    bhk: "3 BHK",
    price: "₹1.2 crore",
    salePrice: "₹1.2 crore",
    description: "A comfortable family home with a private garden.",
    areaSqft: 1800,
    bathrooms: 3,
    listingPurpose: "SALE" as const,
  },
];

try {
  const propertyCount = await prisma.property.count();

  if (propertyCount === 0) {
    await prisma.property.createMany({ data: sampleProperties });
    console.log(`Seeded ${sampleProperties.length} sample properties.`);
  } else {
    console.log(`Skipped seeding; found ${propertyCount} existing properties.`);
  }
} finally {
  await prisma.$disconnect();
}
