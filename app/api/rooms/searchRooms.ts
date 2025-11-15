import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { checkIn, checkOut, adults, children, roomType, rate, amenities } = req.body;

    const db = await connectDB();
    const roomsCollection = db.collection('rooms');

    // Build query dynamically
    const query: any = {};

    if (roomType) query.type = roomType;
    if (amenities?.length) query.amenities = { $all: amenities }; // MongoDB: all amenities
    // You can add more filters like price, availability, etc.

    let rooms = await roomsCollection.find(query).toArray();

    // Sort by rate if needed
    if (rate === 'low') rooms = rooms.sort((a: any, b: any) => a.price - b.price);
    if (rate === 'high') rooms = rooms.sort((a: any, b: any) => b.price - a.price);

    res.status(200).json(rooms);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
