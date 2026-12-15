import { Booking } from '@/types/booking';
import { MeetingRoom } from '@/types/meeting-room';

export const roomRepository = {
  async getRooms(): Promise<MeetingRoom[]> {
    const res = await fetch('/api/rooms', { cache: 'no-store' });
    if (!res.ok) throw new Error('Не удалось загрузить список комнат');
    return res.json();
  }
};
