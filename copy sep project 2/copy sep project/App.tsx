import React, { useState, useEffect, useMemo, FC, useCallback } from 'react';
import { User, UserRole, TimetablesMap, ChangeRequest, Subject, GeneratedTimetable, DaySchedule, TimeSlot, FacultyDetails, StudentDetails, Announcement, LeaveRequest, ClassMaterial, AttendanceRecord } from './types';
import { generateTimetablesWithGemini } from './services/geminiService';
import {
  CalendarIcon, GraduationCapIcon, UserShieldIcon, UserGraduateIcon, ChalkboardTeacherIcon, SignInIcon, ArrowRightIcon,
  CalendarWeekIcon, SignOutIcon, PlusCircleIcon, MagicIcon, UserTieIcon, EditIcon, PaperPlaneIcon, HistoryIcon,
  TasksIcon, CheckIcon, TimesIcon, CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon, SyncAltIcon, SpinnerIcon,
  HomeIcon, UsersIcon, UploadIcon, ScheduleIcon, BullhornIcon, ListIcon, DownloadIcon, BookOpenIcon, ChartBarIcon, CogIcon, FileExcelIcon, WifiIcon,
  BookIcon, FutbolIcon, FlaskIcon
} from './components/icons';
import LoginScreen from './components/auth/LoginScreen';
import AdminDashboard from './components/dashboards/AdminDashboard';
import StudentDashboard from './components/dashboards/StudentDashboard';
import FacultyDashboard from './components/dashboards/FacultyDashboard';
import { generatePdf } from './utils/pdfGenerator';
import { generateExcel } from './utils/excelGenerator';

// --- DEMO DATA ---
const DEMO_USERS_DB: User[] = [
    { id: 'admin1', username: 'admin', role: 'admin', fullName: 'Admin User' },
    
    // CSE Students
    { id: 'cse1', username: 'cse1', role: 'student', fullName: 'Alice Johnson', department: 'Computer Science & Engineering (CSE)' },
    { id: 'cse2', username: 'cse2', role: 'student', fullName: 'David Smith', department: 'Computer Science & Engineering (CSE)' },
    { id: 'cse3', username: 'cse3', role: 'student', fullName: 'Emma Wilson', department: 'Computer Science & Engineering (CSE)' },
    
    // ME Students  
    { id: 'me1', username: 'me1', role: 'student', fullName: 'Bob Williams', department: 'Mechanical Engineering (ME)' },
    { id: 'me2', username: 'me2', role: 'student', fullName: 'Sarah Davis', department: 'Mechanical Engineering (ME)' },
    { id: 'me3', username: 'me3', role: 'student', fullName: 'Michael Brown', department: 'Mechanical Engineering (ME)' },
    
    // ECE Students
    { id: 'ece1', username: 'ece1', role: 'student', fullName: 'Charlie Brown', department: 'Electronics and Communication Engineering (ECE)' },
    { id: 'ece2', username: 'ece2', role: 'student', fullName: 'Lisa Garcia', department: 'Electronics and Communication Engineering (ECE)' },
    { id: 'ece3', username: 'ece3', role: 'student', fullName: 'James Miller', department: 'Electronics and Communication Engineering (ECE)' },
    
    // EE Students
    { id: 'ee1', username: 'ee1', role: 'student', fullName: 'Diana Prince', department: 'Electrical Engineering (EE)' },
    { id: 'ee2', username: 'ee2', role: 'student', fullName: 'Robert Taylor', department: 'Electrical Engineering (EE)' },
    { id: 'ee3', username: 'ee3', role: 'student', fullName: 'Jennifer Lee', department: 'Electrical Engineering (EE)' },
    { id: 'anuradha', username: 'anuradha', role: 'faculty', fullName: 'Anuradha', department: 'Computer Science & Engineering (CSE)' },
    { id: 'satya', username: 'satya', role: 'faculty', fullName: 'Satya Sir', department: 'Computer Science & Engineering (CSE)' },
    { id: 'navya', username: 'navya', role: 'faculty', fullName: 'Navya', department: 'Computer Science & Engineering (CSE)' },
    { id: 'acharyulu', username: 'acharyulu', role: 'faculty', fullName: 'Acharyulu Sir', department: 'Computer Science & Engineering (CSE)' },
    { id: 'prakash', username: 'prakash', role: 'faculty', fullName: 'Prakash', department: 'Mechanical Engineering (ME)' },
    { id: 'suman', username: 'suman', role: 'faculty', fullName: 'Suman', department: 'Mechanical Engineering (ME)' },
    { id: 'kiran', username: 'kiran', role: 'faculty', fullName: 'Kiran Kumar', department: 'Electronics and Communication Engineering (ECE)' },
    { id: 'lakshmi', username: 'lakshmi', role: 'faculty', fullName: 'Lakshmi Devi', department: 'Electrical Engineering (EE)' },
    { id: 'revathi', username: 'revathi', role: 'faculty', fullName: 'Revathi', department: 'Electronics and Communication Engineering (ECE)' },
    { id: 'murali', username: 'murali', role: 'faculty', fullName: 'Murali', department: 'Electrical Engineering (EE)' },
    { id: 'drgupta', username: 'drgupta', role: 'faculty', fullName: 'Dr. Gupta', department: 'Computer Science & Engineering (CSE)' },
    { id: 'msrao', username: 'msrao', role: 'faculty', fullName: 'Ms. Rao', department: 'Mechanical Engineering (ME)' },
];

