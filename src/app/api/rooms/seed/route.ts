import { connectMongoDB } from "@/lib/mongodb";
import { Room } from "@/lib/models/Room";

export const runtime = "nodejs";

const fakeRooms = [
  {
    appId: "seed-101",
    roomNumber: "101",
    roomClass: "Standard",
    beds: 1,
    price: 65,
  },
  {
    appId: "seed-102",
    roomNumber: "102",
    roomClass: "Standard",
    beds: 2,
    price: 95,
  },
  {
    appId: "seed-201",
    roomNumber: "201",
    roomClass: "Suite",
    beds: 3,
    price: 180,
  },
  {
    appId: "seed-202",
    roomNumber: "202",
    roomClass: "Deluxe",
    beds: 2,
    price: 140,
  },
];

export async function POST() {
  try {
    await connectMongoDB();

    await Room.deleteMany({
      roomNumber: { $in: fakeRooms.map((room) => Number(room.roomNumber)) },
    });

    const rooms = await Room.insertMany(
      fakeRooms.map((room) => ({
        ...room,
        roomNumber: Number(room.roomNumber),
      })),
    );

    return Response.json({
      message: "Fake rooms inserted successfully",
      rooms,
    });
  } catch (error) {
    console.error("Failed to seed rooms", error);
    return Response.json(
      { error: "Failed to seed rooms. Check MongoDB connection." },
      { status: 500 },
    );
  }
}
