import { NextApiRequest, NextApiResponse } from 'next';
import { ZodSchema, ZodError } from 'zod';
import { getMaintenanceEvents } from '../../../lib/db';

const querySchema: ZodSchema = z.object({
  tankId: z.string().optional(), // Add your validation schema for tankId here
  startDate: z.string().optional(), // Add your validation schema for startDate here
  endDate: z.string().optional(), // Add your validation schema for endDate here
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const parsedQuery = querySchema.parse(req.query);
    const events = await getMaintenanceEvents({
      tankId: parsedQuery.tankId || undefined,
      startDate: parsedQuery.startDate ? new Date(parsedQuery.startDate) : undefined,
      endDate: parsedQuery.endDate ? new Date(parsedQuery.endDate) : undefined,
    }); // Fetch maintenance events based on tankId and date range if provided
    return res.status(200).json(events);
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({ error: 'Invalid request query' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}