const DEMO_PASSWORDS = {
    admin: 'admin',
    
    // CSE Students
    cse1: 'cse123',
    cse2: 'cse123', 
    cse3: 'cse123',
    
    // ME Students
    me1: 'me123',
    me2: 'me123',
    me3: 'me123',
    
    // ECE Students  
    ece1: 'ece123',
    ece2: 'ece123',
    ece3: 'ece123',
    
    // EE Students
    ee1: 'ee123',
    ee2: 'ee123', 
    ee3: 'ee123',
    anuradha: 'pass123',
    satya: 'pass123',
    navya: 'pass123',
    acharyulu: 'pass123',
    prakash: 'pass123',
    suman: 'pass123',
    kiran: 'pass123',
    lakshmi: 'pass123',
    revathi: 'pass123',
    murali: 'pass123',
    drgupta: 'pass123',
    msrao: 'pass123',
};

const DEMO_ANNOUNCEMENTS: Announcement[] = [
    { id: 1, author: 'Admin User', role: 'admin', content: 'Welcome to the new semester! Please verify your timetables.', timestamp: '2024-08-15 09:00 AM' },
    { id: 2, author: 'Anuradha', role: 'faculty', content: 'The first JAVA assignment has been posted in the materials section.', timestamp: '2024-08-16 02:30 PM' },
    { id: 3, author: 'Admin User', role: 'admin', content: 'Room R102 will be closed for maintenance on Tuesday afternoon. MLP class has been shifted to R105.', timestamp: '2024-08-19 11:00 AM' },
];

// --- CONFIG ---
const COLLEGE_CONFIG = {
  'Computer Science & Engineering (CSE)': ['A'],
  'Electronics and Communication Engineering (ECE)': ['A'],
  'Electrical Engineering (EE)': ['A'],
  'Mechanical Engineering (ME)': ['A']
};

// --- UTILS ---

