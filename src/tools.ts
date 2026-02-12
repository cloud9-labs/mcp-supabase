import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SupabaseClient } from "./client.js";
import {
  QuerySchema,
  InsertSchema,
  UpdateSchema,
  DeleteSchema,
  RpcSchema,
  GetTableSchemaSchema,
  UploadFileSchema,
  ListFilesSchema,
  DeleteFileSchema,
  ExecuteSqlSchema
} from "./schemas.js";

/**
 * Register all Supabase tools with the MCP server
 */
export function registerTools(server: McpServer): void {
  let _client: SupabaseClient | null = null;
  
  const getClient = () => {
    if (!_client) {
      _client = new SupabaseClient();
    }
    return _client;
  };

  // Database Operations

  server.tool(
    "supabase_query",
    "Execute a SELECT query on a Supabase table with optional filtering, ordering, and pagination.",
    QuerySchema.shape,
    async (params) => {
      try {
        const result = await getClient().query(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_insert",
    "Insert one or more rows into a Supabase table.",
    InsertSchema.shape,
    async (params) => {
      try {
        const result = await getClient().insert(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_update",
    "Update rows in a Supabase table that match the filter conditions.",
    UpdateSchema.shape,
    async (params) => {
      try {
        const result = await getClient().update(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_delete",
    "Delete rows from a Supabase table that match the filter conditions.",
    DeleteSchema.shape,
    async (params) => {
      try {
        const result = await getClient().delete(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_rpc",
    "Call a stored function or RPC endpoint in Supabase.",
    RpcSchema.shape,
    async (params) => {
      try {
        const result = await getClient().rpc(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // Schema Introspection

  server.tool(
    "supabase_list_tables",
    "List all tables in the public schema of the Supabase database.",
    {},
    async () => {
      try {
        const result = await getClient().listTables();
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_get_table_schema",
    "Get column definitions and data types for a specific table.",
    GetTableSchemaSchema.shape,
    async (params) => {
      try {
        const result = await getClient().getTableSchema(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // Storage Operations

  server.tool(
    "supabase_upload_file",
    "Upload a file to a Supabase storage bucket.",
    UploadFileSchema.shape,
    async (params) => {
      try {
        const result = await getClient().uploadFile(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_list_files",
    "List files in a Supabase storage bucket with optional path filtering.",
    ListFilesSchema.shape,
    async (params) => {
      try {
        const result = await getClient().listFiles(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_delete_file",
    "Delete a file from a Supabase storage bucket.",
    DeleteFileSchema.shape,
    async (params) => {
      try {
        const result = await getClient().deleteFile(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.tool(
    "supabase_list_buckets",
    "List all storage buckets in the Supabase project.",
    {},
    async () => {
      try {
        const result = await getClient().listBuckets();
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // Advanced Operations

  server.tool(
    "supabase_execute_sql",
    "Execute raw SQL query via RPC endpoint (requires execute_sql function to be created in Supabase).",
    ExecuteSqlSchema.shape,
    async (params) => {
      try {
        const result = await getClient().executeSql(params);
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        return errorResult(error);
      }
    }
  );
}

/**
 * Format error response for MCP
 */
function errorResult(error: unknown) {
  const message = error instanceof Error ? error.message : "An unknown error occurred";
  return {
    content: [{
      type: "text" as const,
      text: `Error: ${message}`
    }],
    isError: true
  };
}
