import { NextApiRequest, NextApiResponse } from 'next';
import { AdditiveLogEntry } from '../../models/AdditiveLogEntry';
import { v4 as uuidv4 } from 'uuid';

const additiveLogEntries: AdditiveLogEntry[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { tankId, additiveName, amount, notes } = req.body;

    if (!tankId || !additiveName) {
      return res.status(400).json({ error: 'Tank ID and Additive Name are required' });
    }

    const newEntry: AdditiveLogEntry = {
      id: uuidv4(),
      tankId,
      additiveName,
      amount,
      dateTime: new Date(),
      notes,
    };

    additiveLogEntries.push(newEntry);

    res.status(201).json(newEntry);
  } else if (req.method === 'GET') {
    const { tankId } = req.query;

    if (!tankId) {
      return res.status(400).json({ error: 'Tank ID is required' });
    }

    const entriesForTank = additiveLogEntries.filter(entry => entry.tankId === tankId);

    res.status(200).json(entriesForTank.sort((a, b) => b.dateTime.getTime() - a.dateTime.getTime()));
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}