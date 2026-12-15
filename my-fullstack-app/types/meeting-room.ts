export interface MeetingRoom {
    id: number;    
    number: string; // Номер переговорной комнаты (101, 102, 201 и т.д.)
}

export type CreateMeetingRoomDto = Omit<MeetingRoom, 'id'>;