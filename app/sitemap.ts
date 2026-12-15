import type { MetadataRoute } from "next";
import { listPublicCaregivers } from "@/lib/caregivers/public";
import servicesData from "@/data/services.json";

const BASE_URL =
  process.env.NEXTAUTH_URL?.replace(/\/$/, "") || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const staticRoutes = [
    "",
    "/services",
    "/caregivers",
    "/about",
    "/contact",
    "/login",
    "/register",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const serviceRoutes = servicesData
    .filter((s) => s.isActive)
    .map((service) => ({
      url: `${BASE_URL}/service/${service.service_id}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const caregiverRoutes = (await listPublicCaregivers().catch(() => [])).map((caregiver) => ({
    url: `${BASE_URL}/caregivers/${caregiver.id}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...caregiverRoutes];
}
