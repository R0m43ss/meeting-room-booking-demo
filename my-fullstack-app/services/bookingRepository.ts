import { Booking, CreateBookingInput, UpdateBookingInput } from '@/types/booking';
import { MeetingRoom } from '@/types/meeting-room';

export const bookingRepository = {
    async getBookings(date?: string): Promise<Booking[]> {
        const url = date ? `/api/bookings?date=${encodeURIComponent(date)}` : '/api/bookings';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Не удалось загрузить список бронирований');
        return res.json();
    },

    async createBooking(dto: CreateBookingInput): Promise<Booking> {
        const res = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dto),
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.message || 'Ошибка при создании бронирования');
        }

        return res.json();
    },

    async updateBooking(dto: UpdateBookingInput): Promise<Booking> {
        const res = await fetch('/api/bookings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dto),
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.message || 'Ошибка при создании бронирования');
        }

        return res.json();
    },

    async deleteBooking(id: number): Promise<void> {
        const res = await fetch(`/api/bookings?bookingId=${id}`, {
            method: 'DELETE',
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.message || 'Ошибка при удалении бронирования');
        }
    },
};
