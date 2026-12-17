import { universities } from '../lib/data';
import { searchRow } from '../lib/search';

export function GET() {
  return Response.json(universities.flatMap((u) => u.programs.map((r) => searchRow(u, r))));
}
