'use client';

import { useCallback, useEffect, useState } from 'react';
import { Booking } from '@/types/booking';
import { bookingRepository } from '@/services/bookingRepository';
import {
  DURATION_OPTIONS,
  generateStartSlots,
  hasBookingOverlap,
  minutesToTime,
  STEP_MINUTES,
  timeToMinutes,
  WORK_END_MINUTES,
} from '@/utils/timeSlots';
import { MeetingRoomItem } from './MeetingRoomItem';
import { MeetingRoom } from '@/types/meeting-room';
import { roomRepository } from '@/services/roomRepository';
import { getLocalDateNow } from '@/utils/helpers';

const ALL_START_SLOTS = generateStartSlots();

export function MeetingRoomsList() {
const [todayDate, setTodayDate] = useState<string>('');
const [selectedDate, setSelectedDate] = useState<string>('');

useEffect(() => {
  const now = getLocalDateNow();
  setTodayDate(now);
  setSelectedDate(now);
}, []);

  const [rooms, setRooms] = useState<MeetingRoom[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchNumber, setSearchNumber] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [userEmail, setUserEmail] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const refreshBookings = useCallback(async (isBackground = false) => {
    if (!isBackground) setIsRefreshing(true);
    try {
      const bookingsData = await bookingRepository.getBookings(selectedDate);
      setBookings(bookingsData);
      setError(null);
    } catch (err) {
      if (!isBackground) {
        setError(err instanceof Error ? err.message : 'Ошибка обновления броней');
      }
    } finally {
      if (!isBackground) setIsRefreshing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    let isMounted = true;
    async function init() {
      setIsLoading(true);
      try {
        const [roomsData, bookingsData] = await Promise.all([
          rooms.length > 0 ? Promise.resolve(rooms) : roomRepository.getRooms(),
          bookingRepository.getBookings(selectedDate),
        ]);
        if (isMounted) {
          if (rooms.length === 0) setRooms(roomsData);
          setBookings(bookingsData);
        }
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    init();
    return () => { isMounted = false; };
  }, [selectedDate]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      refreshBookings(true);
    }, 5 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [refreshBookings]);

const activeRoomBookings = selectedRoom
  ? bookings.filter(
      (b) =>
        b.roomId === selectedRoom.id &&
        b.date === selectedDate &&
        b.id !== editingBooking?.id
    )
  : [];

  const availableStartSlots = ALL_START_SLOTS.filter((slot) => {
    const startMin = timeToMinutes(slot);
    return !hasBookingOverlap(startMin, startMin + STEP_MINUTES, activeRoomBookings);
  });

  const availableDurations = DURATION_OPTIONS.filter((opt) => {
    const startMin = timeToMinutes(startTime);
    const endMin = startMin + opt.value;
    return (
      endMin <= WORK_END_MINUTES &&
      !hasBookingOverlap(startMin, endMin, activeRoomBookings)
    );
  });

  const handleOpenModal = (room: MeetingRoom, preferredStart?: string) => {
    const roomBookingsForDate = bookings.filter(
      (b) => b.roomId === room.id && b.date === selectedDate
    );

    const freeStarts = ALL_START_SLOTS.filter((slot) => {
      const startMin = timeToMinutes(slot);
      return !hasBookingOverlap(startMin, startMin + STEP_MINUTES, roomBookingsForDate);
    });

    const initialStart =
      preferredStart && freeStarts.includes(preferredStart)
        ? preferredStart
        : freeStarts[0] || '09:00';

    setEditingBooking(null);
    setSelectedRoom(room);
    setStartTime(initialStart);
    setDurationMinutes(30);
  };

  const handleEditBooking = (booking: Booking) => {
    const room = rooms.find((r) => r.id === booking.roomId);
    if (!room) return;

    const duration = timeToMinutes(booking.end) - timeToMinutes(booking.start);
    setEditingBooking(booking);
    setSelectedRoom(room);
    setStartTime(booking.start);
    setDurationMinutes(duration);
    setUserEmail(booking.userEmail);
    setDescription(booking.description || '');
  };

  const handleDeleteBooking = async (bookingId: number) => {
    if (!confirm('Удалить это бронирование?')) return;

    try {
      await bookingRepository.deleteBooking(bookingId);
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось удалить бронь');
    }
  };

  const closeModal = () => {
    setSelectedRoom(null);
    setEditingBooking(null);
    setUserEmail('');
    setDescription('');
  };


  const handleStartTimeChange = (newStart: string) => {
    setStartTime(newStart);
    const startMin = timeToMinutes(newStart);
    const endMin = startMin + durationMinutes;

    if (
      endMin > WORK_END_MINUTES ||
      hasBookingOverlap(startMin, endMin, activeRoomBookings)
    ) {
      setDurationMinutes(30);
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !userEmail.trim()) return;

    const endTime = minutesToTime(timeToMinutes(startTime) + durationMinutes);
    setIsSubmitting(true);

    try {
      const dto = {
        id: editingBooking?.id ?? 0,
        roomId: selectedRoom.id,
        date: selectedDate,
        start: startTime,
        end: endTime,
        userEmail: userEmail.trim(),
        description: description.trim() || undefined,
      };

      if (editingBooking) {
        const updated = await bookingRepository.updateBooking(dto);
        setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      } else {
        const created = await bookingRepository.createBooking(dto);
        setBookings((prev) => [...prev, created]);
      }

      closeModal();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Не удалось забронировать переговорную');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRooms = rooms.filter((r) =>
    r.number.toLowerCase().includes(searchNumber.trim().toLowerCase())
  );

  const computedEndTime = minutesToTime(timeToMinutes(startTime) + durationMinutes);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <label className="block text-xs font-medium text-black">Дата</label>
          <input
            type="date"
            min={todayDate}
            value={selectedDate}
            onChange={(e) => {
              const newDate = e.target.value;
              if (newDate && newDate >= todayDate) {
                setSelectedDate(newDate);
              }
            }}
            className="mt-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-black">
            Поиск по номеру
          </label>
          <input
            type="text"
            placeholder="Например: 101"
            value={searchNumber}
            onChange={(e) => setSearchNumber(e.target.value)}
            className="mt-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600"
          />
        </div>

        <div className="ml-auto self-end">
          <button
            type="button"
            disabled={isRefreshing || isLoading}
            onClick={() => refreshBookings(false)}
            className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            {isRefreshing ? 'Обновление...' : 'Обновить'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Загрузка расписания переговорных...
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRooms.length > 0 ? (
            filteredRooms.map((room) => {
              const roomBookings = bookings.filter(
                (b) => b.roomId === room.id && b.date === selectedDate
              );

              return (
                <MeetingRoomItem
                  key={room.id}
                  room={room}
                  roomBookings={roomBookings}
                  selectedDate={selectedDate}
                  onOpenBookingModal={handleOpenModal}
                  onEditBooking={handleEditBooking}
                  onDeleteBooking={handleDeleteBooking}
                />
              );
            })
          ) : (
            <p className="py-10 text-center text-gray-500">
              Переговорные комнаты не найдены.
            </p>
          )}
        </div>
      )}

      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-gray-900">
              {editingBooking ? 'Редактирование' : 'Бронирование'}: Комната №{selectedRoom.number}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Дата: {selectedDate} • Интервал:{' '}
              <strong>
                {startTime} – {computedEndTime}
              </strong>
            </p>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-black">
                    Начало
                  </label>
                  <select
                    value={startTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className="mt-1 w-full rounded-lg border text-gray-500 border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    {availableStartSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-black">
                    Длительность
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border text-gray-500 border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    {availableDurations.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black">
                  Email сотрудника
                </label>
                <input
                  type="email"
                  required
                  placeholder="user@company.ru"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border text-gray-500 border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black">
                  Описание встречи
                </label>
                <input
                  type="text"
                  placeholder="Например: Синхронизация по спринту"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border text-gray-500 border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => closeModal()}
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
              Отмена
              </button>

              <button
                type="submit"
                disabled={isSubmitting || availableStartSlots.length === 0}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
              {isSubmitting ? 'Сохранение...' : 'Забронировать'}
              </button>

            </div>
          </form>

        </div>
      )}
    </div>
  )
}