const createTimetableHtml = (timetableData: GeneratedTimetable, role: UserRole, highlightOptions?: { facultyName?: string, day?: string }): string => {
    const { facultyName, day: highlightDay } = highlightOptions || {};
    const subjectColors = [
        'bg-sky-50 text-sky-800 border-sky-400',
        'bg-amber-50 text-amber-800 border-amber-400',
        'bg-emerald-50 text-emerald-800 border-emerald-400',
        'bg-rose-50 text-rose-800 border-rose-400',
        'bg-violet-50 text-violet-800 border-violet-400',
        'bg-cyan-50 text-cyan-800 border-cyan-400',
        'bg-orange-50 text-orange-800 border-orange-400',
    ];
    const specialActivityStyles = {
        'LAB': 'bg-slate-50 text-slate-800 border-slate-400',
        'LIBRARY': 'bg-green-50 text-green-800 border-green-400',
        'SPORTS': 'bg-yellow-50 text-yellow-800 border-yellow-400',
        'SELF-STUDY': 'bg-purple-50 text-purple-800 border-purple-400',
    };
    const specialActivityIcons = {
        'LAB': '<i class="fas fa-flask text-xs" title="Lab Session"></i>',
        'LIBRARY': '<i class="fas fa-book text-xs" title="Library"></i>',
        'SPORTS': '<i class="fas fa-futbol text-xs" title="Sports"></i>',
        'SELF-STUDY': '<i class="fas fa-user-graduate text-xs" title="Self-study"></i>',
    }

    const colorMap = new Map<string, string>();
    let colorIndex = 0;

    const getSubjectStyle = (subject: string): { style: string, icon: string } => {
        if (!subject) return { style: 'bg-gray-50', icon: '' };

        const upperSubject = subject.toUpperCase();
        for (const key in specialActivityStyles) {
            if (upperSubject.includes(key)) {
                return { style: (specialActivityStyles as any)[key], icon: (specialActivityIcons as any)[key] };
            }
        }
        
        if (!colorMap.has(subject)) {
            colorMap.set(subject, subjectColors[colorIndex % subjectColors.length]);
            colorIndex++;
        }
        return { style: colorMap.get(subject)!, icon: '' };
    };

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ["09:00 - 10:00", "10:00 - 11:00", "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00", "15:00 - 16:00"];
    const allSlots = ["09:00", "10:00", "11:00 LUNCH", "12:00", "13:00", "14:00", "15:00"];

    let html = `<div id="timetable-to-print" class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">`;
    html += `<div class="p-4 bg-gray-50 border-b"><h3 class="text-xl font-bold text-gray-800">${timetableData.department}</h3></div>`;
    html += `<div class="overflow-x-auto"><table class="w-full text-center text-sm">`;
    html += `<thead class="bg-gray-100 text-gray-600 font-semibold"><tr><th class="p-3">Day/Time</th>${allSlots.map(t => `<th class="p-3">${t}</th>`).join('')}</tr></thead>`;
    html += `<tbody class="divide-y divide-gray-200">`;

    days.forEach(day => {
        const daySchedule = timetableData.schedule[day] || [];
        const isHighlightRow = highlightDay === day && role === 'student';
        html += `<tr class="${isHighlightRow ? 'highlight-day' : ''}"><td class="p-3 font-semibold bg-gray-50">${day}</td>`;
        
        const scheduleMap = new Map();
        daySchedule.forEach(item => {
            if ('time' in item) {
                scheduleMap.set(item.time, item);
            }
        });

        timeSlots.forEach((time, index) => {
            if (index === 2) { // Lunch Break
                html += `<td class="p-2 bg-gray-100 text-gray-500 font-semibold text-xs">LUNCH</td>`;
            }
            const slot = scheduleMap.get(time);
            if (slot) {
                const { style, icon } = getSubjectStyle(slot.subject);
                const isHighlightCell = facultyName && slot.faculty === facultyName;
                
                const cellClass = `p-2 border border-transparent rounded m-1 transition-all duration-200 text-xs ${isHighlightCell ? 'highlight-faculty' : style}`;
                let cellContent = `<div class="font-bold">${icon} ${slot.subject}</div>`;
                if (slot.faculty) cellContent += `<div class="text-gray-600">${slot.faculty}</div>`;
                if (slot.room) cellContent += `<div class="text-xs text-gray-500 italic">@ ${slot.room}</div>`;

                html += `<td class="${cellClass}">${cellContent}</td>`;
            } else {
                html += `<td class="bg-gray-50"></td>`;
            }
        });
        html += `</tr>`;
    });

    html += `</tbody></table></div></div>`;
    return html;
};


