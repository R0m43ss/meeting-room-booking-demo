import { mockDatabase } from "@/server/mock-database";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const roomId = searchParams.get('roomId');

        if (roomId) {
            const room = mockDatabase.rooms.getById(Number(roomId));
            if (!room) {
                return NextResponse.json(
                    { error: `Room #${roomId} not found` },
                    { status: 404 }
                );
            }

            return NextResponse.json(room);
        }

        return NextResponse.json(mockDatabase.rooms.getAll());
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';

        console.error(`Failed to fetch meeting rooms: ${message}`);

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}