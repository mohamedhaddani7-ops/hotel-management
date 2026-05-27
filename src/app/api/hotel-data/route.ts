import { connectMongoDB } from "@/lib/mongodb";
import { Guest } from "@/lib/models/Guest";
import { Room } from "@/lib/models/Room";

export const runtime = "nodejs";

const seedRooms = [
  { id: "r-101", roomNumber: 101, roomClass: "Standard", beds: 1, price: 65 },
  { id: "r-102", roomNumber: 102, roomClass: "Standard", beds: 2, price: 90 },
  { id: "r-201", roomNumber: 201, roomClass: "Deluxe", beds: 2, price: 130.5 },
  { id: "r-301", roomNumber: 301, roomClass: "Suite", beds: 3, price: 220 },
  { id: "r-401", roomNumber: 401, roomClass: "Family", beds: 5, price: 260 },
];

const seedGuests = [
  {
    id: "g-1",
    fullName: "Amina Haddad",
    origin: "Casablanca",
    roomNumber: 102,
    checkInDate: "2026-05-22",
    departureDate: "2026-05-29",
    serviceCosts: 35,
    checkedOut: false,
  },
  {
    id: "g-2",
    fullName: "Yanis Martin",
    origin: "Paris",
    roomNumber: 201,
    checkInDate: "2026-05-21",
    departureDate: "2026-05-25",
    serviceCosts: 58.75,
    checkedOut: false,
  },
  {
    id: "g-3",
    fullName: "Sara Kim",
    origin: "Seoul",
    roomNumber: 301,
    checkInDate: "2026-05-18",
    departureDate: "2026-05-24",
    serviceCosts: 80,
    checkedOut: true,
  },
];

function roomForClient(room: {
  appId?: string;
  roomNumber: number;
  roomClass: string;
  beds: number;
  price: number;
}) {
  return {
    id: room.appId,
    roomNumber: room.roomNumber,
    roomClass: room.roomClass,
    beds: room.beds,
    price: room.price,
  };
}

function guestForClient(guest: {
  appId?: string;
  fullName: string;
  origin: string;
  roomNumber: number;
  checkInDate: string;
  departureDate: string;
  serviceCosts: number;
  checkedOut: boolean;
}) {
  return {
    id: guest.appId,
    fullName: guest.fullName,
    origin: guest.origin,
    roomNumber: guest.roomNumber,
    checkInDate: guest.checkInDate,
    departureDate: guest.departureDate,
    serviceCosts: guest.serviceCosts,
    checkedOut: guest.checkedOut,
  };
}

export async function GET() {
  try {
    await connectMongoDB();

    if ((await Room.countDocuments()) === 0) {
      await Room.insertMany(seedRooms.map(({ id, ...room }) => ({ ...room, appId: id })));
    }

    if ((await Guest.countDocuments()) === 0) {
      await Guest.insertMany(seedGuests.map(({ id, ...guest }) => ({ ...guest, appId: id })));
    }

    const [rooms, guests] = await Promise.all([
      Room.find().sort({ roomNumber: 1 }).lean(),
      Guest.find().sort({ createdAt: -1 }).lean(),
    ]);

    return Response.json({
      connected: true,
      rooms: rooms.map(roomForClient),
      guests: guests.map(guestForClient),
    });
  } catch (error) {
    console.error("Failed to load hotel data", error);
    return Response.json(
      { connected: false, error: "Failed to connect to MongoDB" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    await connectMongoDB();
    await Promise.all([Room.deleteMany({}), Guest.deleteMany({})]);

    if (body.rooms?.length) {
      await Room.insertMany(
        body.rooms.map(({ id, ...room }: { id: string }) => ({
          ...room,
          appId: id,
        })),
      );
    }

    if (body.guests?.length) {
      await Guest.insertMany(
        body.guests.map(({ id, ...guest }: { id: string }) => ({
          ...guest,
          appId: id,
        })),
      );
    }

    return Response.json({ connected: true });
  } catch (error) {
    console.error("Failed to save hotel data", error);
    return Response.json(
      { connected: false, error: "Failed to save data to MongoDB" },
      { status: 500 },
    );
  }
}
