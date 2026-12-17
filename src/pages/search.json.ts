import { universities } from '../lib/data';
import { searchRow } from '../lib/search';

export function GET() {
  // Group repeated currencies, rates and citations together for transport compression.
  // The finder restores alphabetical order after decoding.
  const schools = [...universities].sort((a, b) => a.cc.localeCompare(b.cc));
  return Response.json(schools.flatMap((u) => u.programs.map((r) => searchRow(u, r))));
}
