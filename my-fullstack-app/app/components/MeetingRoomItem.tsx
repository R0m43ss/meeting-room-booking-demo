'use client';

import { Booking } from '@/types/booking';
import { MeetingRoom } from '@/types/meeting-room';
import {
  generateStartSlots,
  hasBookingOverlap,
  STEP_MINUTES,
  timeToMinutes,
} from '@/utils/timeSlots';

interface MeetingRoomProps {
  room: MeetingRoom;
  roomBookings: Booking[];
  selectedDate: string;
  onOpenBookingModal: (room: MeetingRoom, defaultStartTime?: string) => void;
  onEditBooking: (booking: Booking) => void;
  onDeleteBooking: (bookingId: number) => void;
}

const ALL_START_SLOTS = generateStartSlots();

export function MeetingRoomItem(props: MeetingRoomProps) {
  const sortedBookings = [...props.roomBookings].sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
  );

  const hasFreeTime = ALL_START_SLOTS.some((slot) => {
    const startMin = timeToMinutes(slot);
    return !hasBookingOverlap(startMin, startMin + STEP_MINUTES, props.roomBookings);
  });

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Переговорная №{props.room.number}
          </h3>
        </div>

        <button
          type="button"
          disabled={!hasFreeTime}
          onClick={() => props.onOpenBookingModal(props.room)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {hasFreeTime ? 'Забронировать' : 'Нет свободного времени'}
        </button>
      </div>

      <div className="mt-4 border-t border-gray-100 pt-3">
        {sortedBookings.length > 0 ? (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
              Забронированное время ({sortedBookings.length})
            </p>
            <ul className="space-y-2">
              {sortedBookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-100 px-2 py-0.5 font-semibold text-blue-900">
                      {booking.start} – {booking.end}
                    </span>
                    <span className="font-semibold text-gray-800">
                      {booking.userEmail}
                    </span>
                    {booking.description && (
                      <div className="text-gray-600">({booking.description})</div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => props.onEditBooking(booking)}
                        className="rounded px-2 py-1 font-medium text-blue-700 hover:bg-blue-200/60"
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onDeleteBooking(booking.id)}
                        className="rounded px-2 py-1 font-medium text-red-700 hover:bg-red-100"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-xs text-emerald-700">
            На выбранную дату переговорная полностью свободна (09:00–18:00).
          </p>
        )}
      </div>
    </div>
  );
}