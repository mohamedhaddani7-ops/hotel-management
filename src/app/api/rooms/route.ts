import { connectMongoDB } from "@/lib/mongodb";
import { Room } from "@/lib/models/Room";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectMongoDB();
    const rooms = await Room.find().sort({ roomNumber: 1 }).lean();

    return Response.json({
      rooms: rooms.map((room) => ({
        id: room.appId,
        roomNumber: room.roomNumber,
        roomClass: room.roomClass,
        beds: room.beds,
        price: room.price,
      })),
    });
  } catch (error) {
    console.error("Failed to load rooms", error);
    return Response.json(
      { error: "Failed to load rooms" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    await connectMongoDB();
    const room = await Room.create({
      appId: body.id ?? `room-${Date.now()}`,
      roomNumber: Number(body.roomNumber),
      roomClass: body.roomClass,
      beds: Number(body.beds),
      price: Number(body.price),
    });

    return Response.json({ room }, { status: 201 });
  } catch (error) {
    console.error("Failed to create room", error);
    return Response.json(
      { error: "Failed to create room" },
      { status: 400 },
    );
  }
}
