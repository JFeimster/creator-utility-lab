import { VERSION, requestId, supported } from '../../../../lib/platform';
export function GET(){ return Response.json({api_version:VERSION,request_id:requestId(),tools:supported}); }
