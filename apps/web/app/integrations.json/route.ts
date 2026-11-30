import registry from '../../../../data/integration-registry.json';
export function GET(){return Response.json(registry,{headers:{'Cache-Control':'public, max-age=300'}});}
