import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { packages } from "@/lib/safari-data";

export default defineTool({
  name: "list_safari_packages",
  title: "List safari packages",
  description:
    "Browse sample safari package descriptions with indicative KSh/USD prices, duration, country, inclusions and ratings. These examples are not a booking or availability confirmation.",
  inputSchema: {
    country: z.string().optional().describe("Country name filter."),
    maxPriceUsd: z.number().positive().optional().describe("Max package price in USD."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ country, maxPriceUsd }) => {
    const rows = packages
      .filter((p) => !country || p.country.toLowerCase() === country.toLowerCase())
      .filter((p) => !maxPriceUsd || p.priceUsd <= maxPriceUsd)
      .map(({ id, title, subtitle, days, priceKsh, priceUsd, country: packageCountry, includes, rating }) => ({
        id,
        title,
        subtitle,
        days,
        priceKsh,
        priceUsd,
        country: packageCountry,
        includes,
        rating,
        sampleData: true,
      }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { packages: rows, notice: "Sample listings and indicative values; verify availability and pricing before booking." },
    };
  },
});
