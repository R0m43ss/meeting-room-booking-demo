import { mockDatabase } from "@/server/mock-database";
import { CreateBookingInput, UpdateBookingInput } from "@/types/booking";
import { compareBookingDates } from "@/utils/helpers";
import { findBookingTimeOverlap } from "@/utils/timeSlots";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');
        const bookingId = searchParams.get('bookingId');

        if (date) {
            return NextResponse.json(mockDatabase.bookings.findMany((b) => b.date === date));
        }

        if (bookingId) {
            const booking = mockDatabase.bookings.getById(Number(bookingId));
            if (!booking) {
                return NextResponse.json(
                    { error: `Booking #${bookingId} does not exist` },
                    { status: 404 }
                );
            }

            return NextResponse.json(booking);
        }

        return NextResponse.json(mockDatabase.bookings.getAll());
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        console.error(`Failed to fetch bookings: ${message}`);

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const input: CreateBookingInput = await request.json();

        const bookingDate = input.date instanceof Date ? input.date : new Date(input.date);
        const roomBookings = mockDatabase.bookings.findMany((b) => b.roomId === input.roomId && compareBookingDates(bookingDate, new Date(b.date)));

        const overlap = findBookingTimeOverlap(input.start, input.end, roomBookings);
        if (!!overlap) {
            return NextResponse.json(
                { error: `This room already was already booked for selected time slot (${overlap.start}-${overlap.end}); please change start/end time` },
                { status: 409 }
            );
        }

        const newBooking = mockDatabase.bookings.create({
            roomId: input.roomId,
            date: bookingDate.toISOString().split('T')[0],
            start: input.start,
            end: input.end,
            userEmail: input.userEmail,
            description: input.description || ''
        });

        return NextResponse.json(newBooking, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        console.error(`Failed to create new booking: ${message}`);

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const input: UpdateBookingInput = await request.json();

        const booking = mockDatabase.bookings.getById(Number(input.id));
        if (!booking) {
            return NextResponse.json(
                { error: `Booking #${input.id} does not exist` },
                { status: 404 }
            );
        }

        const bookingDate = input.date instanceof Date ? input.date : new Date(input.date);
        const roomBookings = mockDatabase.bookings.findMany((b) => b.id !== input.id && b.roomId === input.roomId && compareBookingDates(bookingDate, new Date(b.date)));

        const overlap = findBookingTimeOverlap(input.start, input.end, roomBookings);
        if (!!overlap) {
            return NextResponse.json(
                { error: `Selected time slot is unavailable (${overlap.start}-${overlap.end}); please change start/end time` },
                { status: 409 }
            );
        }

        const updatedBooking = mockDatabase.bookings.update(input.id, {
            date: bookingDate.toISOString().split('T')[0],
            start: input.start,
            end: input.end,
            userEmail: input.userEmail,
            description: input.description || ''
        });

        return NextResponse.json(updatedBooking, { status: 200 });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        console.error(`Failed to update booking: ${message}`);

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const bookingId = searchParams.get('bookingId');

        if (bookingId) {
            const booking = mockDatabase.bookings.getById(Number(bookingId));
            if (!booking) {
                return NextResponse.json(
                    { error: `Booking #${bookingId} was already deleted` },
                    { status: 404 }
                );
            }

            mockDatabase.bookings.delete(booking.id);
            return NextResponse.json({ status: 200 });
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        console.error(`Failed to delete booking: ${message}`);

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}