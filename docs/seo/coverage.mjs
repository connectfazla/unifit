// Run from the project root with Node 24+. Share all gates with the actual build.
import { worksheet, sample } from '../../src/lib/lists.ts';
if (sample) throw Error('Coverage requires production inputs');
console.log('cc,family,value,distinct_results,matching_records,compare_with,overlap_pct,decision');
for (const values of worksheet) {
  console.log(
    values
      .map(String)
      .map((s) => (/[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s))
      .join(','),
  );
}
