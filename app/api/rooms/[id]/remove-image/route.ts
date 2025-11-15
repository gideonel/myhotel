import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';
import { deleteImage } from '@/lib/cloudinary';

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { imageUrl } = await req.json();
    
  await connectDB();
    const room = await Room.findById(params.id);

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      );
    }

    // Remove from storage
    await deleteImage(imageUrl);

    // Remove from room document
    room.images = room.images.filter((img: string) => img !== imageUrl);
    await room.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Remove image error:', error);
    return NextResponse.json(
      { error: 'Failed to remove image' },
      { status: 500 }
    );
  }
}