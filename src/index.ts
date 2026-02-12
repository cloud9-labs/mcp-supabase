#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./tools.js";

/**
 * Create and configure the MCP server
 */
function createServer(): McpServer {
  const server = new McpServer({
    name: "supabase-mcp-server",
    version: "0.1.0"
  });

  registerTools(server);
  
  return server;
}

/**
 * Create a sandbox server for testing (with mock credentials)
 */
export function createSandboxServer(): McpServer {
  process.env.SUPABASE_URL ??= "https://sandbox.supabase.co";
  process.env.SUPABASE_SERVICE_KEY ??= "sandbox-key";
  
  return createServer();
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  
  await server.connect(transport);

  // Graceful shutdown handlers
  process.on("SIGINT", async () => {
    await server.close();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await server.close();
    process.exit(0);
  });
}

// Run the server
main().catch((error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});
