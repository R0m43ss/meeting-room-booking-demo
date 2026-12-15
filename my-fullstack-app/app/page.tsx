import { MeetingRoomsList } from "./components/MeetingRoomsList";

export default function RoomsPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Бронирование переговорных комнат (DEMO)
        </h1>
      </div>
      <MeetingRoomsList />
    </main>
  );
}
