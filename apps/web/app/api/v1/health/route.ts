import { VERSION, requestId } from '../../../../lib/platform';
export function GET(){ return Response.json({api_version:VERSION,request_id:requestId(),status:'ok',execution:'configuration-dependent'}); }
