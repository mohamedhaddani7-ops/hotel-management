"use client";

import { FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BedDouble,
  CalendarDays,
  ClipboardList,
  FileText,
  Home,
  Hotel,
  Pencil,
  Plus,
  ReceiptText,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

type RoomClass = "Standard" | "Deluxe" | "Suite" | "Family";

type Room = {
  id: string;
  roomNumber: number;
  roomClass: RoomClass;
  beds: number;
  price: number;
};

type Guest = {
  id: string;
  fullName: string;
  origin: string;
  roomNumber: number;
  checkInDate: string;
  departureDate: string;
  serviceCosts: number;
  checkedOut: boolean;
};

type View =
  | "home"
  | "room-list"
  | "available-rooms"
  | "rooms-by-class"
  | "room-availability"
  | "current-guests"
  | "guest-list"
  | "guest-stays"
  | "guest-search"
  | "check-in"
  | "check-out"
  | "departure-dates"
  | "additional-services"
  | "service-costs"
  | "client-invoices"
  | "departure-invoice"
  | "payment-summary"
  | "availability-report"
  | "guest-report"
  | "room-occupancy-report";

type NavLink =
  | { label: string; view: View; href?: never }
  | { label: string; href: string; view?: never };

const roomClasses: RoomClass[] = ["Standard", "Deluxe", "Suite", "Family"];
const today = new Date().toISOString().slice(0, 10);

const initialRooms: Room[] = [
  { id: "r-101", roomNumber: 101, roomClass: "Standard", beds: 1, price: 65 },
  { id: "r-102", roomNumber: 102, roomClass: "Standard", beds: 2, price: 90 },
  { id: "r-201", roomNumber: 201, roomClass: "Deluxe", beds: 2, price: 130.5 },
  { id: "r-301", roomNumber: 301, roomClass: "Suite", beds: 3, price: 220 },
  { id: "r-401", roomNumber: 401, roomClass: "Family", beds: 5, price: 260 },
];

const initialGuests: Guest[] = [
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

const navGroups: { title: string; icon: typeof Home; links: NavLink[] }[] = [
  {
    title: "Main",
    icon: Home,
    links: [
      { label: "Home", view: "home" },
      { label: "Sign Up", href: "/signup" },
    ],
  },
  {
    title: "Rooms",
    icon: BedDouble,
    links: [
      { label: "Room List", view: "room-list" as View },
      { label: "Available Rooms", view: "available-rooms" as View },
      { label: "Rooms by Class", view: "rooms-by-class" as View },
      { label: "Room Availability", view: "room-availability" as View },
    ],
  },
  {
    title: "Guests",
    icon: Users,
    links: [
      { label: "Current Guests", view: "current-guests" as View },
      { label: "Guest List", view: "guest-list" as View },
      { label: "Guest Stays", view: "guest-stays" as View },
      { label: "Guest Search", view: "guest-search" as View },
    ],
  },
  {
    title: "Reservations",
    icon: CalendarDays,
    links: [
      { label: "Check In", view: "check-in" as View },
      { label: "Check Out", view: "check-out" as View },
      { label: "Departure Dates", view: "departure-dates" as View },
    ],
  },
  {
    title: "Services",
    icon: ClipboardList,
    links: [
      { label: "Additional Services", view: "additional-services" as View },
      { label: "Service Costs", view: "service-costs" as View },
    ],
  },
  {
    title: "Invoices",
    icon: ReceiptText,
    links: [
      { label: "Client Invoices", view: "client-invoices" as View },
      { label: "Departure Invoice", view: "departure-invoice" as View },
      { label: "Payment Summary", view: "payment-summary" as View },
    ],
  },
  {
    title: "Reports",
    icon: FileText,
    links: [
      { label: "Availability Report", view: "availability-report" as View },
      { label: "Guest Report", view: "guest-report" as View },
      { label: "Room Occupancy Report", view: "room-occupancy-report" as View },
    ],
  },
];

const initialRoomForm = {
  roomNumber: "",
  roomClass: "Standard" as RoomClass,
  beds: "",
  price: "",
};

const initialGuestForm = {
  fullName: "",
  origin: "",
  roomNumber: "",
  departureDate: today,
  serviceCosts: "0",
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function money(value: number) {
  return `$${value.toFixed(2)}`;
}

function getRoomFilter(list: Room[], filter: RoomClass) {
  return list.filter((room) => room.roomClass === filter);
}

function isReportView(view: View): view is "availability-report" | "guest-report" | "room-occupancy-report" {
  return view === "availability-report" || view === "guest-report" || view === "room-occupancy-report";
}

export function HotelApp() {
  const pathname = usePathname();
  const [view, setView] = useState<View>("home");
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [roomForm, setRoomForm] = useState(initialRoomForm);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomError, setRoomError] = useState("");
  const [guestForm, setGuestForm] = useState(initialGuestForm);
  const [guestError, setGuestError] = useState("");
  const [classFilter, setClassFilter] = useState<RoomClass>("Standard");
  const [searchTerm, setSearchTerm] = useState("");
  const [invoiceGuestId, setInvoiceGuestId] = useState(initialGuests[0]?.id ?? "");
  const [databaseStatus, setDatabaseStatus] = useState<"connected" | "saving" | "offline">("connected");
  const [databaseMessage, setDatabaseMessage] = useState("Connected to MongoDB Atlas");
  const [dataReady, setDataReady] = useState(false);
  const skipNextSave = useRef(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/hotel-data", { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "MongoDB connection failed");
        }

        setRooms(data.rooms);
        setGuests(data.guests);
        setInvoiceGuestId(data.guests[0]?.id ?? "");
        setDatabaseStatus("connected");
        setDatabaseMessage("Connected to MongoDB Atlas");
      })
      .catch(() => {
        setDatabaseStatus("offline");
        setDatabaseMessage("Offline - using local sample data");
      })
      .finally(() => {
        setDataReady(true);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!dataReady) {
      return;
    }

    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      setDatabaseStatus("saving");
      setDatabaseMessage("Saving changes to MongoDB Atlas");

      fetch("/api/hotel-data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rooms, guests }),
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || "Save failed");
          }

          setDatabaseStatus("connected");
          setDatabaseMessage("Saved to MongoDB Atlas");
        })
        .catch((error: Error) => {
          if (error.name === "AbortError") {
            return;
          }

          setDatabaseStatus("offline");
          setDatabaseMessage("Save failed - changes are local for now");
        });
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [dataReady, guests, rooms]);

  const activeGuests = useMemo(
    () => guests.filter((guest) => !guest.checkedOut && guest.departureDate >= today),
    [guests],
  );

  const activeGuestByRoom = useMemo(() => {
    const guestsByRoom = new Map<number, Guest>();

    activeGuests.forEach((guest) => {
      const current = guestsByRoom.get(guest.roomNumber);
      if (!current || guest.departureDate < current.departureDate) {
        guestsByRoom.set(guest.roomNumber, guest);
      }
    });

    return guestsByRoom;
  }, [activeGuests]);

  const occupiedRoomNumbers = useMemo(
    () => new Set(activeGuests.map((guest) => guest.roomNumber)),
    [activeGuests],
  );

  const availableRooms = useMemo(
    () => rooms.filter((room) => !occupiedRoomNumbers.has(room.roomNumber)),
    [occupiedRoomNumbers, rooms],
  );

  const invoiceGuest = useMemo(
    () => guests.find((guest) => guest.id === invoiceGuestId) ?? guests[0],
    [guests, invoiceGuestId],
  );

  function roomAvailabilityText(room: Room) {
    const guest = activeGuestByRoom.get(room.roomNumber);

    if (!guest) {
      return "Available now";
    }

    if (guest.departureDate === today) {
      return "Available after today's checkout";
    }

    return `Available after ${guest.departureDate}`;
  }

  function resetRoomForm() {
    setRoomForm(initialRoomForm);
    setEditingRoomId(null);
    setRoomError("");
  }

  function activePageLabel() {
    return (
      navGroups
        .flatMap((group) => group.links)
        .find((link) => (link.href ? pathname === link.href : link.view === view))?.label ?? "Dashboard"
    );
  }

  function validateRoom() {
    const number = Number(roomForm.roomNumber);
    const beds = Number(roomForm.beds);
    const price = Number(roomForm.price);

    if (!roomForm.roomNumber || !roomForm.roomClass || !roomForm.beds || !roomForm.price) {
      return "All fields are required.";
    }

    if (!Number.isInteger(number) || number <= 0) {
      return "Room number must be a positive integer.";
    }

    if (rooms.some((room) => room.roomNumber === number && room.id !== editingRoomId)) {
      return "Duplicate room numbers are not allowed.";
    }

    if (!Number.isInteger(beds) || beds < 1 || beds > 6) {
      return "Number of beds must be between 1 and 6.";
    }

    if (Number.isNaN(price) || price < 1 || price > 5000) {
      return "Price per night must be between 1 and 5000.";
    }

    if (!/^\d+(\.\d{1,2})?$/.test(roomForm.price)) {
      return "Price can contain cents with up to two decimals.";
    }

    return "";
  }

  function handleRoomSubmit(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    const errorText = validateRoom();
    setRoomError(errorText);
    if (errorText) {
      return;
    }

    const nextRoom: Room = {
      id: editingRoomId ?? createId("room"),
      roomNumber: Number(roomForm.roomNumber),
      roomClass: roomForm.roomClass,
      beds: Number(roomForm.beds),
      price: Number(roomForm.price),
    };

    const nextRooms = (editingRoomId
      ? rooms.map((room) => (room.id === editingRoomId ? nextRoom : room))
      : [...rooms, nextRoom]).sort((a, b) => a.roomNumber - b.roomNumber);

    setRooms(nextRooms);
    resetRoomForm();
  }

  function handleEditRoom(room: Room) {
    setRoomForm({
      roomNumber: String(room.roomNumber),
      roomClass: room.roomClass,
      beds: String(room.beds),
      price: String(room.price),
    });
    setEditingRoomId(room.id);
    setView("room-list");
    setRoomError("");
  }

  function handleDeleteRoom(roomId: string) {
    const room = rooms.find((item) => item.id === roomId);
    if (room && occupiedRoomNumbers.has(room.roomNumber)) {
      setRoomError("Cannot delete a room while it is occupied.");
      return;
    }

    setRooms(rooms.filter((item) => item.id !== roomId));
    setRoomError("");
  }

  function handleCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const roomNumber = Number(guestForm.roomNumber);
    const serviceCosts = Number(guestForm.serviceCosts);

    if (!guestForm.fullName || !guestForm.origin || !guestForm.roomNumber || !guestForm.departureDate) {
      setGuestError("All fields are required.");
      return;
    }

    if (guestForm.departureDate < today) {
      setGuestError("Departure date cannot be in the past.");
      return;
    }

    if (occupiedRoomNumbers.has(roomNumber)) {
      setGuestError("This room is already occupied.");
      return;
    }

    if (Number.isNaN(serviceCosts) || serviceCosts < 0 || serviceCosts > 10000) {
      setGuestError("Service costs must be between 0 and 10000.");
      return;
    }

    const newGuest: Guest = {
      id: createId("guest"),
      fullName: guestForm.fullName,
      origin: guestForm.origin,
      roomNumber,
      checkInDate: today,
      departureDate: guestForm.departureDate,
      serviceCosts,
      checkedOut: false,
    };

    setGuests([newGuest, ...guests]);
    setGuestForm(initialGuestForm);
    setGuestError("");
    setInvoiceGuestId(newGuest.id);
    setView("current-guests");
  }

  function handleCheckOut(guestId: string) {
    setGuests(
      guests.map((guest) =>
        guest.id === guestId ? { ...guest, checkedOut: true, departureDate: today } : guest,
      ),
    );
    setInvoiceGuestId(guestId);
    setView("departure-invoice");
  }

  function calculateInvoice(guest: Guest) {
    const room = rooms.find((roomItem) => roomItem.roomNumber === guest.roomNumber);
    const nights = Math.max(
      1,
      Math.ceil(
        (new Date(guest.departureDate).getTime() - new Date(guest.checkInDate).getTime()) /
          86400000,
      ),
    );
    return room ? room.price * nights + guest.serviceCosts : guest.serviceCosts;
  }

  function renderRoomTable(data: Room[]) {
    return (
      <div className="overflow-x-auto border border-slate-200 rounded-3xl bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Room</th>
              <th className="px-4 py-3 text-left font-semibold">Class</th>
              <th className="px-4 py-3 text-left font-semibold">Beds</th>
              <th className="px-4 py-3 text-left font-semibold">Price</th>
              <th className="px-4 py-3 text-left font-semibold">Availability</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((room) => (
              <tr key={room.id}>
                <td className="px-4 py-3">{room.roomNumber}</td>
                <td className="px-4 py-3">{room.roomClass}</td>
                <td className="px-4 py-3">{room.beds}</td>
                <td className="px-4 py-3">{money(room.price)}</td>
                <td className="px-4 py-3">
                  <Badge variant={occupiedRoomNumbers.has(room.roomNumber) ? "warning" : "success"}>
                    {roomAvailabilityText(room)}
                  </Badge>
                </td>
                <td className="px-4 py-3 space-x-2">
                  <Button size="sm" variant="outline" onClick={() => handleEditRoom(room)}>
                    <Pencil size={14} /> Edit
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteRoom(room.id)}>
                    <Trash2 size={14} /> Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderGuestTable(data: Guest[]) {
    return (
      <div className="overflow-x-auto border border-slate-200 rounded-3xl bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Name</th>
              <th className="px-4 py-3 text-left font-semibold">Origin</th>
              <th className="px-4 py-3 text-left font-semibold">Room</th>
              <th className="px-4 py-3 text-left font-semibold">Check in</th>
              <th className="px-4 py-3 text-left font-semibold">Departure</th>
              <th className="px-4 py-3 text-left font-semibold">Service</th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((guest) => (
              <tr key={guest.id}>
                <td className="px-4 py-3">{guest.fullName}</td>
                <td className="px-4 py-3">{guest.origin}</td>
                <td className="px-4 py-3">{guest.roomNumber}</td>
                <td className="px-4 py-3">{guest.checkInDate}</td>
                <td className="px-4 py-3">{guest.departureDate}</td>
                <td className="px-4 py-3">{money(guest.serviceCosts)}</td>
                <td className="px-4 py-3">
                  <Badge variant={!guest.checkedOut && guest.departureDate >= today ? "warning" : "success"}>
                    {!guest.checkedOut && guest.departureDate >= today ? "Current" : "Checked out"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderPlaceholder(title: string) {
    return (
      <Card className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Coming soon</h2>
        </div>
        <p className="text-sm text-slate-600">
          This page is included in the navigation but the content is reserved for the next implementation stage.
        </p>
      </Card>
    );
  }

  function renderView() {
    if (view === "home") {
      return (
        <div className="space-y-8">
          <Card className="grid gap-6 md:grid-cols-[1.3fr_0.9fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Hotel 20</p>
              <h1 className="mt-4 text-4xl font-semibold text-slate-950">Front desk dashboard</h1>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Manage room inventory, client check-in, availability reporting, and invoices with a polished shadcn-inspired interface.
              </p>
            </div>
            <div className="flex items-center justify-end">
              <div className="rounded-3xl bg-slate-50 p-5 text-slate-700 shadow-sm">
                <Hotel size={44} />
              </div>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-4">
            <Card className="p-6">
              <p className="text-sm text-slate-500">Total rooms</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{rooms.length}</p>
            </Card>
            <Card className="p-6">
              <p className="text-sm text-slate-500">Available rooms</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{availableRooms.length}</p>
            </Card>
            <Card className="p-6">
              <p className="text-sm text-slate-500">Current guests</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{activeGuests.length}</p>
            </Card>
            <Card className="p-6">
              <p className="text-sm text-slate-500">Upcoming departures</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{guests.filter((guest) => !guest.checkedOut && guest.departureDate >= today).length}</p>
            </Card>
          </div>
        </div>
      );
    }

    if (view === "room-list") {
      return (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Rooms</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-950">Room list & inventory</h2>
            </div>
            <Button onClick={() => setView("available-rooms")}>View available rooms</Button>
          </div>

          <Card className="space-y-5">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="room-number">Room number</Label>
                <Input
                  id="room-number"
                  type="number"
                  value={roomForm.roomNumber}
                  onChange={(event) => setRoomForm({ ...roomForm, roomNumber: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-class">Class</Label>
                <Select
                  id="room-class"
                  value={roomForm.roomClass}
                  onChange={(event) => setRoomForm({ ...roomForm, roomClass: event.target.value as RoomClass })}
                >
                  {roomClasses.map((roomClass) => (
                    <option key={roomClass} value={roomClass}>
                      {roomClass}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="beds">Beds</Label>
                <Input
                  id="beds"
                  type="number"
                  min={1}
                  max={6}
                  value={roomForm.beds}
                  onChange={(event) => setRoomForm({ ...roomForm, beds: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price per night</Label>
                <Input
                  id="price"
                  type="number"
                  min={1}
                  max={5000}
                  step="0.01"
                  value={roomForm.price}
                  onChange={(event) => setRoomForm({ ...roomForm, price: event.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" onClick={resetRoomForm}>Reset</Button>
              <Button type="button" onClick={resetRoomForm} variant="secondary">
                Add new room
              </Button>
              <Button type="button" onClick={handleRoomSubmit} variant="default">
                <Plus size={16} /> {editingRoomId ? "Save room" : "Create room"}
              </Button>
            </div>
            {roomError ? <p className="text-sm text-rose-600">{roomError}</p> : null}
          </Card>

          {renderRoomTable(rooms)}
        </div>
      );
    }

    if (view === "available-rooms") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Available Rooms" description="Only rooms with no active guest are shown here." />
          {availableRooms.length ? renderRoomTable(availableRooms) : <Placeholder message="No available rooms found." />}
        </div>
      );
    }

    if (view === "rooms-by-class") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Rooms by Class" description="Filter rooms by the selected room class." />
          <div className="grid gap-4 md:grid-cols-[220px_1fr]">
            <Card className="space-y-3">
              <Label htmlFor="class-filter">Room class</Label>
              <Select
                id="class-filter"
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value as RoomClass)}
              >
                {roomClasses.map((roomClass) => (
                  <option key={roomClass} value={roomClass}>
                    {roomClass}
                  </option>
                ))}
              </Select>
            </Card>
            {renderRoomTable(getRoomFilter(rooms, classFilter))}
          </div>
        </div>
      );
    }

    if (view === "room-availability") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Room Availability" description="Review when each room becomes available." />
          {renderRoomTable(rooms)}
        </div>
      );
    }

    if (view === "current-guests") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Current Guests" description="Guests currently checked in." />
          {renderGuestTable(activeGuests)}
        </div>
      );
    }

    if (view === "guest-list" || view === "guest-stays" || view === "guest-report") {
      return (
        <div className="space-y-6">
          <SectionHeader
            title={view === "guest-report" ? "Guest Report" : view === "guest-stays" ? "Guest Stays" : "Guest List"}
            description="Browse client records and stay details."
          />
          {renderGuestTable(guests)}
        </div>
      );
    }

    if (view === "guest-search") {
      const matched = guests.filter(
        (guest) =>
          guest.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          guest.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
          String(guest.roomNumber).includes(searchTerm),
      );

      return (
        <div className="space-y-6">
          <SectionHeader title="Guest Search" description="Search by client name, origin, or room number." />
          <Card className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-[280px]">
                <Label htmlFor="search">Search term</Label>
                <Input
                  id="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search current or former guests"
                />
              </div>
              <Button onClick={() => setSearchTerm("")}>Clear search</Button>
            </div>
          </Card>
          {renderGuestTable(matched)}
        </div>
      );
    }

    if (view === "check-in") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Check In" description="Register a new client into an available room." />
          <Card className="space-y-6">
            <form className="grid gap-4 lg:grid-cols-2" onSubmit={handleCheckIn}>
              <div className="space-y-2">
                <Label htmlFor="guest-name">Full name</Label>
                <Input
                  id="guest-name"
                  value={guestForm.fullName}
                  onChange={(event) => setGuestForm({ ...guestForm, fullName: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="origin">Place of origin</Label>
                <Input
                  id="origin"
                  value={guestForm.origin}
                  onChange={(event) => setGuestForm({ ...guestForm, origin: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkin-room">Room number</Label>
                <Select
                  id="checkin-room"
                  value={guestForm.roomNumber}
                  onChange={(event) => setGuestForm({ ...guestForm, roomNumber: event.target.value })}
                >
                  <option value="">Choose a room</option>
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.roomNumber}>
                      {room.roomNumber} — {room.roomClass}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="departure-date">Departure date</Label>
                <Input
                  id="departure-date"
                  type="date"
                  min={today}
                  value={guestForm.departureDate}
                  onChange={(event) => setGuestForm({ ...guestForm, departureDate: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service-costs">Additional service costs</Label>
                <Input
                  id="service-costs"
                  type="number"
                  min={0}
                  max={10000}
                  step="0.01"
                  value={guestForm.serviceCosts}
                  onChange={(event) => setGuestForm({ ...guestForm, serviceCosts: event.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  Check in client
                </Button>
              </div>
            </form>
            {guestError ? <p className="text-sm text-rose-600">{guestError}</p> : null}
          </Card>
        </div>
      );
    }

    if (view === "check-out") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Check Out" description="Complete stays and generate departure invoices." />
          {activeGuests.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {activeGuests.map((guest) => (
              <Card key={guest.id} className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">{guest.fullName}</p>
                  <p className="text-base font-semibold text-slate-950">Room {guest.roomNumber}</p>
                </div>
                <div className="grid gap-2 text-sm text-slate-600">
                  <p>Departure date: {guest.departureDate}</p>
                  <p>Service costs: {money(guest.serviceCosts)}</p>
                </div>
                <Button variant="destructive" onClick={() => handleCheckOut(guest.id)}>
                  Check out
                </Button>
              </Card>
              ))}
            </div>
          ) : (
            <Placeholder message="No current guests are ready for checkout." />
          )}
        </div>
      );
    }

    if (view === "departure-dates") {
      return (
        <div className="space-y-6">
          <SectionHeader title="Departure Dates" description="Sort clients by their scheduled departure." />
          {renderGuestTable([...guests].sort((a, b) => a.departureDate.localeCompare(b.departureDate)))}
        </div>
      );
    }

    if (view === "additional-services" || view === "service-costs") {
      return (
        <div className="space-y-6">
          <SectionHeader
            title={view === "additional-services" ? "Additional Services" : "Service Costs"}
            description="Review all service charge details for clients."
          />
          {renderGuestTable(guests.filter((guest) => guest.serviceCosts > 0))}
        </div>
      );
    }

    if (view === "client-invoices" || view === "departure-invoice" || view === "payment-summary") {
      return (
        <div className="space-y-6">
          <SectionHeader
            title={
              view === "payment-summary"
                ? "Payment Summary"
                : view === "departure-invoice"
                ? "Departure Invoice"
                : "Client Invoices"
            }
            description="Invoice detail for the selected client."
          />
          <Card className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="invoice-client">Select client</Label>
                <Select
                  id="invoice-client"
                  value={invoiceGuest?.id ?? ""}
                  onChange={(event) => setInvoiceGuestId(event.target.value)}
                >
                  {guests.map((guest) => (
                    <option key={guest.id} value={guest.id}>
                      {guest.fullName} — room {guest.roomNumber}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Invoice total</Label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xl font-semibold text-slate-950">
                  {invoiceGuest ? money(calculateInvoice(invoiceGuest)) : "N/A"}
                </div>
              </div>
            </div>
            {invoiceGuest ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Guest</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{invoiceGuest.fullName}</p>
                  <p className="text-sm text-slate-600">Room {invoiceGuest.roomNumber}</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Stay dates</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{invoiceGuest.checkInDate}</p>
                  <p className="text-sm text-slate-600">Departure {invoiceGuest.departureDate}</p>
                </div>
              </div>
            ) : null}
          </Card>
        </div>
      );
    }

    if (isReportView(view)) {
      const currentView = view as "availability-report" | "guest-report" | "room-occupancy-report";
      let reportTitle = "Room Occupancy Report";

      if (currentView === "availability-report") {
        reportTitle = "Availability Report";
      } else if (currentView === "guest-report") {
        reportTitle = "Guest Report";
      }

      return (
        <div className="space-y-6">
          <SectionHeader title={reportTitle} description="Summary data for the requested report." />
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-500">Total rooms</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{rooms.length}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Occupied rooms</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{activeGuests.length}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Occupancy rate</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">
                {rooms.length ? Math.round((activeGuests.length / rooms.length) * 100) : 0}%
              </p>
            </Card>
          </div>
          {renderRoomTable(rooms)}
        </div>
      );
    }

    return renderPlaceholder("Coming soon");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="grid min-h-screen gap-6 px-4 py-4 lg:grid-cols-[280px_1fr] lg:px-8">
        <aside className="self-start rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-4">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-slate-100 text-slate-900">
              <Hotel size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">Hotel 20</p>
              <p className="text-lg font-semibold text-slate-950">Management</p>
            </div>
          </div>

          <div className="space-y-6">
            {navGroups.map((group) => (
              <div key={group.title}>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                  <group.icon size={16} />
                  {group.title}
                </div>
                <div className="space-y-2">
                  {group.links.map((link) => {
                    if (link.href) {
                      return (
                        <Button
                          key={link.href}
                          asChild
                          variant={pathname === link.href ? "default" : "outline"}
                          size="icon"
                          className="w-full justify-start px-4 text-sm font-medium"
                        >
                          <Link href={link.href}>
                            <span className="ml-1">{link.label}</span>
                          </Link>
                        </Button>
                      );
                    }

                    const nextView = link.view;

                    if (!nextView) {
                      return null;
                    }

                    return (
                      <Button
                        key={nextView}
                        variant={pathname === "/" && view === nextView ? "default" : "outline"}
                        size="icon"
                        className="w-full justify-start px-4 text-sm font-medium"
                        onClick={() => setView(nextView)}
                      >
                        <span className="ml-1">{link.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Status</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">{activePageLabel()}</h1>
            </div>
            <Badge variant={databaseStatus === "offline" ? "danger" : databaseStatus === "saving" ? "warning" : "success"}>
              {databaseMessage}
            </Badge>
          </div>

          {renderView()}
        </main>
      </div>
    </div>
  );
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Page</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">{title}</h2>
        </div>
      </div>
      <p className="max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function Placeholder({ message }: { message: string }) {
  return (
    <Card className="rounded-[32px] border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
      <p>{message}</p>
    </Card>
  );
}
