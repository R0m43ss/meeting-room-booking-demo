import { MeetingRoom } from "@/types/meeting-room";
import { MockTable } from "./mock-table";
import { Booking } from "@/types/booking";

class MockDatabase {
  public readonly rooms: MockTable<MeetingRoom>;
  public readonly bookings: MockTable<Booking>;

  constructor() {
    this.rooms = new MockTable<MeetingRoom>([]);
    this.bookings = new MockTable<Booking>([]);

    let startRoomNumber = 101;
    for (let id = 1; id < 15; id++) {
        this.rooms.create({ number: String(startRoomNumber) });
        startRoomNumber++;
    }
  }
}

const globalForMockDb = globalThis as unknown as {
  mockDatabase: MockDatabase | undefined;
};

export const mockDatabase = globalForMockDb.mockDatabase ?? new MockDatabase();
globalForMockDb.mockDatabase = mockDatabase;
