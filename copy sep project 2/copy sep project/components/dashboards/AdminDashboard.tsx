import React, { useState, FC, useMemo } from 'react';
import { User, TimetablesMap, ChangeRequest, Subject, GeneratedTimetable, Announcement, LeaveRequest, FixedClass, FacultyUnavailability, TimeSlot } from '../../types';
import { generateTimetablesWithGemini } from '../../services/geminiService';
import {
    HomeIcon, UsersIcon, MagicIcon, SignOutIcon, PlusCircleIcon, SpinnerIcon,
    CheckIcon, TasksIcon, TimesIcon, UserTieIcon, CalendarWeekIcon, ChartBarIcon, CogIcon, DatabaseIcon, UploadIcon,
    DownloadIcon, TrashIcon, InfoCircleIcon
} from '../icons';

// --- Reusable Internal Components ---
const Card: FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className, onClick }) => (
    <div className={`bg-white rounded-xl shadow-md transition-all duration-300 ${className}`} onClick={onClick}>
        {children}
    </div>
);
const Button: FC<{ onClick?: () => void; children: React.ReactNode; className?: string; disabled?: boolean; type?: 'submit' | 'button' }> = ({ children, onClick, className, disabled, type = 'button' }) => (
    <button onClick={onClick} type={type} disabled={disabled} className={`py-2 px-4 rounded-lg font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-lg ${className}`}>
        {children}
    </button>
);
// FIX: Added 'required' prop to the Select component's type definition.
const Select: FC<{ id?: string, name?: string, multiple?: boolean, size?: number, value?: any, onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode, required?: boolean }> = (props) => (
    <select {...props} className="w-full px-3 py-2 border border-gray-300 bg-white rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition">
        {props.children}
    </select>
);
const Input: FC<{ name?: string, id?: string, defaultValue?: any, type?: string, placeholder?: string, value?: any, onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void, required?: boolean, min?: number }> = (props) => (
    <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
);

const EmptyState: FC<{ icon: React.ReactNode; title: string; message: string; }> = ({ icon, title, message }) => (
    <Card className="p-8 text-center text-gray-500 flex flex-col items-center justify-center animate-fade-in">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-3xl text-gray-400 mb-4">{icon}</div>
        <p className="font-bold text-lg text-gray-700">{title}</p>
        <p>{message}</p>
    </Card>
);

// --- Dashboard Layout & Sidebar ---
const DashboardLayout: FC<{ sidebar: React.ReactNode; children: React.ReactNode; }> = ({ sidebar, children }) => (
    <div className="flex flex-row gap-8 min-h-screen">
        <aside className="w-64 flex-shrink-0">{sidebar}</aside>
        <main className="flex-1 min-w-0 overflow-auto">{children}</main>
    </div>
);

