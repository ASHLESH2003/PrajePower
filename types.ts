export enum Status {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
}

export type View = 'report' | Status | 'all' | 'profile';

export interface GeolocationPosition {
  lat: number;
  lng: number;
}

export interface User {
  firstName: string;
  lastName: string;
  name: string; // A combination of first and last name
  email: string;
  phone?: string;
  photoURL?: string;
}

export interface Issue {
  id: string;
  name: string;
  type: string;
  description: string;
  photo?: string;
  location: GeolocationPosition | null;
  status: Status;
  timestamp: Date;
  resolutionPhoto?: string;
  resolutionNotes?: string;
}