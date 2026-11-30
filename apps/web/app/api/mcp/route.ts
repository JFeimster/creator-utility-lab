import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { bearer, bodySize, configured, PlatformError, rateLimit, recommendations, requestId, responseError, runTool, schemaFor, supported } from '../../../lib/platform';

export const runtime='nodejs';
const outputSchema=z.object({api_version:z.string(),request_id:z.string(),tool_id:z.string(),execution_mode:z.string(),result:z.object({headline:z.string(),metric:z.string(),summary:z.string(),steps:z.array(z.string()),assumptions:z.array(z.string()),details:z.array(z.object({label:z.string(),value:z.string()})).optional()}),assumptions_and_limitations:z.array(z.string())});
const reply=(value:unknown)=>({content:[{type:'text' as const,text:JSON.stringify(value)}],structuredContent:value as Record<string,unknown>});
function createServer(){
 const server=new McpServer({name:'creator-utility-lab',version:'1.6.0'});
 server.registerTool('list_tools',{description:'List supported deterministic Creator Utility Lab workflows and their canonical IDs.',annotations:{readOnlyHint:true},inputSchema:{}},async()=>reply({tools:supported}));
 server.registerTool('get_tool_schema',{description:'Retrieve the strict input schema for one canonical tool ID.',annotations:{readOnlyHint:true},inputSchema:{tool_id:z.string()}},async({tool_id})=>{const schema=schemaFor(tool_id);return schema?reply({tool_id,input_schema:z.toJSONSchema(schema)}):{content:[{type:'text' as const,text:'Unknown tool ID'}],isError:true};});
 server.registerTool('recommend_tools',{description:'Recommend tools from the existing intent mapping; no external AI or provider calls.',annotations:{readOnlyHint:true},inputSchema:{intent_id:z.string()}},async({intent_id})=>reply({intent_id,matches:recommendations.find(x=>x.id===intent_id)?.toolIds||[]}));
 for(const tool of supported){ const schema=schemaFor(tool.id)!; server.registerTool(tool.mcpTool,{title:tool.title,description:`${tool.description} Deterministic server evaluation. Inputs are transferred to this server; no AI, provider data, or browser storage is used.`,inputSchema:schema.shape,outputSchema:outputSchema.shape,annotations:{readOnlyHint:true}},async(input:unknown)=>reply(runTool(tool.id,input))); }
 return server;
}
const handler=createMcpHandler(createServer,{legacy:'stateless',responseMode:'json',maxRequestBodySize:16_384});
async function serve(request:Request){ const rid=requestId(); try {if(!configured())throw new PlatformError('execution_unavailable',503);if(!bearer(request))throw new PlatformError('unauthorized',401);if(bodySize(request))throw new PlatformError('request_too_large',413);const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)throw new PlatformError('invalid_origin',403);await rateLimit(request);return handler.fetch(request);}catch(error){return responseError(error,null,rid);} }
export const POST=serve;
export const GET=serve;
export const DELETE=serve;
