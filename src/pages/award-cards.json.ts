import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Award from '../components/Award.astro';
import { scholarships } from '../lib/data';
import { batchSize } from '../lib/award-batch';

// Render with the same escaped template as the initial HTML. Load only on demand.
export async function GET() {
  const container = await AstroContainer.create();
  const cards: Record<string, string> = {};
  for (const award of scholarships.slice(batchSize)) {
    cards[award.id] = await container.renderToString(Award, { props: { award } });
  }
  return Response.json(cards);
}
