export interface Booking {
    id: number;
    roomId: number;
    date: string;
    start: string;
    end: string;
    userEmail: string;
    description?: string;
}

export interface BookingInput {
    date: Date | string;
    start: string;
    end: string;
    userEmail: string;
    description?: string;
}

export interface CreateBookingInput extends BookingInput {
    roomId: number;
}

export interface UpdateBookingInput extends BookingInput {
    id: number;
    roomId: number;
}