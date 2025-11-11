export type UserRole = 'admin' | 'student' | 'faculty' | null;

export type AvailabilityStatus = 'available' | 'busy' | 'leave';

export interface FacultyAvailability {
  [day: string]: {
    [time: string]: AvailabilityStatus;
  };
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  fullName?: string;
  department?: string;
  details?: StudentDetails | FacultyDetails;
  availability?: FacultyAvailability; // New: for faculty
}

export interface StudentDetails {
  department: string;
  section: string;
}

export interface FacultyDetails {
  department: string;
  name: string;
}

export interface Subject {
  name: string;
  faculty: string;
}

export interface ClassMaterial {
    id: string;
    fileName: string;
    url: string; // Mock URL
    uploadedAt: string;
}

export interface AttendanceRecord {
    present: number;
    absent: number;
}

export interface TimeSlot {
  time: string;
  subject: string;
  faculty?: string;
  room: string;
  isSmartRoom?: boolean; // New: Smart classroom indicator
  materials?: ClassMaterial[]; // New: teaching materials
  attendance?: AttendanceRecord; // New: attendance data
}

export type DaySchedule = (TimeSlot | { type: 'BREAK'; duration: number })[];

export interface Timetable {
  [day: string]: DaySchedule;
}

export interface GeneratedTimetable {
  department: string;
  section: string;
  schedule: Timetable;
}

export interface TimetableEntry {
  html: string;
  data: GeneratedTimetable;
  approved: boolean;
  facultyApprovalUsernames?: string[];
}

export interface TimetablesMap {
  [key: string]: TimetableEntry;
}

export interface ChangeRequest {
  id: number;
  faculty: string;
  classDetails: {
    day: string;
    time: string;
    subject: string;
    room: string;
    department: string;
    section: string;
  };
  reason: string;
  suggestion: string;
  status: 'pending' | 'approved' | 'denied';
  date: string;
}

export interface LeaveRequest {
    id: number;
    faculty: string;
    reason: string;
    startDate: string;
    endDate: string;
    status: 'pending' | 'approved' | 'denied';
}

export interface Announcement {
    id: number;
    author: string;
    role: UserRole;
    content: string;
    timestamp: string;
}

export interface FixedClass {
    subject: string;
    faculty: string;
    day: string;
    time: string;
    room: string;
    department: string;
    section: string;
}

export interface FacultyUnavailability {
    faculty: string;
    day: string;
    time: string;
}