const AdminSidebar: FC<{ activeView: string; setActiveView: (view: string) => void; handleLogout: () => void }> = ({ activeView, setActiveView, handleLogout }) => {
    const links = [
        { name: 'Dashboard', icon: <HomeIcon />, view: 'home', color: 'from-blue-500 to-indigo-600' },
        { name: 'Generator', icon: <MagicIcon />, view: 'generator', color: 'from-purple-500 to-pink-600' },
        { name: 'Timetables', icon: <CalendarWeekIcon />, view: 'timetables', color: 'from-indigo-500 to-purple-600' },
        { name: 'Manage Users', icon: <UsersIcon />, view: 'users', color: 'from-green-500 to-emerald-600' },
        { name: 'Requests', icon: <TasksIcon />, view: 'requests', color: 'from-orange-500 to-red-600' },
        { name: 'Analytics', icon: <ChartBarIcon />, view: 'analytics', color: 'from-cyan-500 to-blue-600' },
        { name: 'Settings', icon: <CogIcon />, view: 'settings', color: 'from-gray-500 to-slate-600' },
    ];
    return (
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white/90 h-full flex flex-col shadow-2xl border border-slate-700/50">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Admin Panel</h2>
                <div className="w-12 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
            </div>
            <nav className="flex-1 space-y-3">
                {links.map(link => (
                    <a href="#" key={link.name} onClick={(e) => { e.preventDefault(); setActiveView(link.view); }}
                        className={`group flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 ${activeView === link.view
                            ? `bg-gradient-to-r ${link.color} shadow-lg shadow-blue-500/25 text-white font-semibold`
                            : 'hover:bg-slate-700/50 text-slate-300 hover:text-white'
                            }`}>
                        <div className={`p-2 rounded-lg ${activeView === link.view ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600/50'}`}>
                            {link.icon}
                        </div>
                        <span className="font-medium">{link.name}</span>
                        {activeView === link.view && <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>}
                    </a>
                ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-slate-700/50">
                <Button onClick={handleLogout} className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 w-full shadow-lg hover:shadow-red-500/25 transition-all duration-300">
                    <SignOutIcon /> Logout
                </Button>
            </div>
        </div>
    );
};


// --- Admin Views ---
const StatCard: FC<{ title: string; value: string | number; icon: React.ReactNode; color: string; onClick?: () => void; }> = ({ title, value, icon, color, onClick }) => (
    <Card className={`p-6 flex items-center gap-6 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50/50 backdrop-blur-sm cursor-pointer ${onClick ? 'hover:scale-105' : ''}`} onClick={onClick}>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl ${color} shadow-lg relative`}>
            <div className="absolute inset-0 bg-white/20 rounded-2xl backdrop-blur-sm"></div>
            <div className="relative z-10">{icon}</div>
        </div>
        <div className="flex-1">
            <p className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-1">{title}</p>
            <p className="text-4xl font-bold text-gray-800 mb-1">{value}</p>
            <div className="w-8 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
        </div>
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full -translate-y-10 translate-x-10"></div>
        {onClick && (
            <div className="absolute bottom-2 right-2 text-gray-400 text-xs opacity-70">
                Click to view
            </div>
        )}
    </Card>
);

const DashboardHome: FC<{ timetables: TimetablesMap; users: User[]; requests: ChangeRequest[]; onApprove: (key: string) => void; onNavigate: (view: string) => void }> = ({ timetables, users, requests, onApprove, onNavigate }) => {
    const stats = {
        approvedTimetables: Object.values(timetables).filter(tt => tt.approved).length,
        facultyCount: users.filter(u => u.role === 'faculty').length,
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        totalDepartments: new Set(Object.values(timetables).map(tt => tt.data.department)).size,
    };

    const pendingTimetables = Object.entries(timetables).filter(([_, tt]) => !tt.approved);
    const approvedTimetables = Object.entries(timetables).filter(([_, tt]) => tt.approved);

    return (
        <div className="animate-fade-in space-y-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">Admin Dashboard</h1>
                    <p className="text-slate-600 text-lg">Welcome back! Here's what's happening today.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                        A
                    </div>
                </div>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
                <StatCard
                    title="Approved Timetables"
                    value={stats.approvedTimetables}
                    icon={<CalendarWeekIcon />}
                    color="bg-gradient-to-br from-indigo-500 to-purple-500"
                    onClick={() => onNavigate('timetables')}
                />
                <StatCard
                    title="Total Departments"
                    value={stats.totalDepartments}
                    icon={<DatabaseIcon />}
                    color="bg-gradient-to-br from-blue-500 to-cyan-500"
                    onClick={() => onNavigate('timetables')}
                />
                <StatCard
                    title="Faculty Members"
                    value={stats.facultyCount}
                    icon={<UserTieIcon />}
                    color="bg-gradient-to-br from-green-500 to-teal-500"
                    onClick={() => onNavigate('users')}
                />
                <StatCard
                    title="Pending Requests"
                    value={stats.pendingRequests}
                    icon={<TasksIcon />}
                    color="bg-gradient-to-br from-amber-500 to-orange-500"
                    onClick={() => onNavigate('requests')}
                />
            </div>

            {pendingTimetables.length > 0 && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-semibold">
                                {pendingTimetables.length}
                            </span>
                            Generated Timetables - Review & Approve
                        </h2>
                        {pendingTimetables.length > 1 && (
                            <Button
                                onClick={() => {
                                    pendingTimetables.forEach(([key]) => onApprove(key));
                                }}
                                className="bg-blue-500 hover:bg-blue-600"
                            >
                                <CheckIcon /> Approve All ({pendingTimetables.length})
                            </Button>
                        )}
                    </div>
                    <div className="grid gap-6">
                        {pendingTimetables.map(([key, timetable]) => (
                            <Card key={key} className="p-6 border-l-4 border-orange-400">
                                <div className="flex justify-between items-center mb-4">
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-800">{timetable.data.department}</h3>
                                        <p className="text-sm text-gray-600">Section {timetable.data.section}</p>
                                    </div>
                                    <Button
                                        onClick={() => onApprove(key)}
                                        className="bg-green-500 hover:bg-green-600"
                                    >
                                        <CheckIcon /> Approve Timetable
                                    </Button>
                                </div>
                                <div
                                    className="timetable-container"
                                    dangerouslySetInnerHTML={{ __html: timetable.html }}
                                />
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {approvedTimetables.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {approvedTimetables.length}
                        </span>
                        Live Timetables
                    </h2>
                    <div className="grid gap-6">
                        {approvedTimetables.slice(0, 3).map(([key, timetable]) => (
                            <Card key={key} className="p-6 border-l-4 border-green-400">
                                <div className="flex justify-between items-center mb-4">
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-800">{timetable.data.department}</h3>
                                        <p className="text-sm text-gray-600">Section {timetable.data.section}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-green-600">
                                        <CheckIcon />
                                        <span className="font-semibold">Live</span>
                                    </div>
                                </div>
                                <div
                                    className="timetable-container"
                                    dangerouslySetInnerHTML={{ __html: timetable.html }}
                                />
                            </Card>
                        ))}
                        {approvedTimetables.length > 3 && (
                            <Card className="p-6 text-center">
                                <p className="text-gray-600 mb-4">
                                    And {approvedTimetables.length - 3} more approved timetables...
                                </p>
                                <Button onClick={() => onNavigate('timetables')} className="bg-blue-500 hover:bg-blue-600">
                                    View All Timetables
                                </Button>
                            </Card>
                        )}
                    </div>
                </div>
            )}

            {Object.keys(timetables).length === 0 && (
                <Card className="p-8 text-center text-gray-500">
                    <div className="w-16 h-16 mx-auto mb-4 text-gray-300 flex items-center justify-center">
                        <CalendarWeekIcon />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No Timetables Generated</h3>
                    <p>Go to the Generator tab to create your first timetable.</p>
                </Card>
            )}
        </div>
    );
};

const ApprovedTimetablesView: FC<{ timetables: TimetablesMap; onApprove: (key: string) => void }> = ({ timetables, onApprove }) => {
    const approvedTimetables = Object.entries(timetables).filter(([_, tt]) => tt.approved);
    const pendingTimetables = Object.entries(timetables).filter(([_, tt]) => !tt.approved);

    // Group timetables by department for better organization
    const groupedApproved = approvedTimetables.reduce((acc, [key, timetable]) => {
        const dept = timetable.data.department;
        if (!acc[dept]) acc[dept] = [];
        acc[dept].push([key, timetable]);
        return acc;
    }, {} as { [dept: string]: [string, any][] });

    const groupedPending = pendingTimetables.reduce((acc, [key, timetable]) => {
        const dept = timetable.data.department;
        if (!acc[dept]) acc[dept] = [];
        acc[dept].push([key, timetable]);
        return acc;
    }, {} as { [dept: string]: [string, any][] });

    return (
        <div className="animate-fade-in space-y-8">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <CalendarWeekIcon /> Timetables Management
                </h1>
                <div className="flex gap-4 text-sm">
                    <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                        {approvedTimetables.length} Approved
                    </div>
                    <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full font-semibold">
                        {pendingTimetables.length} Pending
                    </div>
                </div>
            </div>

            {/* Pending Timetables */}
            {pendingTimetables.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4 text-orange-600 flex items-center gap-2">
                        ⏳ Pending Approval
                        <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                            {Object.keys(groupedPending).length} Department{Object.keys(groupedPending).length > 1 ? 's' : ''}
                        </span>
                    </h2>
                    {Object.entries(groupedPending).map(([dept, deptTimetables]) => (
                        <div key={dept} className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">{dept}</h3>
                            <div className="space-y-6">
                                {deptTimetables.map(([key, timetable]) => (
                                    <Card key={key} className="p-6 border-l-4 border-orange-500">
                                        <div className="flex justify-between items-center mb-4">
                                            <div>
                                                <h4 className="text-xl font-semibold text-gray-800">Section {timetable.data.section}</h4>
                                                <p className="text-sm text-gray-600">{dept}</p>
                                            </div>
                                            <Button
                                                onClick={() => onApprove(key)}
                                                className="bg-green-500 hover:bg-green-600"
                                            >
                                                <CheckIcon /> Approve Timetable
                                            </Button>
                                        </div>
                                        <div
                                            className="timetable-container"
                                            dangerouslySetInnerHTML={{ __html: timetable.html }}
                                        />
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Approved Timetables */}
            {approvedTimetables.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4 text-green-600 flex items-center gap-2">
                        ✅ Approved & Live Timetables
                        <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            {Object.keys(groupedApproved).length} Department{Object.keys(groupedApproved).length > 1 ? 's' : ''}
                        </span>
                    </h2>
                    {Object.entries(groupedApproved).map(([dept, deptTimetables]) => (
                        <div key={dept} className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">{dept}</h3>
                            <div className="space-y-6">
                                {deptTimetables.map(([key, timetable]) => (
                                    <Card key={key} className="p-6 border-l-4 border-green-500">
                                        <div className="flex justify-between items-center mb-4">
                                            <div>
                                                <h4 className="text-xl font-semibold text-gray-800">Section {timetable.data.section}</h4>
                                                <p className="text-sm text-gray-600">{dept}</p>
                                            </div>
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckIcon />
                                                <span className="font-semibold">Live</span>
                                            </div>
                                        </div>
                                        <div
                                            className="timetable-container"
                                            dangerouslySetInnerHTML={{ __html: timetable.html }}
                                        />
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {Object.keys(timetables).length === 0 && (
                <Card className="p-8 text-center text-gray-500">
                    <div className="w-16 h-16 mx-auto mb-4 text-gray-300 flex items-center justify-center">
                        <CalendarWeekIcon />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No Timetables Generated</h3>
                    <p>Go to the Generator tab to create your first timetable.</p>
                </Card>
            )}
        </div>
    );
};

interface SubjectConfig {
    name: string;
    faculty: string;
    department: string;
}

const TimetableGenerator: FC<{
    onGenerate: (timetables: GeneratedTimetable[]) => void; showToast: Function; isLoading: boolean; setIsLoading: Function; timetables: TimetablesMap; onApprove: (key: string) => void;
    collegeConfig: { [key: string]: string[] };
    users: User[];
}> = ({ onGenerate, showToast, isLoading, setIsLoading, timetables, onApprove, collegeConfig, users }) => {
    const allDepartments = useMemo(() => Object.keys(collegeConfig), [collegeConfig]);
    const [selectedDepartments, setSelectedDepartments] = useState<string[]>(allDepartments);
    const [classrooms, setClassrooms] = useState(20);
    const [rooms, setRooms] = useState('R101, R102, R103, R104, R105, L201, L202, L203, T301, T302, R106, R107, L204, T303, S1, S2, CL1, CL2, EL1, ML1, Library, Playground');
    const [maxClassesDay, setMaxClassesDay] = useState(4);
    const [allSubjects, setAllSubjects] = useState<Array<SubjectConfig>>([
        // CSE
        { department: 'Computer Science & Engineering (CSE)', name: 'JAVA', faculty: 'Anuradha' },
        { department: 'Computer Science & Engineering (CSE)', name: 'MLP', faculty: 'Satya Sir' },
        { department: 'Computer Science & Engineering (CSE)', name: 'P&S', faculty: 'Navya' },
        { department: 'Computer Science & Engineering (CSE)', name: 'CCHS', faculty: 'Acharyulu Sir' },
        { department: 'Computer Science & Engineering (CSE)', name: 'Data Structures', faculty: 'Dr. Gupta' },
        // ME
        { department: 'Mechanical Engineering (ME)', name: 'Thermodynamics', faculty: 'Prakash' },
        { department: 'Mechanical Engineering (ME)', name: 'Machine Design', faculty: 'Suman' },
        { department: 'Mechanical Engineering (ME)', name: 'Fluid Mechanics', faculty: 'Prakash' },
        { department: 'Mechanical Engineering (ME)', name: 'Engineering Graphics', faculty: 'Ms. Rao' },
        // ECE
        { department: 'Electronics and Communication Engineering (ECE)', name: 'Signals & Systems', faculty: 'Kiran Kumar' },
        { department: 'Electronics and Communication Engineering (ECE)', name: 'Analog Circuits', faculty: 'Kiran Kumar' },
        { department: 'Electronics and Communication Engineering (ECE)', name: 'JAVA', faculty: 'Revathi' },
        { department: 'Electronics and Communication Engineering (ECE)', name: 'Data Structures', faculty: 'Dr. Gupta' },
        // EE
        { department: 'Electrical Engineering (EE)', name: 'Circuit Theory', faculty: 'Lakshmi Devi' },
        { department: 'Electrical Engineering (EE)', name: 'Power Systems', faculty: 'Lakshmi Devi' },
        { department: 'Electrical Engineering (EE)', name: 'JAVA', faculty: 'Anuradha' },
        { department: 'Electrical Engineering (EE)', name: 'Engineering Graphics', faculty: 'Ms. Rao' },
    ]);
    const [activeDepartment, setActiveDepartment] = useState('Computer Science & Engineering (CSE)');
    const [fixedClasses, setFixedClasses] = useState<FixedClass[]>([]);
    const [facultyUnavailability, setFacultyUnavailability] = useState<FacultyUnavailability[]>([]);
    const [generationStatus, setGenerationStatus] = useState<string | null>(null);

    const uniqueFaculty = useMemo(() => Array.from(new Set(allSubjects.map(s => s.faculty).filter(f => f))), [allSubjects]);
    const uniqueSubjects = useMemo(() => Array.from(new Set(allSubjects.map(s => s.name).filter(n => n))), [allSubjects]);
    const uniqueRooms = useMemo(() => rooms.split(',').map(r => r.trim()).filter(r => r), [rooms]);

    const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
        setSelectedDepartments(selectedOptions);
    };

    const handleSubjectChange = (index: number, field: keyof SubjectConfig, value: string) => {
        const newSubjects = [...allSubjects];
        const originalIndex = allSubjects.indexOf(allSubjects.filter(s => s.department === activeDepartment)[index]);
        if (originalIndex !== -1) {
            (newSubjects[originalIndex] as any)[field] = value;
            setAllSubjects(newSubjects);
        }
    };
    const addSubject = () => {
        setAllSubjects([...allSubjects, { department: activeDepartment, name: '', faculty: '' }]);
    };

    const removeSubject = (indexToRemove: number) => {
        const activeSubjects = allSubjects.filter(s => s.department === activeDepartment);
        const subjectToRemove = activeSubjects[indexToRemove];
        setAllSubjects(allSubjects.filter(s => s !== subjectToRemove));
    };

    const handleAddFixedClass = (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const newFixedClass: FixedClass = {
            department: form.f_department.value, section: 'A', subject: form.f_subject.value, faculty: form.f_faculty.value,
            room: form.f_room.value, day: form.f_day.value, time: form.f_time.value,
        };
        setFixedClasses([...fixedClasses, newFixedClass]);
        form.reset();
    };

    const removeFixedClass = (index: number) => setFixedClasses(fixedClasses.filter((_, i) => i !== index));

    const handleAddUnavailability = (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const newUnavailability: FacultyUnavailability = {
            faculty: form.u_faculty.value, day: form.u_day.value, time: form.u_time.value,
        };
        setFacultyUnavailability([...facultyUnavailability, newUnavailability]);
        form.reset();
    };
    const removeUnavailability = (index: number) => setFacultyUnavailability(facultyUnavailability.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedDepartments.length === 0) {
            showToast('Please select at least one department to generate timetables for.', 'warning');
            return;
        }
        setIsLoading(true);
        setGenerationStatus('Preparing to generate...');

        const formData = {
            departments: selectedDepartments,
            sections: ['A'], // Hardcoded for now
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            classrooms: parseInt(classrooms.toString(), 10),
            maxClassesDay: parseInt(maxClassesDay.toString(), 10),
            departmentSubjects: selectedDepartments.reduce((acc, dept) => {
                acc[dept] = allSubjects.filter(s => s.department === dept);
                return acc;
            }, {} as { [key: string]: Subject[] }),
            rooms: uniqueRooms,
            breakAfterClass: 3,
            breakDuration: 60,
            specials: 'Yoga, Sports',
            fixedClasses,
            facultyUnavailability,
            facultyBookings: [],
            roomBookings: [],
        };

        try {
            setGenerationStatus('Calling AI Model... this may take a moment.');
            const generatedData = await generateTimetablesWithGemini(formData);
            onGenerate(generatedData);
            const deptCount = selectedDepartments.length;
            setGenerationStatus(`${deptCount} timetable${deptCount > 1 ? 's' : ''} generated successfully!`);
            showToast(`${deptCount} timetable${deptCount > 1 ? 's' : ''} generated successfully! Review and approve them.`, 'success');
        } catch (error: any) {
            console.error(error);
            showToast(`Error: ${error.message}`, 'error');
            setGenerationStatus(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
            setTimeout(() => setGenerationStatus(null), 5000);
        }
    };

    const activeSubjects = allSubjects.filter(s => s.department === activeDepartment);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ["09:00 - 10:00", "10:00 - 11:00", "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00", "15:00 - 16:00"];

    return (
        <div className="animate-fade-in space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">Timetable Generator</h1>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Column 1: Core Settings */}
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h3 className="font-bold text-lg text-gray-800 mb-4">Core Settings</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        Departments
                                        <span className="text-xs text-blue-600 ml-2">(Hold Ctrl/Cmd to select multiple)</span>
                                    </label>
                                    <Select multiple size={4} value={selectedDepartments} onChange={handleDepartmentChange}>
                                        {allDepartments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                                    </Select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Selected: {selectedDepartments.length} department{selectedDepartments.length !== 1 ? 's' : ''}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Total Classrooms</label>
                                    <Input type="number" value={classrooms} onChange={e => setClassrooms(Number(e.target.value))} required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Room Names (comma-separated)</label>
                                    <Input type="text" value={rooms} onChange={e => setRooms(e.target.value)} placeholder="e.g. R101, R102, L201" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Max Academic Classes/Day</label>
                                    <Input type="number" value={maxClassesDay} onChange={e => setMaxClassesDay(Number(e.target.value))} min={1} required />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="font-bold text-lg text-gray-800 mb-4">Subjects & Constraints</h3>
                            <div className="mb-4 border-b">
                                {allDepartments.map(dept => (
                                    <button type="button" key={dept} onClick={() => setActiveDepartment(dept)} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeDepartment === dept ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`}>{dept.split(' ')[0]}</button>
                                ))}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr>
                                            <th className="text-left py-2 font-semibold">Subject Name</th>
                                            <th className="text-left py-2 font-semibold">Faculty</th>
                                            <th className="py-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeSubjects.map((subject, index) => (
                                            <tr key={index}>
                                                <td className="pr-2 py-1"><Input placeholder="Subject Name" value={subject.name} onChange={e => handleSubjectChange(index, 'name', e.target.value)} /></td>
                                                <td className="pr-2 py-1">
                                                    <Select value={subject.faculty} onChange={e => handleSubjectChange(index, 'faculty', e.target.value)}>
                                                        <option value="">-- Select Faculty --</option>
                                                        {users.filter(u => u.role === 'faculty').map(f => <option key={f.id} value={f.fullName}>{f.fullName}</option>)}
                                                    </Select>
                                                </td>
                                                <td className="text-center">
                                                    <button type="button" onClick={() => removeSubject(index)} className="text-red-500 hover:text-red-700 p-1 rounded-full"><TrashIcon /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Button onClick={addSubject} className="bg-gray-200 text-gray-700 hover:bg-gray-300 w-full mt-4 text-sm font-semibold">
                                <PlusCircleIcon /> Add Subject to {activeDepartment.split(' ')[0]}
                            </Button>
                        </Card>

                    </div>
                    {/* Column 2: Optional Constraints */}
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h3 className="font-bold text-lg text-gray-800 mb-4">Faculty Unavailability</h3>
                            <form onSubmit={handleAddUnavailability} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
                                <Select name="u_faculty" required>
                                    <option value="">-- Faculty --</option>
                                    {uniqueFaculty.map(f => <option key={f} value={f}>{f}</option>)}
                                </Select>
                                <Select name="u_day" required>
                                    <option value="">-- Day --</option>
                                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                                </Select>
                                <Select name="u_time" required>
                                    <option value="">-- Time --</option>
                                    {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                                </Select>
                                <Button type="submit" className="bg-slate-700 hover:bg-slate-900 col-span-3 mt-2"><PlusCircleIcon /> Add Unavailability</Button>
                            </form>
                            <div className="mt-4 text-xs space-y-1">
                                {facultyUnavailability.map((u, i) => (
                                    <div key={i} className="flex justify-between items-center bg-gray-50 p-1.5 rounded">
                                        <span>{u.faculty} - {u.day}, {u.time}</span>
                                        <button onClick={() => removeUnavailability(i)} className="text-red-400 hover:text-red-600"><TimesIcon /></button>
                                    </div>
                                ))}
                            </div>
                        </Card>
                        <Card className="p-6">
                            <h3 className="font-bold text-lg text-gray-800 mb-4">Fixed Classes</h3>
                            <form onSubmit={handleAddFixedClass} className="space-y-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    <Select name="f_department" required><option value="">-- Department --</option>{allDepartments.map(d => <option key={d} value={d}>{d}</option>)}</Select>
                                    <Select name="f_subject" required><option value="">-- Subject --</option>{uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}</Select>
                                    <Select name="f_faculty" required><option value="">-- Faculty --</option>{uniqueFaculty.map(f => <option key={f} value={f}>{f}</option>)}</Select>
                                    <Select name="f_room" required><option value="">-- Room --</option>{uniqueRooms.map(r => <option key={r} value={r}>{r}</option>)}</Select>
                                    <Select name="f_day" required><option value="">-- Day --</option>{days.map(d => <option key={d} value={d}>{d}</option>)}</Select>
                                    <Select name="f_time" required><option value="">-- Time --</option>{timeSlots.map(t => <option key={t} value={t}>{t}</option>)}</Select>
                                </div>
                                <Button type="submit" className="bg-slate-700 hover:bg-slate-900 w-full"><PlusCircleIcon /> Add Fixed Class</Button>
                            </form>
                            <div className="mt-4 text-xs space-y-1">
                                {fixedClasses.map((c, i) => (
                                    <div key={i} className="flex justify-between items-center bg-gray-50 p-1.5 rounded">
                                        <span>{c.subject} by {c.faculty} in {c.room} on {c.day} at {c.time}</span>
                                        <button onClick={() => removeFixedClass(i)} className="text-red-400 hover:text-red-600"><TimesIcon /></button>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="mt-8">
                    <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="font-semibold text-blue-800 mb-2">Generation Summary</h4>
                        <p className="text-blue-700 text-sm">
                            {selectedDepartments.length === 0
                                ? "Please select at least one department to generate timetables."
                                : `Will generate ${selectedDepartments.length} timetable${selectedDepartments.length > 1 ? 's' : ''} for: ${selectedDepartments.map(d => d.split(' ')[0]).join(', ')}`
                            }
                        </p>
                    </div>
                    <Button type="submit" disabled={isLoading || selectedDepartments.length === 0} className="w-full text-lg py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-indigo-500/30">
                        {isLoading ? <><SpinnerIcon /> Generating...</> : <><MagicIcon /> Generate {selectedDepartments.length > 1 ? 'Multiple ' : ''}Timetable{selectedDepartments.length > 1 ? 's' : ''}</>}
                    </Button>
                    {generationStatus && (
                        <div className="mt-4 text-center p-3 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center gap-2">
                            <InfoCircleIcon /> {generationStatus}
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
};


const UserManagement: FC<{ users: User[], setUsers: Function, showToast: Function }> = ({ users, setUsers, showToast }) => {
    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">User Management</h1>
            <Card className="p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600 font-semibold">
                            <tr>
                                <th className="p-3">Full Name</th>
                                <th className="p-3">Username</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Department</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="p-3 font-medium">{user.fullName}</td>
                                    <td className="p-3">{user.username}</td>
                                    <td className="p-3 capitalize">{user.role}</td>
                                    <td className="p-3">{user.department}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const RequestManagement: FC<{ requests: ChangeRequest[], leaveRequests: LeaveRequest[], onUpdateRequest: Function, onUpdateLeaveRequest: Function }> = ({ requests, leaveRequests, onUpdateRequest, onUpdateLeaveRequest }) => {
    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">Request Management</h1>
            {/* UI for managing requests can be built here */}
            <Card className="p-6 text-center text-gray-500">
                This area will display and allow management of change and leave requests.
            </Card>
        </div>
    );
};

// --- Main Admin Dashboard Component ---
const AdminDashboard: FC<{
    currentUser: User, timetables: TimetablesMap, requests: ChangeRequest[], leaveRequests: LeaveRequest[], users: User[],
    setTimetables: Function, setRequests: Function, setLeaveRequests: Function, setUsers: Function, showToast: Function,
    isLoading: boolean, setIsLoading: Function, handleLogout: () => void, createTimetableHtml: Function, collegeConfig: any
}> = (props) => {
    const [activeView, setActiveView] = useState('generator');

    const handleGenerateTimetables = (newTimetables: GeneratedTimetable[]) => {
        const newTimetablesMap: TimetablesMap = newTimetables.reduce((acc, tt) => {
            const key = `${tt.department}-${tt.section}`;
            acc[key] = {
                html: props.createTimetableHtml(tt, 'admin'),
                data: tt,
                approved: false,
                facultyApprovalUsernames: [],
            };
            return acc;
        }, {} as TimetablesMap);

        // Merge with existing timetables instead of replacing them
        props.setTimetables((prevTimetables: TimetablesMap) => ({
            ...prevTimetables,
            ...newTimetablesMap
        }));
        setActiveView('home'); // or a new 'review' view
    };

    const handleApproveTimetable = (key: string) => {
        props.setTimetables((prev: TimetablesMap) => ({
            ...prev,
            [key]: { ...prev[key], approved: true }
        }));
        props.showToast(`Timetable for ${key} has been approved and is now live.`, 'success');
    };

    const handleNavigate = (view: string) => {
        setActiveView(view);
    };

    const renderView = () => {
        switch (activeView) {
            case 'home': return <DashboardHome timetables={props.timetables} users={props.users} requests={props.requests} onApprove={handleApproveTimetable} onNavigate={handleNavigate} />;
            case 'generator': return <TimetableGenerator onGenerate={handleGenerateTimetables} showToast={props.showToast} isLoading={props.isLoading} setIsLoading={props.setIsLoading} timetables={props.timetables} onApprove={handleApproveTimetable} collegeConfig={props.collegeConfig} users={props.users} />;
            case 'users': return <UserManagement users={props.users} setUsers={props.setUsers} showToast={props.showToast} />;
            case 'requests': return <RequestManagement requests={props.requests} leaveRequests={props.leaveRequests} onUpdateRequest={() => { }} onUpdateLeaveRequest={() => { }} />;
            case 'timetables': return <ApprovedTimetablesView timetables={props.timetables} onApprove={handleApproveTimetable} />;
            default: return <DashboardHome timetables={props.timetables} users={props.users} requests={props.requests} onApprove={handleApproveTimetable} onNavigate={handleNavigate} />;
        }
    };

    return (
        <DashboardLayout sidebar={<AdminSidebar activeView={activeView} setActiveView={setActiveView} handleLogout={props.handleLogout} />}>
            {renderView()}
        </DashboardLayout>
    );
};

export default AdminDashboard;