import { supported, schemaFor, requestId, responseError, PlatformError } from '../../../../../lib/platform';
import { z } from 'zod';
export function GET(_request:Request,{params}:{params:Promise<{id:string}>}){ return params.then(({id})=>{ const tool=supported.find(t=>t.id===id),schema=schemaFor(id),rid=requestId(); return tool&&schema?Response.json({api_version:'v1',request_id:rid,tool:{...tool,input_schema:z.toJSONSchema(schema)}}):responseError(new PlatformError('unknown_tool',404),id,rid); }); }
