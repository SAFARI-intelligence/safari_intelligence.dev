import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listParks from "./tools/list-parks";
import listPackages from "./tools/list-packages";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "safari-mcp",
  title: "SAFARI",
  version: "0.1.0",
  instructions:
    "OAuth-protected, read-only sample catalog tools for SAFARI. Browse parks and safari package examples. Wildlife sighting and tracking data is not available through this MCP server.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [listParks, listPackages],
});