// --- Main App Component ---
const App: FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [timetables, setTimetables] = useState<TimetablesMap>({});
    const [users, setUsers] = useState<User[]>(DEMO_USERS_DB);
    const [requests, setRequests] = useState<ChangeRequest[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>(DEMO_ANNOUNCEMENTS);
    const [uploadedMaterials, setUploadedMaterials] = useState<ClassMaterial[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'warning' } | null>(null);

    const showToast = (msg: string, type: 'success' | 'error' | 'warning') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 4000);
    };

    const handleLogin = (username: string, password: string): User | null => {
        const user = users.find(u => u.username === username);
        if (user && (DEMO_PASSWORDS as any)[username] === password) {
            return user;
        }
        return null;
    };

    const handleLogout = () => {
        setCurrentUser(null);
        showToast('You have been logged out.', 'success');
    };

    const renderDashboard = () => {
        if (!currentUser) return null;
        switch (currentUser.role) {
            case 'admin':
                return <AdminDashboard
                    currentUser={currentUser}
                    timetables={timetables}
                    requests={requests}
                    leaveRequests={leaveRequests}
                    users={users}
                    setTimetables={setTimetables}
                    setRequests={setRequests}
                    setLeaveRequests={setLeaveRequests}
                    setUsers={setUsers}
                    showToast={showToast}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                    handleLogout={handleLogout}
                    createTimetableHtml={createTimetableHtml}
                    collegeConfig={COLLEGE_CONFIG}
                />;
            case 'student':
                return <StudentDashboard
                    currentUser={currentUser}
                    timetables={timetables}
                    announcements={announcements}
                    handleLogout={handleLogout}
                    createTimetableHtml={createTimetableHtml}
                    generatePdf={generatePdf}
                    generateExcel={generateExcel}
                    showToast={showToast}
                    uploadedMaterials={uploadedMaterials}
                />;
            case 'faculty':
                 return <FacultyDashboard
                    currentUser={currentUser}
                    timetables={timetables}
                    requests={requests}
                    announcements={announcements}
                    leaveRequests={leaveRequests}
                    users={users}
                    setTimetables={setTimetables}
                    setRequests={setRequests}
                    setAnnouncements={setAnnouncements}
                    setLeaveRequests={setLeaveRequests}
                    showToast={showToast}
                    handleLogout={handleLogout}
                    createTimetableHtml={createTimetableHtml}
                    uploadedMaterials={uploadedMaterials}
                    setUploadedMaterials={setUploadedMaterials}
                />;
            default:
                return null;
        }
    };
    
     const ToastComponent: FC<{ msg: string, type: 'success' | 'error' | 'warning', onDismiss: () => void }> = ({ msg, type, onDismiss }) => {
        const styles = {
            success: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400', icon: <CheckCircleIcon /> },
            error: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400', icon: <ExclamationCircleIcon /> },
            warning: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400', icon: <ExclamationTriangleIcon /> },
        };
        const currentStyle = styles[type];
        return (
            <div className={`fixed top-5 right-5 z-[200] max-w-sm w-full p-4 rounded-lg border-l-4 shadow-lg animate-fade-in ${currentStyle.bg} ${currentStyle.text} ${currentStyle.border}`} role="alert">
                <div className="flex">
                    <div className="py-1">{currentStyle.icon}</div>
                    <div className="ml-3">
                        <p className="font-bold">{msg}</p>
                    </div>
                    <button onClick={onDismiss} className="ml-auto -mx-1.5 -my-1.5 p-1.5 rounded-lg inline-flex h-8 w-8"><TimesIcon /></button>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100">
            <div className="container mx-auto p-4 md:p-8">
                {toast && <ToastComponent msg={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />}
                
                {!currentUser ? (
                    <div className="min-h-screen flex items-center justify-center">
                        <LoginScreen handleLogin={handleLogin} setCurrentUser={setCurrentUser} showToast={showToast} collegeConfig={COLLEGE_CONFIG} />
                    </div>
                ) : (
                    <div className="animate-fade-in">
                        {renderDashboard()}
                    </div>
                )}

                <footer className="text-center text-sm text-slate-500 mt-12 py-8 border-t border-slate-200">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                            T
                        </div>
                        <span className="font-semibold">Professional College Timetable Generator</span>
                    </div>
                    <p>&copy; {new Date().getFullYear()} All rights reserved. Powered by AI • Version 2.0</p>
                </footer>
            </div>
        </div>
    );
};

export default App;