import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { parks } from "@/lib/safari-data";

export default defineTool({
  name: "list_parks",
  title: "List parks",
  description: "Browse sample East African park descriptions. This catalog does not contain wildlife tracking data.",
  inputSchema: {
    country: z
      .enum(["Kenya", "Tanzania", "Uganda", "Rwanda"])
      .optional()
      .describe("Optional filter by country."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ country }) => {
    const rows = parks
      .filter((p) => !country || p.country === country)
      .map(({ id, name, country: parkCountry, highlights }) => ({
        id,
        name,
        country: parkCountry,
        highlights,
        sampleData: true,
      }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { parks: rows, notice: "Sample park descriptions; not wildlife location data." },
    };
  },
});
