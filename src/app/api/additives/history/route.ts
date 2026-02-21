import { NextApiRequest, NextApiResponse } from 'next';
import { getRepository } from 'typeorm';
import { AdditiveLogEntry } from '../../../models/AdditiveLogEntry';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const tankId = req.query.tankId as string;

    if (!tankId) {
      return res.status(400).json({ error: 'Tank ID is required' });
    }

    try {
      const additiveLogRepository = getRepository(AdditiveLogEntry);
      const additiveLogs = await additiveLogRepository
        .createQueryBuilder('additiveLog')
        .where('additiveLog.tank.id = :tankId', { tankId })
        .orderBy('additiveLog.dateTime', 'DESC')
        .getMany();

      res.status(200).json(additiveLogs);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}