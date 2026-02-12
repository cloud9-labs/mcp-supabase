import { z } from 'zod';

/**
 * Zod schemas for tool parameter validation
 */

export const QuerySchema = z.object({
  table: z.string().describe('Table name to query'),
  select: z.string().optional().default('*').describe('Columns to select (default: *)'),
  filter: z.record(z.unknown()).optional().describe('Filter conditions (key-value pairs)'),
  order: z.string().optional().describe('Order by clause (e.g., "created_at.desc")'),
  limit: z.number().int().positive().optional().describe('Maximum number of rows to return'),
  offset: z.number().int().nonnegative().optional().describe('Number of rows to skip')
});

export const InsertSchema = z.object({
  table: z.string().describe('Table name to insert into'),
  data: z.union([
    z.record(z.unknown()),
    z.array(z.record(z.unknown()))
  ]).describe('Data to insert (single object or array of objects)')
});

export const UpdateSchema = z.object({
  table: z.string().describe('Table name to update'),
  data: z.record(z.unknown()).describe('Data to update'),
  filter: z.record(z.unknown()).describe('Filter conditions to match rows to update')
});

export const DeleteSchema = z.object({
  table: z.string().describe('Table name to delete from'),
  filter: z.record(z.unknown()).describe('Filter conditions to match rows to delete')
});

export const RpcSchema = z.object({
  function: z.string().describe('Name of the stored function to call'),
  args: z.record(z.unknown()).optional().default({}).describe('Arguments to pass to the function')
});

export const GetTableSchemaSchema = z.object({
  table: z.string().describe('Table name to get schema for')
});

export const UploadFileSchema = z.object({
  bucket: z.string().describe('Storage bucket name'),
  path: z.string().describe('File path within the bucket'),
  data: z.string().describe('File data (base64 encoded or text)'),
  contentType: z.string().optional().default('application/octet-stream').describe('MIME type of the file')
});

export const ListFilesSchema = z.object({
  bucket: z.string().describe('Storage bucket name'),
  path: z.string().optional().default('').describe('Path prefix to filter files'),
  limit: z.number().int().positive().optional().default(100).describe('Maximum number of files to return'),
  offset: z.number().int().nonnegative().optional().default(0).describe('Number of files to skip')
});

export const DeleteFileSchema = z.object({
  bucket: z.string().describe('Storage bucket name'),
  path: z.string().describe('File path to delete')
});

export const ExecuteSqlSchema = z.object({
  sql: z.string().describe('Raw SQL query to execute (requires execute_sql RPC function)')
});
