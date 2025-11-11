import React, { useState, useMemo, FC } from 'react';
import { User, TimetablesMap, ChangeRequest, FacultyDetails, Announcement, TimeSlot, LeaveRequest, ClassMaterial, UserRole } from '../../types';
import {
    ScheduleIcon, BullhornIcon, EditIcon, SignOutIcon, HistoryIcon, PaperPlaneIcon, UserTieIcon, UserClockIcon, FileUploadIcon, ChartBarIcon, WifiIcon, CheckSquareIcon, CommentDotsIcon, ClipboardCheckIcon, CheckCircleIcon, UserShieldIcon, ChalkboardTeacherIcon, CheckIcon,
} from '../icons';

// --- Reusable Internal Components ---
const Card: FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={`bg-white rounded-xl shadow-md transition-all duration-300 ${className}`}>
        {children}
    </div>
);
const Button: FC<{ onClick?: () => void; children: React.ReactNode; className?: string; disabled?: boolean; }> = ({ children, onClick, className, disabled }) => (
    <button onClick={onClick} disabled={disabled} className={`py-2 px-4 rounded-lg font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-lg ${className}`}>
        {children}
    </button>
);
const Select: FC<{ id: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode }> = (props) => (
    <select {...props} className="w-full px-3 py-2 border border-gray-300 bg-white rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition">
        {props.children}
    </select>
);
const Textarea: FC<{ value: string, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void, placeholder: string, rows?: number }> = (props) => (
    <textarea {...props} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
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

const FacultySidebar: FC<{ activeView: string; setActiveView: (view: string) => void; handleLogout: () => void, currentUser: User }> = ({ activeView, setActiveView, handleLogout, currentUser }) => {
    const links = [
        { name: 'My Schedule', icon: <ScheduleIcon />, view: 'schedule', color: 'from-blue-500 to-indigo-600' },
        { name: 'Approval Queue', icon: <ClipboardCheckIcon />, view: 'approval', color: 'from-green-500 to-emerald-600' },
        { name: 'Availability', icon: <UserClockIcon />, view: 'availability', color: 'from-purple-500 to-pink-600' },
        { name: 'Class Materials', icon: <FileUploadIcon />, view: 'materials', color: 'from-orange-500 to-red-600' },
        { name: 'Class Attendance', icon: <CheckSquareIcon />, view: 'attendance', color: 'from-cyan-500 to-blue-600' },
        { name: 'Change Requests', icon: <EditIcon />, view: 'requests', color: 'from-yellow-500 to-orange-600' },
        { name: 'Notifications', icon: <BullhornIcon />, view: 'announcements', color: 'from-pink-500 to-rose-600' },
    ];
    return (
        <div className="bg-gradient-to-br from-emerald-900 via-teal-800 to-emerald-900 rounded-2xl p-6 text-white/90 h-full flex flex-col shadow-2xl border border-emerald-700/50">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Faculty Portal</h2>
                <p className="text-emerald-200 text-sm font-medium">{currentUser.fullName}</p>
                <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full mt-2"></div>
            </div>
            <nav className="flex-1 space-y-3">
                {links.map(link => (
                    <a href="#" key={link.name} onClick={(e) => { e.preventDefault(); setActiveView(link.view); }}
                        className={`group flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                            activeView === link.view 
                                ? `bg-gradient-to-r ${link.color} shadow-lg shadow-emerald-500/25 text-white font-semibold` 
                                : 'hover:bg-emerald-700/50 text-emerald-300 hover:text-white'
                        }`}>
                        <div className={`p-2 rounded-lg ${activeView === link.view ? 'bg-white/20' : 'bg-emerald-700/50 group-hover:bg-emerald-600/50'}`}>
                            {link.icon}
                        </div>
                        <span className="font-medium">{link.name}</span>
                        {activeView === link.view && <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>}
                    </a>
                ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-emerald-700/50">
                <Button onClick={handleLogout} className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 w-full shadow-lg hover:shadow-red-500/25 transition-all duration-300">
                    <SignOutIcon /> Logout
                </Button>
            </div>
        </div>
    );
};

// --- Faculty Views ---
const ScheduleView: FC<{ facultyClasses: any[], showToast: Function }> = ({ facultyClasses, showToast }) => {
    const facultyClassesByDay = useMemo(() => {
        return facultyClasses.reduce((acc, cls) => {
            (acc[cls.day] = acc[cls.day] || []).push(cls);
            return acc;
        }, {} as { [day: string]: any[] });
    }, [facultyClasses]);
    const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">My Weekly Schedule</h1>
            {facultyClasses.length > 0 ? (
                <div className="space-y-6">
                    {daysOrder.map(day => facultyClassesByDay[day] && (
                        <div key={day}>
                            <h3 className="text-md font-bold text-gray-700 border-b-2 border-indigo-200 pb-1 mb-3">{day}</h3>
                            <div className="space-y-2">
                                {facultyClassesByDay[day].map((c, i) => (
                                    <div key={i} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center hover:bg-gray-100 transition">
                                        <div>
                                            <p className="font-semibold">{c.subject} <span className="text-xs font-normal text-gray-500">({c.department})</span></p>
                                            <p className="text-xs text-gray-600">{c.time} &bull; Room {c.room}</p>
                                        </div>
                                        <button onClick={() => showToast('Attendance marked!', 'success')} className="text-indigo-500 hover:text-indigo-700" title="Mark Attendance"><CheckSquareIcon /></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : <EmptyState icon={<ScheduleIcon />} title="No Classes Found" message="Your schedule is empty. Please check back after timetables are approved." />}
        </div>
    );
};

const ApprovalQueueView: FC<{
    timetables: TimetablesMap,
    currentUser: User,
    users: User[],
    setTimetables: Function,
    showToast: Function,
    createTimetableHtml: Function,
}> = ({ timetables, currentUser, users, setTimetables, showToast, createTimetableHtml }) => {

    const unapprovedTimetables = useMemo(() => {
        return Object.entries(timetables).filter(([key, tt]) => {
            if (tt.approved || (tt.facultyApprovalUsernames || []).includes(currentUser.username)) {
                return false;
            }
            return Object.values(tt.data.schedule).some(daySchedule =>
                (daySchedule as TimeSlot[]).some(slot => slot.faculty === currentUser.fullName)
            );
        });
    }, [timetables, currentUser.username, currentUser.fullName]);

    const handleApprove = (key: string) => {
        const timetableToUpdate = timetables[key];
        const currentUserUsername = currentUser.username;
        if (!timetableToUpdate || !currentUserUsername) return;

        const uniqueFacultyNames = new Set<string>();
        Object.values(timetableToUpdate.data.schedule).forEach(day => {
            (day as TimeSlot[]).forEach(slot => {
                if (slot.faculty && slot.faculty !== 'Guest Lecturer') {
                    uniqueFacultyNames.add(slot.faculty);
                }
            });
        });

        const allFacultyUsers = users.filter(u => u.role === 'faculty');
        const requiredApproverUsernames = Array.from(uniqueFacultyNames).map(fullName =>
            allFacultyUsers.find(u => u.fullName === fullName)?.username
        ).filter((username): username is string => !!username);

        const newApprovalUsernames = [...(timetableToUpdate.facultyApprovalUsernames || []), currentUserUsername];
        const allRequiredHaveApproved = requiredApproverUsernames.every(username => newApprovalUsernames.includes(username));

        setTimetables((prev: TimetablesMap) => ({
            ...prev,
            [key]: {
                ...prev[key],
                facultyApprovalUsernames: newApprovalUsernames,
                approved: prev[key].approved || allRequiredHaveApproved,
            }
        }));

        showToast(`You have approved the timetable for ${key}.`, 'success');
        if (allRequiredHaveApproved) {
            showToast(`Final approval received. Timetable for ${key} is now live!`, 'success');
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">Timetable Approval Queue</h1>
            {unapprovedTimetables.length > 0 ? (
                unapprovedTimetables.map(([key, tt]) => {
                    const highlightedHtml = createTimetableHtml(tt.data, 'faculty', { facultyName: currentUser.fullName });
                    const allFacultyUsers = users.filter(u => u.role === 'faculty');
                    const requiredApproverUsernames = Array.from(new Set(Object.values(tt.data.schedule).flat().map((s: any) => s.faculty))).map(fullName => allFacultyUsers.find(u => u.fullName === fullName)?.username).filter(Boolean);
                    const approvalProgress = `${(tt.facultyApprovalUsernames || []).length} of ${requiredApproverUsernames.length} faculty approved.`;

                    return (
                        <Card key={key} className="mb-8 overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                                <h4 className="font-bold text-gray-800">{tt.data.department}</h4>
                                <span className="text-sm font-semibold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">{approvalProgress}</span>
                            </div>
                            <div dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
                            <div className="flex justify-end gap-4 p-6 bg-gray-50 border-t">
                                <Button onClick={() => showToast('Change Request Submitted.', 'success')} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-amber-500/30">
                                    <EditIcon /> Request Change
                                </Button>
                                <Button onClick={() => handleApprove(key)} className="bg-gradient-to-r from-green-500 to-teal-500 hover:shadow-green-500/30">
                                    <CheckIcon /> Approve
                                </Button>
                            </div>
                        </Card>
                    )
                })
            ) : (
                <EmptyState icon={<CheckCircleIcon />} title="All Clear!" message="Your approval queue is empty. No timetables are waiting for your review." />
            )}
        </div>
    );
};

const ClassAttendanceView: FC<{ facultyClasses: any[] }> = ({ facultyClasses }) => {
    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">Class Attendance Summary</h1>
            {facultyClasses.length > 0 ? (
                <Card className="p-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600 font-semibold">
                                <tr>
                                    <th className="p-3">Class</th>
                                    <th className="p-3">Subject</th>
                                    <th className="p-3">Day & Time</th>
                                    <th className="p-3 text-center">Present</th>
                                    <th className="p-3 text-center">Absent</th>
                                    <th className="p-3 text-center">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {facultyClasses.map((c, i) => c.attendance && (
                                    <tr key={i}>
                                        <td className="p-3 font-medium">{c.department} - {c.section}</td>
                                        <td className="p-3">{c.subject}</td>
                                        <td className="p-3">{c.day}, {c.time}</td>
                                        <td className="p-3 text-center text-green-600 font-semibold">{c.attendance.present}</td>
                                        <td className="p-3 text-center text-red-600 font-semibold">{c.attendance.absent}</td>
                                        <td className="p-3 text-center font-bold">{c.attendance.present + c.attendance.absent}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            ) : (
                <Card className="p-8 text-center text-gray-500">
                    No class data available to show attendance.
                </Card>
            )}
        </div>
    );
};

const AvailabilityView: FC = () => (
    <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">My Availability</h1>
        <Card className="p-6">
            <p className="text-gray-600">This feature allows you to mark your availability for the week, request leaves, and see your free slots. (UI Placeholder)</p>
        </Card>
    </div>
);

const MaterialsView: FC<{ facultyClasses: any[], currentUser: User, showToast: Function, uploadedMaterials?: ClassMaterial[], setUploadedMaterials?: Function }> = ({ facultyClasses, currentUser, showToast, uploadedMaterials = [], setUploadedMaterials }) => {
    const [selectedSubject, setSelectedSubject] = useState('');
    const [uploadingFile, setUploadingFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Get unique subjects taught by this faculty
    const facultySubjects = useMemo(() => {
        const subjects = new Set<string>();
        facultyClasses.forEach(cls => {
            if (cls.subject && cls.subject !== 'Library' && cls.subject !== 'Sports' && cls.subject !== 'Self-study') {
                subjects.add(cls.subject);
            }
        });
        return Array.from(subjects);
    }, [facultyClasses]);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Check file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                showToast('File size must be less than 10MB', 'error');
                return;
            }
            
            // Check file type
            const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.jpg', '.jpeg', '.png'];
            const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
            if (!allowedTypes.includes(fileExtension)) {
                showToast('File type not supported. Please upload PDF, DOC, PPT, TXT, or image files.', 'error');
                return;
            }

            setUploadingFile(file);
        }
    };

    const handleUpload = async () => {
        if (!uploadingFile || !selectedSubject) {
            showToast('Please select a subject and file to upload', 'warning');
            return;
        }

        setIsUploading(true);
        
        // Simulate upload process
        try {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate upload
            
            // Create new material entry
            const newMaterial: ClassMaterial = {
                id: Date.now().toString(),
                fileName: uploadingFile.name,
                url: `#uploaded-${uploadingFile.name}`,
                uploadedAt: new Date().toLocaleString('en-US', { 
                    year: 'numeric', 
                    month: '2-digit', 
                    day: '2-digit', 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true 
                })
            };

            // Add to shared materials state
            if (setUploadedMaterials) {
                setUploadedMaterials((prev: ClassMaterial[]) => [newMaterial, ...prev]);
            }
            
            showToast(`Successfully uploaded ${uploadingFile.name} for ${selectedSubject}! Students can now download it.`, 'success');
            
            // Reset form
            setUploadingFile(null);
            setSelectedSubject('');
            
            // Reset file input
            const fileInput = document.getElementById('file-upload') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
            
        } catch (error) {
            showToast('Upload failed. Please try again.', 'error');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">
                <FileUploadIcon /> Upload Class Materials
            </h1>

            <Card className="p-8 max-w-2xl mx-auto">
                <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-3xl">
                        📤
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">Upload Teaching Materials</h2>
                    <p className="text-gray-600">Share resources with your students by uploading course materials</p>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Select Subject</label>
                        <Select 
                            id="subject-select" 
                            value={selectedSubject} 
                            onChange={(e) => setSelectedSubject(e.target.value)}
                        >
                            <option value="">-- Choose Subject --</option>
                            {facultySubjects.length > 0 ? (
                                facultySubjects.map(subject => (
                                    <option key={subject} value={subject}>{subject}</option>
                                ))
                            ) : (
                                <>
                                    <option value="General">General Materials</option>
                                    <option value="JAVA">JAVA</option>
                                    <option value="Data Structures">Data Structures</option>
                                    <option value="MLP">MLP</option>
                                    <option value="P&S">P&S</option>
                                    <option value="CCHS">CCHS</option>
                                    <option value="Thermodynamics">Thermodynamics</option>
                                    <option value="Machine Design">Machine Design</option>
                                    <option value="Signals & Systems">Signals & Systems</option>
                                    <option value="Circuit Theory">Circuit Theory</option>
                                </>
                            )}
                        </Select>
                        {facultySubjects.length === 0 && (
                            <p className="text-xs text-blue-600 mt-1">
                                💡 Tip: More subjects will appear once timetables are generated and approved
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Choose File to Upload</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition">
                            <input
                                id="file-upload"
                                type="file"
                                onChange={handleFileSelect}
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                            />
                            <p className="text-sm text-gray-500 mt-2">
                                📎 Supported formats: PDF, DOC, PPT, TXT, Images (Max 10MB)
                            </p>
                        </div>
                    </div>

                    {uploadingFile && (
                        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">📄</span>
                                <div>
                                    <p className="font-semibold text-blue-800">{uploadingFile.name}</p>
                                    <p className="text-sm text-blue-600">
                                        Size: {(uploadingFile.size / 1024 / 1024).toFixed(2)} MB | Subject: {selectedSubject || 'Not selected'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <Button 
                        onClick={handleUpload} 
                        disabled={!uploadingFile || !selectedSubject || isUploading}
                        className="w-full py-4 text-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-indigo-500/30"
                    >
                        {isUploading ? (
                            <>
                                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                                Uploading...
                            </>
                        ) : (
                            <>
                                <FileUploadIcon /> Upload Material
                            </>
                        )}
                    </Button>

                    {/* Quick Info */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-800 mb-2">📋 Upload Guidelines</h3>
                        <ul className="text-sm text-gray-600 space-y-1">
                            <li>• Select the subject before choosing a file</li>
                            <li>• Maximum file size: 10MB</li>
                            <li>• Supported formats: PDF, DOC, PPT, TXT, Images</li>
                            <li>• Files will be available to students immediately after upload</li>
                            {facultySubjects.length === 0 && (
                                <li className="text-blue-600">• 💡 Generate timetables as admin to see your assigned subjects</li>
                            )}
                        </ul>
                    </div>
                </div>
            </Card>
        </div>
    );
};

const AnnouncementsView: FC<{ announcements: Announcement[] }> = ({ announcements }) => {
    const getIcon = (role: UserRole) => {
        switch (role) {
            case 'admin': return <UserShieldIcon />;
            case 'faculty': return <ChalkboardTeacherIcon />;
            default: return <BullhornIcon />;
        }
    };
    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">Notifications</h1>
            <div className="space-y-4">
                {announcements.length > 0 ? (
                    announcements.map(ann => (
                        <Card key={ann.id} className="p-5 flex items-start gap-4 hover:shadow-lg">
                            <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white ${ann.role === 'admin' ? 'bg-indigo-500' : 'bg-teal-500'}`}>
                                {getIcon(ann.role)}
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">{ann.author} <span className="text-xs font-normal text-gray-500 ml-2">({ann.role})</span></p>
                                <p className="text-gray-700 mt-1">{ann.content}</p>
                                <p className="text-xs text-gray-400 mt-2">{ann.timestamp}</p>
                            </div>
                        </Card>
                    ))
                ) : (
                    <Card className="p-8 text-center text-gray-500">
                        No new notifications.
                    </Card>
                )}
            </div>
        </div>
    );
};

const ChangeRequestView: FC<{ facultyClasses: any[], currentUser: User, requests: ChangeRequest[], setRequests: Function, showToast: Function }> = (props) => {
    // ... same as before
    return <div className="animate-fade-in"><p>Change Request UI</p></div>
};


// --- Main Faculty Dashboard Component ---
const FacultyDashboard: FC<{
    currentUser: User, timetables: TimetablesMap, requests: ChangeRequest[], announcements: Announcement[], leaveRequests: LeaveRequest[],
    users: User[],
    setTimetables: Function, setRequests: Function, setAnnouncements: Function, setLeaveRequests: Function, showToast: Function, handleLogout: () => void,
    createTimetableHtml: Function, uploadedMaterials?: ClassMaterial[], setUploadedMaterials?: Function,
}> = (props) => {
    const [activeView, setActiveView] = useState('schedule');
    const facultyDetails = props.currentUser.details as FacultyDetails;

    const facultyClasses = useMemo(() => {
        const classes: any[] = [];
        Object.values(props.timetables).forEach(tt => {
            if (tt.approved) {
                Object.entries(tt.data.schedule).forEach(([day, daySchedule]) => {
                    (daySchedule as any[]).forEach(slot => {
                        if ('faculty' in slot && slot.faculty === facultyDetails.name) {
                            classes.push({ day, ...slot, department: tt.data.department, section: tt.data.section });
                        }
                    });
                });
            }
        });
        return classes;
    }, [props.timetables, facultyDetails.name]);

    const renderView = () => {
        switch (activeView) {
            case 'announcements': return <AnnouncementsView announcements={props.announcements} />;
            case 'requests': return <ChangeRequestView facultyClasses={facultyClasses} currentUser={props.currentUser} requests={props.requests} setRequests={props.setRequests} showToast={props.showToast} />;
            case 'availability': return <AvailabilityView />;
            case 'materials': return <MaterialsView facultyClasses={facultyClasses} currentUser={props.currentUser} showToast={props.showToast} uploadedMaterials={props.uploadedMaterials} setUploadedMaterials={props.setUploadedMaterials} />;
            case 'attendance': return <ClassAttendanceView facultyClasses={facultyClasses} />;
            case 'approval': return <ApprovalQueueView timetables={props.timetables} currentUser={props.currentUser} users={props.users} setTimetables={props.setTimetables} showToast={props.showToast} createTimetableHtml={props.createTimetableHtml} />;
            case 'schedule':
            default: return <ScheduleView facultyClasses={facultyClasses} showToast={props.showToast} />;
        }
    };

    return (
        <DashboardLayout sidebar={<FacultySidebar activeView={activeView} setActiveView={setActiveView} handleLogout={props.handleLogout} currentUser={props.currentUser} />}>
            {renderView()}
        </DashboardLayout>
    );
};

export default FacultyDashboard;