/**
 * Supabase REST API Client
 * Uses PostgREST for database operations and Storage API for file operations
 */

export interface SupabaseConfig {
  url: string;
  serviceKey: string;
}

export interface QueryOptions {
  select?: string;
  filter?: Record<string, unknown>;
  order?: string;
  limit?: number;
  offset?: number;
}

export interface StorageFileInfo {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: Record<string, unknown>;
}

export class SupabaseClient {
  private config: SupabaseConfig;
  private baseUrl: string;
  private storageUrl: string;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_KEY;

    if (!url || !serviceKey) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
    }

    this.config = { url, serviceKey };
    this.baseUrl = `${url}/rest/v1`;
    this.storageUrl = `${url}/storage/v1`;
  }

  private getHeaders(): Record<string, string> {
    return {
      'apikey': this.config.serviceKey,
      'Authorization': `Bearer ${this.config.serviceKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };
  }

  /**
   * Execute a SELECT query on a table
   */
  async query(params: {
    table: string;
    select?: string;
    filter?: Record<string, unknown>;
    order?: string;
    limit?: number;
    offset?: number;
  }): Promise<unknown[]> {
    const { table, select = '*', filter, order, limit, offset } = params;
    
    const url = new URL(`${this.baseUrl}/${table}`);
    url.searchParams.set('select', select);
    
    if (filter) {
      for (const [key, value] of Object.entries(filter)) {
        url.searchParams.set(key, `eq.${value}`);
      }
    }
    
    if (order) {
      url.searchParams.set('order', order);
    }
    
    if (limit) {
      url.searchParams.set('limit', limit.toString());
    }
    
    if (offset) {
      url.searchParams.set('offset', offset.toString());
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Query failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Insert rows into a table
   */
  async insert(params: {
    table: string;
    data: Record<string, unknown> | Record<string, unknown>[];
  }): Promise<unknown[]> {
    const { table, data } = params;
    
    const response = await fetch(`${this.baseUrl}/${table}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Insert failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Update rows in a table
   */
  async update(params: {
    table: string;
    data: Record<string, unknown>;
    filter: Record<string, unknown>;
  }): Promise<unknown[]> {
    const { table, data, filter } = params;
    
    const url = new URL(`${this.baseUrl}/${table}`);
    
    for (const [key, value] of Object.entries(filter)) {
      url.searchParams.set(key, `eq.${value}`);
    }

    const response = await fetch(url.toString(), {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Update failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Delete rows from a table
   */
  async delete(params: {
    table: string;
    filter: Record<string, unknown>;
  }): Promise<unknown[]> {
    const { table, filter } = params;
    
    const url = new URL(`${this.baseUrl}/${table}`);
    
    for (const [key, value] of Object.entries(filter)) {
      url.searchParams.set(key, `eq.${value}`);
    }

    const response = await fetch(url.toString(), {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Delete failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Call a stored function/RPC
   */
  async rpc(params: {
    function: string;
    args?: Record<string, unknown>;
  }): Promise<unknown> {
    const { function: fn, args = {} } = params;
    
    const response = await fetch(`${this.baseUrl}/rpc/${fn}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(args)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`RPC failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * List all tables via information_schema
   */
  async listTables(): Promise<string[]> {
    const result = await this.query({
      table: 'information_schema.tables',
      select: 'table_name',
      filter: {
        table_schema: 'public',
        table_type: 'BASE TABLE'
      }
    }) as Array<{ table_name: string }>;

    return result.map(r => r.table_name);
  }

  /**
   * Get table schema (column definitions)
   */
  async getTableSchema(params: { table: string }): Promise<unknown[]> {
    return this.query({
      table: 'information_schema.columns',
      select: 'column_name,data_type,is_nullable,column_default',
      filter: {
        table_schema: 'public',
        table_name: params.table
      }
    });
  }

  /**
   * Upload a file to storage
   */
  async uploadFile(params: {
    bucket: string;
    path: string;
    data: string;
    contentType?: string;
  }): Promise<{ Key: string }> {
    const { bucket, path, data, contentType = 'application/octet-stream' } = params;
    
    const response = await fetch(`${this.storageUrl}/object/${bucket}/${path}`, {
      method: 'POST',
      headers: {
        'apikey': this.config.serviceKey,
        'Authorization': `Bearer ${this.config.serviceKey}`,
        'Content-Type': contentType
      },
      body: data
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Upload failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * List files in a storage bucket
   */
  async listFiles(params: {
    bucket: string;
    path?: string;
    limit?: number;
    offset?: number;
  }): Promise<StorageFileInfo[]> {
    const { bucket, path = '', limit = 100, offset = 0 } = params;
    
    const response = await fetch(`${this.storageUrl}/object/list/${bucket}`, {
      method: 'POST',
      headers: {
        'apikey': this.config.serviceKey,
        'Authorization': `Bearer ${this.config.serviceKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prefix: path,
        limit,
        offset
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`List files failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(params: {
    bucket: string;
    path: string;
  }): Promise<{ message: string }> {
    const { bucket, path } = params;
    
    const response = await fetch(`${this.storageUrl}/object/${bucket}/${path}`, {
      method: 'DELETE',
      headers: {
        'apikey': this.config.serviceKey,
        'Authorization': `Bearer ${this.config.serviceKey}`
      }
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Delete file failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * List storage buckets
   */
  async listBuckets(): Promise<Array<{ id: string; name: string; public: boolean }>> {
    const response = await fetch(`${this.storageUrl}/bucket`, {
      method: 'GET',
      headers: {
        'apikey': this.config.serviceKey,
        'Authorization': `Bearer ${this.config.serviceKey}`
      }
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`List buckets failed: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Execute raw SQL via RPC endpoint
   */
  async executeSql(params: { sql: string }): Promise<unknown> {
    const { sql } = params;
    
    // This requires a custom RPC function to be created in Supabase
    // CREATE OR REPLACE FUNCTION execute_sql(query text) RETURNS json AS $$
    // DECLARE result json;
    // BEGIN EXECUTE query INTO result; RETURN result; END;
    // $$ LANGUAGE plpgsql SECURITY DEFINER;
    
    return this.rpc({
      function: 'execute_sql',
      args: { query: sql }
    });
  }
}
