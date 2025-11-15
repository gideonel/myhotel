import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Room from '@/models/Room';
import { getToken } from "next-auth/jwt";
import { deleteImage, uploadImage } from '@/lib/cloudinary';
import { getServerSession } from 'next-auth/next';

const JWT_SECRET = process.env.NEXTAUTH_SECRET!;

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
  await connectDB();
  const room = await Room.findById(params.id).lean();
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    return NextResponse.json({ success: true, room });
  } catch (error) {
    console.error("Error fetching room:", error);
    return NextResponse.json({ error: "Failed to fetch room" }, { status: 500 });
  }
}

// Upload room images (PATCH /api/rooms/[id])
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    let form: FormData;
    try {
      form = await req.formData();
    } catch (e) {
      console.error('Failed to parse form data:', e);
      return NextResponse.json({ error: 'Failed to parse form data' }, { status: 400 });
    }
    
    if (!form) return NextResponse.json({ error: 'No form data' }, { status: 400 });

    const files = form.getAll('image') as File[];
    if (!files || files.length === 0) {
      console.warn('No image files in form data');
      return NextResponse.json({ error: 'No images provided' }, { status: 400 });
    }

    await connectDB();
    const room = await Room.findById(params.id);
    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    // upload multiple images
    room.images = room.images || [];
    const uploaded: string[] = [];
    for (const fileItem of files) {
      try {
        console.log(`Uploading image: ${(fileItem as any).name || 'unknown'}`);
        const url = await uploadImage(fileItem as any, `rooms/${params.id}`);
        room.images.push(url);
        uploaded.push(url);
        console.log(`Successfully uploaded: ${url}`);
      } catch (e) {
        console.error('Failed to upload one image, continuing with others', e);
      }
    }

    if (uploaded.length === 0) {
      console.warn('No images were successfully uploaded');
      return NextResponse.json({ error: 'No images were successfully uploaded' }, { status: 500 });
    }

    await room.save();
    return NextResponse.json({ success: true, uploaded, totalImages: room.images.length });
  } catch (error) {
    console.error('Upload image error:', error);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Authenticate using JWT token
    const token = await getToken({ req: req as any, secret: JWT_SECRET });
    if (!token || !["admin", "staff"].includes(token.role as string)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

  await connectDB();
  const room = await Room.findByIdAndUpdate(params.id, data, { new: true });
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    return NextResponse.json({ success: true, room });
  } catch (error) {
    console.error("Error updating room:", error);
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Authenticate using JWT token
    const token = await getToken({ req: req as any, secret: JWT_SECRET });
    if (!token || !["admin", "staff"].includes(token.role as string)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

  await connectDB();
  // Use require() so Jest's mocked 'mongoose' is returned in tests
  // @ts-ignore
  const mongoosePkg = require('mongoose');
  let Room = mongoosePkg.model && mongoosePkg.model('Room');
  if (!Room) Room = (await import('@/models/Room')).default;
  const room = await Room.findById(params.id);
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    // Delete room images from Cloudinary storage
    if (room.images && room.images.length > 0) {
      await Promise.all(room.images.map((img: string) => deleteImage(img)));
    }

    await Room.findByIdAndDelete(params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting room:", error);
    return NextResponse.json({ error: "Failed to delete room" }, { status: 500 });
  }
}
