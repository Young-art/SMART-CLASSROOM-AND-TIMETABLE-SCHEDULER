import React, { useState, useMemo, FC } from 'react';
import { User, TimetablesMap, StudentDetails, Announcement, TimeSlot, ClassMaterial, GeneratedTimetable, UserRole } from '../../types';
import { generatePdf } from '../../utils/pdfGenerator';
import { generateExcel } from '../../utils/excelGenerator';
import {
    CalendarWeekIcon, ListIcon, BullhornIcon, SignOutIcon, DownloadIcon, BookOpenIcon, FileExcelIcon, CheckSquareIcon, UserShieldIcon, ChalkboardTeacherIcon,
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

const StudentSidebar: FC<{ activeView: string; setActiveView: (view: string) => void; handleLogout: () => void, currentUser: User }> = ({ activeView, setActiveView, handleLogout, currentUser }) => {
    const studentDetails = currentUser.details as StudentDetails;
    const links = [
        { name: 'Timetable', icon: <CalendarWeekIcon />, view: 'timetable', color: 'from-blue-500 to-indigo-600' },
        { name: 'Study Materials', icon: <DownloadIcon />, view: 'materials', color: 'from-teal-500 to-cyan-600' },
        { name: 'Subjects & Faculty', icon: <BookOpenIcon />, view: 'subjects', color: 'from-green-500 to-emerald-600' },
        { name: 'My Attendance', icon: <CheckSquareIcon />, view: 'attendance', color: 'from-purple-500 to-pink-600' },
        { name: 'Notifications', icon: <BullhornIcon />, view: 'announcements', color: 'from-orange-500 to-red-600' },
        { name: 'All Credentials', icon: <ListIcon />, view: 'credentials', color: 'from-cyan-500 to-blue-600' },
    ];
    return (
        <div className="bg-gradient-to-br from-indigo-900 via-blue-800 to-indigo-900 rounded-2xl p-6 text-white/90 h-full flex flex-col shadow-2xl border border-indigo-700/50">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">Student Center</h2>
                <p className="text-indigo-200 text-sm font-medium">{currentUser.fullName}</p>
                <p className="text-indigo-300 text-xs">{studentDetails.department}</p>
                <div className="w-12 h-1 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full mt-2"></div>
            </div>
            <nav className="flex-1 space-y-3">
                {links.map(link => (
                    <a href="#" key={link.name} onClick={(e) => { e.preventDefault(); setActiveView(link.view); }}
                        className={`group flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 ${activeView === link.view
                            ? `bg-gradient-to-r ${link.color} shadow-lg shadow-indigo-500/25 text-white font-semibold`
                            : 'hover:bg-indigo-700/50 text-indigo-300 hover:text-white'
                            }`}>
                        <div className={`p-2 rounded-lg ${activeView === link.view ? 'bg-white/20' : 'bg-indigo-700/50 group-hover:bg-indigo-600/50'}`}>
                            {link.icon}
                        </div>
                        <span className="font-medium">{link.name}</span>
                        {activeView === link.view && <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>}
                    </a>
                ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-indigo-700/50">
                <Button onClick={handleLogout} className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 w-full shadow-lg hover:shadow-red-500/25 transition-all duration-300">
                    <SignOutIcon /> Logout
                </Button>
            </div>
        </div>
    );
};

// --- Student Views ---
const TimetableView: FC<{ timetableHtml: string | null, studentDetails: StudentDetails, timetableData: GeneratedTimetable | null, generatePdf: Function, generateExcel: Function }> = ({ timetableHtml, studentDetails, timetableData, generatePdf, generateExcel }) => {

    const handleDownloadPdf = () => {
        generatePdf('timetable-to-print', `Timetable-${studentDetails.department}`);
    };
    const handleDownloadExcel = () => {
        if (timetableData) {
            generateExcel(timetableData, `Timetable-${studentDetails.department}`);
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">My Timetable</h1>
                {timetableHtml && (
                    <div className="flex gap-2">
                        <Button onClick={handleDownloadPdf} className="bg-gradient-to-r from-red-500 to-orange-500"><DownloadIcon /> Download PDF</Button>
                        <Button onClick={handleDownloadExcel} className="bg-gradient-to-r from-green-500 to-teal-500"><FileExcelIcon /> Download Excel</Button>
                    </div>
                )}
            </div>
            {timetableHtml ? (
                <div dangerouslySetInnerHTML={{ __html: timetableHtml }} />
            ) : (
                <EmptyState
                    icon={<CalendarWeekIcon />}
                    title="No Timetable Available"
                    message={`An approved timetable for your section isn't ready yet. Please check back later.`}
                />
            )}
        </div>
    );
};

const SubjectListView: FC<{ timetableData: GeneratedTimetable | null }> = ({ timetableData }) => {
    const subjects = useMemo(() => {
        if (!timetableData) return [];
        const subjectMap = new Map<string, string>(); // Map<SubjectName, FacultyName>

        Object.values(timetableData.schedule).forEach((day) => {
            day.forEach((slot) => {
                if ('subject' in slot && slot.subject && slot.faculty) {
                    if (slot.subject !== 'Free Slot' && slot.subject !== 'Yoga' && !subjectMap.has(slot.subject)) {
                        subjectMap.set(slot.subject, slot.faculty);
                    }
                }
            });
        });

        return Array.from(subjectMap, ([name, faculty]) => ({ name, faculty }));
    }, [timetableData]);

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">Subjects & Faculty</h1>
            {subjects.length > 0 ? (
                <Card className="p-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600 font-semibold">
                                <tr>
                                    <th className="p-3">Subject Name</th>
                                    <th className="p-3">Assigned Faculty</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {subjects.map((subject, index) => (
                                    <tr key={index}>
                                        <td className="p-3 font-medium">{subject.name}</td>
                                        <td className="p-3">{subject.faculty}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            ) : (
                <Card className="p-8 text-center text-gray-500">
                    Subject information is not available in the current timetable.
                </Card>
            )}
        </div>
    );
};

const AttendanceView: FC<{ timetableData: GeneratedTimetable | null }> = ({ timetableData }) => {
    const attendanceBySubject = useMemo(() => {
        if (!timetableData) return new Map();
        const subjectData = new Map<string, { present: number; absent: number; total: number; classes: number }>();

        Object.values(timetableData.schedule).forEach(daySchedule => {
            daySchedule.forEach(slot => {
                if ('subject' in slot && slot.attendance) {
                    const { subject, attendance } = slot;
                    if (subject === 'Free Slot' || subject === 'Yoga') return;

                    const current = subjectData.get(subject) || { present: 0, absent: 0, total: 0, classes: 0 };
                    current.present += attendance.present; // This is class attendance, simplified for student demo
                    current.absent += attendance.absent;
                    current.total += attendance.present + attendance.absent;
                    current.classes += 1;
                    subjectData.set(subject, current);
                }
            });
        });

        return subjectData;
    }, [timetableData]);

    const ProgressBar: FC<{ percentage: number }> = ({ percentage }) => (
        <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-gradient-to-r from-green-400 to-blue-500 h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
        </div>
    );

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">My Attendance Summary</h1>
            {attendanceBySubject.size > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from(attendanceBySubject.entries()).map(([subject, data]) => {
                        const percentage = data.total > 0 ? Math.round(((data.present) / data.total) * 100) : 0;
                        return (
                            <Card key={subject} className="p-6 hover:shadow-xl hover:-translate-y-2">
                                <h3 className="font-bold text-lg text-gray-800">{subject}</h3>
                                <p className="text-gray-500 text-sm mb-4">Total Classes Held: {data.classes}</p>
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-sm font-medium text-gray-700">Attendance</span>
                                    <span className={`font-bold text-lg ${percentage >= 75 ? 'text-green-600' : 'text-red-600'}`}>{percentage}%</span>
                                </div>
                                <ProgressBar percentage={percentage} />
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card className="p-8 text-center text-gray-500">
                    No attendance data is available for your timetable yet.
                </Card>
            )}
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
    }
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

const StudyMaterialsView: FC<{ studentDetails: StudentDetails, showToast: Function, uploadedMaterials?: ClassMaterial[] }> = ({ studentDetails, showToast, uploadedMaterials = [] }) => {
    // Only show materials that have been uploaded by faculty
    const [materials] = useState<ClassMaterial[]>(uploadedMaterials);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('All');
    const [previewMaterial, setPreviewMaterial] = useState<ClassMaterial | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    // Filter materials based on search and subject
    const filteredMaterials = materials.filter(material => {
        const matchesSearch = material.fileName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSubject = selectedSubject === 'All' || material.fileName.toLowerCase().includes(selectedSubject.toLowerCase());
        return matchesSearch && matchesSubject;
    });

    const subjects = ['All', 'Java', 'Data Structures', 'MLP', 'P&S', 'CCHS', 'Database'];

    const getFileIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf': return '📄';
            case 'doc':
            case 'docx': return '📝';
            case 'ppt':
            case 'pptx': return '📊';
            case 'jpg':
            case 'jpeg':
            case 'png': return '🖼️';
            case 'txt': return '📋';
            default: return '📎';
        }
    };

    const getFileSize = () => {
        return (Math.random() * 5 + 0.5).toFixed(1) + ' MB';
    };

    const handleDownload = (material: ClassMaterial) => {
        try {
            const extension = material.fileName.split('.').pop()?.toLowerCase();
            let content = '';
            let mimeType = '';

            // Generate appropriate content based on file type
            switch (extension) {
                case 'txt':
                    content = generateTextContent(material.fileName);
                    mimeType = 'text/plain';
                    break;
                case 'pdf':
                    // For PDF, we'll create a simple text file with PDF-like content
                    content = generatePDFContent(material.fileName);
                    mimeType = 'text/plain';
                    break;
                case 'doc':
                case 'docx':
                    content = generateDocContent(material.fileName);
                    mimeType = 'text/plain';
                    break;
                case 'ppt':
                case 'pptx':
                    content = generatePPTContent(material.fileName);
                    mimeType = 'text/plain';
                    break;
                default:
                    content = generateGenericContent(material.fileName);
                    mimeType = 'text/plain';
            }

            // Create and download the file
            const blob = new Blob([content], { type: mimeType });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = material.fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            showToast(`Successfully downloaded ${material.fileName}!`, 'success');
        } catch (error) {
            showToast('Download failed. Please try again.', 'error');
        }
    };

    // Content generators for different file types
    const generateTextContent = (fileName: string) => {
        const subject = fileName.split('_')[0] || 'Programming';
        return '# ' + subject + ' Course Notes\n\n' +
            '## Overview\n' +
            'This document contains comprehensive notes for ' + subject + ' course.\n\n' +
            '## Key Topics Covered:\n' +
            '1. Introduction to ' + subject + '\n' +
            '2. Basic Concepts and Fundamentals\n' +
            '3. Advanced Topics and Applications\n' +
            '4. Practical Examples and Exercises\n' +
            '5. Best Practices and Guidelines\n\n' +
            '## Chapter 1: Introduction\n' +
            subject + ' is an essential topic in computer science and engineering.\n' +
            'Understanding the core principles is crucial for building strong foundations.\n\n' +
            '## Chapter 2: Basic Concepts\n' +
            '- Fundamental principles\n' +
            '- Core methodologies\n' +
            '- Essential terminology\n' +
            '- Basic implementation techniques\n\n' +
            '## Chapter 3: Advanced Topics\n' +
            '- Complex algorithms and data structures\n' +
            '- Optimization techniques\n' +
            '- Performance considerations\n' +
            '- Real-world applications\n\n' +
            '## Practice Exercises:\n' +
            '1. Implement basic ' + subject.toLowerCase() + ' operations\n' +
            '2. Solve algorithmic problems\n' +
            '3. Design efficient solutions\n' +
            '4. Analyze time and space complexity\n\n' +
            '## Additional Resources:\n' +
            '- Reference textbooks\n' +
            '- Online tutorials\n' +
            '- Practice platforms\n' +
            '- Community forums\n\n' +
            '## Notes:\n' +
            'This is a sample document generated for demonstration purposes.\n' +
            'In a real application, this would contain actual course content.\n\n' +
            '---\n' +
            'Generated on: ' + new Date().toLocaleString() + '\n' +
            'Course: ' + subject + '\n' +
            'Department: Computer Science & Engineering';
    };

    const generatePDFContent = (fileName: string) => {
        const subject = fileName.replace('.pdf', '').replace(/_/g, ' ');
        return 'PDF DOCUMENT: ' + subject + '\n\n' +
            'TABLE OF CONTENTS\n' +
            '==================\n' +
            '1. Introduction ............................ 3\n' +
            '2. Theoretical Background .................. 7\n' +
            '3. Methodology ............................ 12\n' +
            '4. Implementation ......................... 18\n' +
            '5. Results and Analysis ................... 24\n' +
            '6. Conclusion ............................ 30\n' +
            '7. References ............................ 32\n\n' +
            'CHAPTER 1: INTRODUCTION\n' +
            '=======================\n\n' +
            'This document provides comprehensive coverage of ' + subject + '.\n' +
            'The material is designed for undergraduate students in Computer Science\n' +
            'and Engineering programs.\n\n' +
            'Learning Objectives:\n' +
            '• Understand fundamental concepts\n' +
            '• Apply theoretical knowledge to practical problems\n' +
            '• Develop problem-solving skills\n' +
            '• Master implementation techniques\n\n' +
            'Prerequisites:\n' +
            '- Basic programming knowledge\n' +
            '- Mathematical foundations\n' +
            '- Data structures understanding\n\n' +
            'CHAPTER 2: THEORETICAL BACKGROUND\n' +
            '=================================\n\n' +
            'The theoretical foundation of ' + subject + ' encompasses several key areas:\n\n' +
            '2.1 Core Principles\n' +
            'The fundamental principles that govern ' + subject + ' include:\n' +
            '- Principle 1: Systematic approach to problem solving\n' +
            '- Principle 2: Efficient resource utilization\n' +
            '- Principle 3: Scalable solution design\n\n' +
            '2.2 Mathematical Foundations\n' +
            'Mathematical concepts essential for understanding:\n' +
            '- Algorithm analysis\n' +
            '- Complexity theory\n' +
            '- Optimization methods\n\n' +
            'CHAPTER 3: METHODOLOGY\n' +
            '=====================\n\n' +
            'This chapter outlines the systematic approach to implementing\n' +
            subject + ' concepts in practical scenarios.\n\n' +
            '3.1 Design Process\n' +
            'Step-by-step methodology for solution development:\n' +
            '1. Problem analysis and requirements gathering\n' +
            '2. Solution design and architecture planning\n' +
            '3. Implementation strategy formulation\n' +
            '4. Testing and validation procedures\n\n' +
            '---\n' +
            'Note: This is a sample PDF content generated for demonstration.\n' +
            'Actual PDF files would contain formatted text, images, and proper layout.\n\n' +
            'Document generated: ' + new Date().toLocaleString();
    };

    const generateDocContent = (fileName: string) => {
        const subject = fileName.replace(/\.(doc|docx)$/, '').replace(/_/g, ' ');
        return 'ASSIGNMENT: ' + subject + '\n\n' +
            'Course: Computer Science & Engineering\n' +
            'Instructor: Faculty Name\n' +
            'Due Date: ' + new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString() + '\n\n' +
            'ASSIGNMENT OVERVIEW\n' +
            '===================\n\n' +
            'This assignment focuses on ' + subject + ' and requires students to demonstrate\n' +
            'their understanding through practical implementation and theoretical analysis.\n\n' +
            'OBJECTIVES\n' +
            '==========\n' +
            'Upon completion of this assignment, students will be able to:\n' +
            '1. Implement core algorithms\n' +
            '2. Analyze computational complexity\n' +
            '3. Design efficient solutions\n' +
            '4. Document and present their work\n\n' +
            'REQUIREMENTS\n' +
            '============\n\n' +
            'Part A: Theoretical Analysis (40 points)\n' +
            '- Provide detailed explanation of key concepts\n' +
            '- Compare different approaches and methodologies\n' +
            '- Discuss advantages and limitations\n\n' +
            'Part B: Implementation (50 points)\n' +
            '- Implement the required algorithms\n' +
            '- Ensure code is well-documented and follows best practices\n' +
            '- Include test cases and validation\n\n' +
            'Part C: Report (10 points)\n' +
            '- Submit a comprehensive report (5-10 pages)\n' +
            '- Include code documentation\n' +
            '- Provide analysis of results\n\n' +
            'SUBMISSION GUIDELINES\n' +
            '====================\n' +
            '- Submit all files in a single ZIP archive\n' +
            '- Name the archive: StudentID_Assignment.zip\n' +
            '- Include source code, documentation, and report\n' +
            '- Ensure all files are properly named and organized\n\n' +
            'GRADING CRITERIA\n' +
            '================\n' +
            '- Correctness of implementation: 30%\n' +
            '- Code quality and documentation: 25%\n' +
            '- Theoretical understanding: 25%\n' +
            '- Report quality and presentation: 20%\n\n' +
            'RESOURCES\n' +
            '=========\n' +
            '- Course textbook chapters 5-8\n' +
            '- Online documentation and tutorials\n' +
            '- Sample code provided in class\n' +
            '- Office hours: Tuesdays and Thursdays 2-4 PM\n\n' +
            'ACADEMIC INTEGRITY\n' +
            '==================\n' +
            'This is an individual assignment. Collaboration is not permitted.\n' +
            'All work must be original. Proper citations required for any references.\n\n' +
            '---\n' +
            'Assignment created: ' + new Date().toLocaleString() + '\n' +
            'Good luck with your assignment!';
    };

    const generatePPTContent = (fileName: string) => {
        const subject = fileName.replace(/\.(ppt|pptx)$/, '').replace(/_/g, ' ');
        return 'PRESENTATION: ' + subject + '\n\n' +
            'SLIDE 1: TITLE SLIDE\n' +
            '====================\n' +
            subject + '\n' +
            'Computer Science & Engineering\n' +
            'Presented by: Faculty Name\n' +
            'Date: ' + new Date().toLocaleDateString() + '\n\n' +
            'SLIDE 2: AGENDA\n' +
            '===============\n' +
            '• Introduction and Overview\n' +
            '• Key Concepts and Definitions\n' +
            '• Theoretical Background\n' +
            '• Practical Applications\n' +
            '• Implementation Examples\n' +
            '• Case Studies\n' +
            '• Summary and Conclusions\n' +
            '• Q&A Session\n\n' +
            'SLIDE 3: INTRODUCTION\n' +
            '=====================\n' +
            'What is ' + subject + '?\n' +
            '• Definition and scope\n' +
            '• Importance in computer science\n' +
            '• Real-world applications\n' +
            '• Current trends and developments\n\n' +
            'SLIDE 4: KEY CONCEPTS\n' +
            '=====================\n' +
            'Fundamental Concepts:\n' +
            '1. Core Principles\n' +
            '   - Systematic approach\n' +
            '   - Efficiency considerations\n' +
            '   - Scalability factors\n\n' +
            '2. Essential Components\n' +
            '   - Data structures\n' +
            '   - Algorithms\n' +
            '   - Design patterns\n\n' +
            'SLIDE 5: THEORETICAL BACKGROUND\n' +
            '===============================\n' +
            'Mathematical Foundations:\n' +
            '• Complexity Analysis\n' +
            '  - Time complexity: O(n), O(log n), O(n²)\n' +
            '  - Space complexity considerations\n' +
            '  - Best, average, and worst cases\n\n' +
            '• Algorithmic Paradigms\n' +
            '  - Divide and conquer\n' +
            '  - Dynamic programming\n' +
            '  - Greedy algorithms\n\n' +
            'SLIDE 6: PRACTICAL APPLICATIONS\n' +
            '===============================\n' +
            'Real-world Usage:\n' +
            '• Software Development\n' +
            '• System Design\n' +
            '• Database Management\n' +
            '• Network Protocols\n' +
            '• Machine Learning\n' +
            '• Web Applications\n\n' +
            'SLIDE 7: IMPLEMENTATION EXAMPLE\n' +
            '===============================\n' +
            'Code Example:\n' +
            'function example() {\n' +
            '    let result = [];\n' +
            '    for (let i = 0; i < 10; i++) {\n' +
            '        result.push(i * 2);\n' +
            '    }\n' +
            '    return result;\n' +
            '}\n\n' +
            'SLIDE 8: CASE STUDY\n' +
            '===================\n' +
            'Industry Example:\n' +
            '• Company: Tech Corporation\n' +
            '• Problem: Scalability issues\n' +
            '• Solution: Applied programming principles\n' +
            '• Results: 300% performance improvement\n' +
            '• Lessons learned: Importance of proper design\n\n' +
            'SLIDE 9: SUMMARY\n' +
            '================\n' +
            'Key Takeaways:\n' +
            '✓ Programming is essential for modern computing\n' +
            '✓ Proper understanding improves solution quality\n' +
            '✓ Practical application requires theoretical knowledge\n' +
            '✓ Continuous learning is important\n\n' +
            'SLIDE 10: QUESTIONS & DISCUSSION\n' +
            '================================\n' +
            'Thank you for your attention!\n\n' +
            'Questions?\n' +
            '• Email: faculty@college.edu\n' +
            '• Office Hours: Mon/Wed 2-4 PM\n' +
            '• Course Website: course.college.edu\n\n' +
            'Next Class: Advanced Topics\n\n' +
            '---\n' +
            'Presentation notes generated: ' + new Date().toLocaleString() + '\n' +
            'Total slides: 10\n' +
            'Duration: Approximately 45 minutes';
    };

    const generateGenericContent = (fileName: string) => {
        return 'STUDY MATERIAL: ' + fileName + '\n\n' +
            'This is a sample study material file generated for demonstration purposes.\n\n' +
            'File Information:\n' +
            '- Name: ' + fileName + '\n' +
            '- Generated: ' + new Date().toLocaleString() + '\n' +
            '- Type: Educational Content\n' +
            '- Department: Computer Science & Engineering\n\n' +
            'Content Overview:\n' +
            'This file contains course-related materials that would typically include:\n' +
            '• Lecture notes and explanations\n' +
            '• Code examples and implementations\n' +
            '• Practice problems and solutions\n' +
            '• Reference materials and links\n' +
            '• Assignment guidelines and rubrics\n\n' +
            'In a real educational environment, this file would contain:\n' +
            '- Actual course content created by instructors\n' +
            '- Detailed explanations of concepts\n' +
            '- Visual aids and diagrams\n' +
            '- Interactive examples\n' +
            '- Assessment materials\n\n' +
            'Note: This is a demonstration file created to show the download functionality.\n' +
            'Actual course materials would be provided by your instructors and contain\n' +
            'real educational content relevant to your studies.\n\n' +
            'For questions about course materials, please contact:\n' +
            '- Your course instructor\n' +
            '- Teaching assistants\n' +
            '- Academic support services\n\n' +
            '---\n' +
            'Sample content generated for: ' + fileName + '\n' +
            'Download completed successfully!';
    };

    const handlePreview = (material: ClassMaterial) => {
        setPreviewMaterial(material);
        setShowPreview(true);
    };

    const closePreview = () => {
        setShowPreview(false);
        setPreviewMaterial(null);
    };

    const getPreviewContent = (material: ClassMaterial) => {
        const extension = material.fileName.split('.').pop()?.toLowerCase();

        switch (extension) {
            case 'pdf':
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">📄</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">PDF Document</h3>
                            <p className="text-gray-600 mb-4">{material.fileName}</p>
                            <p className="text-sm text-gray-500">PDF preview would be displayed here in a real application</p>
                            <div className="mt-4 p-4 bg-white rounded border text-left text-sm">
                                <p className="font-semibold mb-2">Sample Content Preview:</p>
                                <p>This is a sample PDF document containing course materials...</p>
                                <p>• Chapter 1: Introduction</p>
                                <p>• Chapter 2: Basic Concepts</p>
                                <p>• Chapter 3: Advanced Topics</p>
                                <p className="mt-2 text-gray-500">...and more content</p>
                            </div>
                        </div>
                    </div>
                );

            case 'doc':
            case 'docx':
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">📝</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Word Document</h3>
                            <p className="text-gray-600 mb-4">{material.fileName}</p>
                            <div className="mt-4 p-4 bg-white rounded border text-left max-w-md">
                                <h4 className="font-bold mb-2">Assignment Guidelines</h4>
                                <p className="text-sm mb-2">Due Date: Next Friday</p>
                                <p className="text-sm mb-2">Instructions:</p>
                                <ul className="text-sm list-disc list-inside space-y-1">
                                    <li>Complete all exercises</li>
                                    <li>Submit in PDF format</li>
                                    <li>Include proper documentation</li>
                                    <li>Follow coding standards</li>
                                </ul>
                                <p className="text-xs text-gray-500 mt-2">Document preview simulation</p>
                            </div>
                        </div>
                    </div>
                );

            case 'ppt':
            case 'pptx':
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">📊</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">PowerPoint Presentation</h3>
                            <p className="text-gray-600 mb-4">{material.fileName}</p>
                            <div className="grid grid-cols-2 gap-2 max-w-md">
                                <div className="bg-white p-3 rounded border text-xs">
                                    <div className="bg-blue-100 h-16 rounded mb-2 flex items-center justify-center">
                                        <span className="text-blue-600 font-semibold">Slide 1</span>
                                    </div>
                                    <p>Introduction</p>
                                </div>
                                <div className="bg-white p-3 rounded border text-xs">
                                    <div className="bg-green-100 h-16 rounded mb-2 flex items-center justify-center">
                                        <span className="text-green-600 font-semibold">Slide 2</span>
                                    </div>
                                    <p>Key Concepts</p>
                                </div>
                                <div className="bg-white p-3 rounded border text-xs">
                                    <div className="bg-purple-100 h-16 rounded mb-2 flex items-center justify-center">
                                        <span className="text-purple-600 font-semibold">Slide 3</span>
                                    </div>
                                    <p>Examples</p>
                                </div>
                                <div className="bg-white p-3 rounded border text-xs">
                                    <div className="bg-orange-100 h-16 rounded mb-2 flex items-center justify-center">
                                        <span className="text-orange-600 font-semibold">Slide 4</span>
                                    </div>
                                    <p>Summary</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'txt':
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg p-4">
                        <div className="bg-white h-full rounded border p-4 font-mono text-sm overflow-auto">
                            <div className="text-gray-600 mb-4">📋 {material.fileName}</div>
                            <div className="text-gray-800">
                                <p># Course Notes</p>
                                <p></p>
                                <p>## Topic: {material.fileName.split('_')[0] || 'Programming'}</p>
                                <p></p>
                                <p>### Key Points:</p>
                                <p>1. Understanding basic concepts</p>
                                <p>2. Practical implementation</p>
                                <p>3. Best practices</p>
                                <p>4. Common pitfalls to avoid</p>
                                <p></p>
                                <p>### Examples:</p>
                                <p>```</p>
                                <p>// Sample code would be here</p>
                                <p>function example() {`{`}</p>
                                <p>    return "Hello World";</p>
                                <p>{`}`}</p>
                                <p>```</p>
                                <p></p>
                                <p>### Additional Resources:</p>
                                <p>- Reference links</p>
                                <p>- Practice exercises</p>
                                <p>- Further reading</p>
                            </div>
                        </div>
                    </div>
                );

            case 'jpg':
            case 'jpeg':
            case 'png':
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">🖼️</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Image File</h3>
                            <p className="text-gray-600 mb-4">{material.fileName}</p>
                            <div className="bg-white p-4 rounded border max-w-sm">
                                <div className="bg-gradient-to-br from-blue-100 to-purple-100 h-48 rounded flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-4xl mb-2">📊</div>
                                        <p className="text-sm text-gray-600">Diagram Preview</p>
                                        <p className="text-xs text-gray-500">Algorithm Flowchart</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-2 text-center">Image preview simulation</p>
                            </div>
                        </div>
                    </div>
                );

            default:
                return (
                    <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">📎</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">File Preview</h3>
                            <p className="text-gray-600 mb-4">{material.fileName}</p>
                            <p className="text-sm text-gray-500">Preview not available for this file type</p>
                            <p className="text-xs text-gray-400 mt-2">Download the file to view its contents</p>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">
                <DownloadIcon /> Study Materials
            </h1>

            {/* Search and Filter Section */}
            <Card className="p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-600 mb-2">Search Materials</label>
                        <input
                            type="text"
                            placeholder="Search by filename..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                        />
                    </div>
                    <div className="md:w-48">
                        <label className="block text-sm font-medium text-gray-600 mb-2">Filter by Subject</label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-white rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                        >
                            {subjects.map(subject => (
                                <option key={subject} value={subject}>{subject}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Card>

            {/* Materials Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMaterials.length > 0 ? (
                    filteredMaterials.map(material => (
                        <Card key={material.id} className="p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                            <div className="flex items-start gap-4">
                                <div className="text-4xl">{getFileIcon(material.fileName)}</div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-800 mb-2 truncate" title={material.fileName}>
                                        {material.fileName}
                                    </h3>
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p>📅 {material.uploadedAt}</p>
                                        <p>📦 {getFileSize()}</p>
                                        <p>🏫 {studentDetails.department.split(' ')[0]}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex gap-2">
                                <button
                                    onClick={() => handleDownload(material)}
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm font-semibold"
                                >
                                    <DownloadIcon /> Download
                                </button>
                                <button
                                    onClick={() => handlePreview(material)}
                                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-300"
                                    title="Preview"
                                >
                                    👁️
                                </button>
                            </div>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full">
                        <Card className="p-12 text-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-4xl text-gray-400 mx-auto mb-4">
                                🔍
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">No materials found</h3>
                            <p className="text-gray-500">
                                {searchTerm || selectedSubject !== 'All'
                                    ? 'Try adjusting your search or filter criteria'
                                    : 'No study materials are available yet'
                                }
                            </p>
                        </Card>
                    </div>
                )}
            </div>

            {/* Quick Stats */}
            <Card className="p-6 mt-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">📊 Materials Overview</h2>
                <div className="grid md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{materials.length}</p>
                        <p className="text-sm text-blue-800">Total Materials</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{materials.filter(m => m.fileName.includes('.pdf')).length}</p>
                        <p className="text-sm text-green-800">PDF Documents</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">{materials.filter(m => m.fileName.includes('.ppt')).length}</p>
                        <p className="text-sm text-purple-800">Presentations</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <p className="text-2xl font-bold text-orange-600">{filteredMaterials.length}</p>
                        <p className="text-sm text-orange-800">Filtered Results</p>
                    </div>
                </div>
            </Card>

            {/* Download Tips */}
            <Card className="p-6 mt-6 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200">
                <h3 className="text-lg font-semibold text-indigo-800 mb-3">💡 Download Tips</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-indigo-700">
                    <div>
                        <h4 className="font-semibold mb-2">For Better Organization:</h4>
                        <ul className="list-disc list-inside space-y-1">
                            <li>Create subject-wise folders on your device</li>
                            <li>Rename files with date for easy sorting</li>
                            <li>Keep a backup of important materials</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2">Study Effectively:</h4>
                        <ul className="list-disc list-inside space-y-1">
                            <li>Download materials before exams</li>
                            <li>Use preview to check content first</li>
                            <li>Check for updates regularly</li>
                        </ul>
                    </div>
                </div>
            </Card>

            {/* Preview Modal */}
            {showPreview && previewMaterial && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-800">File Preview</h2>
                                <p className="text-sm text-gray-600">{previewMaterial.fileName}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleDownload(previewMaterial)}
                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 flex items-center gap-2"
                                >
                                    <DownloadIcon /> Download
                                </button>
                                <button
                                    onClick={closePreview}
                                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all duration-300"
                                >
                                    ✕ Close
                                </button>
                            </div>
                        </div>
                        <div className="p-6">
                            {getPreviewContent(previewMaterial)}
                        </div>
                        <div className="p-4 bg-gray-50 border-t text-center text-sm text-gray-600">
                            <p>📅 Uploaded: {previewMaterial.uploadedAt} | 🏫 Department: {studentDetails.department.split(' ')[0]}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const CredentialsView: FC = () => {
    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">
                <ListIcon /> All Department Credentials
            </h1>
            <div className="mb-6">
                <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                    <h2 className="text-xl font-semibold text-blue-800 mb-4">Quick Access to All Department Logins</h2>
                    <p className="text-blue-700 mb-4">
                        Use these credentials to test different department timetables. Each student can only see their own department's timetable when logged in.
                    </p>
                </Card>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Admin */}
                <Card className="p-6 border-l-4 border-indigo-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white">
                            <UserShieldIcon />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">Administrator</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Username:</strong> <code className="bg-gray-100 px-2 py-1 rounded">admin</code></p>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">admin</code></p>
                        <p className="text-gray-600 text-xs mt-2">Can generate and manage all timetables</p>
                    </div>
                </Card>

                {/* CSE Students */}
                <Card className="p-6 border-l-4 border-blue-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            CSE
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">CSE Students</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Usernames:</strong></p>
                        <div className="flex flex-wrap gap-1 mb-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">cse1</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">cse2</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">cse3</code>
                        </div>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">cse123</code></p>
                        <p className="text-gray-600 text-xs mt-2">Computer Science & Engineering</p>
                    </div>
                </Card>

                {/* ME Students */}
                <Card className="p-6 border-l-4 border-green-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            ME
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">ME Students</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Usernames:</strong></p>
                        <div className="flex flex-wrap gap-1 mb-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">me1</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">me2</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">me3</code>
                        </div>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">me123</code></p>
                        <p className="text-gray-600 text-xs mt-2">Mechanical Engineering</p>
                    </div>
                </Card>

                {/* ECE Students */}
                <Card className="p-6 border-l-4 border-purple-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            ECE
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">ECE Students</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Usernames:</strong></p>
                        <div className="flex flex-wrap gap-1 mb-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ece1</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ece2</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ece3</code>
                        </div>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">ece123</code></p>
                        <p className="text-gray-600 text-xs mt-2">Electronics & Communication Engineering</p>
                    </div>
                </Card>

                {/* EE Students */}
                <Card className="p-6 border-l-4 border-yellow-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            EE
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">EE Students</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Usernames:</strong></p>
                        <div className="flex flex-wrap gap-1 mb-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ee1</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ee2</code>
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">ee3</code>
                        </div>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">ee123</code></p>
                        <p className="text-gray-600 text-xs mt-2">Electrical Engineering</p>
                    </div>
                </Card>

                {/* Faculty */}
                <Card className="p-6 border-l-4 border-teal-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-teal-500 rounded-full flex items-center justify-center text-white">
                            <ChalkboardTeacherIcon />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">Faculty</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Examples:</strong></p>
                        <div className="space-y-1">
                            <p><code className="bg-gray-100 px-2 py-1 rounded text-xs">anuradha</code> (CSE)</p>
                            <p><code className="bg-gray-100 px-2 py-1 rounded text-xs">prakash</code> (ME)</p>
                            <p><code className="bg-gray-100 px-2 py-1 rounded text-xs">kiran</code> (ECE)</p>
                            <p><code className="bg-gray-100 px-2 py-1 rounded text-xs">lakshmi</code> (EE)</p>
                        </div>
                        <p><strong>Password:</strong> <code className="bg-gray-100 px-2 py-1 rounded">pass123</code></p>
                        <p className="text-gray-600 text-xs mt-2">All faculty use same password</p>
                    </div>
                </Card>
            </div>

            <div className="mt-8">
                <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                    <h3 className="text-lg font-semibold text-green-800 mb-3">🚀 Quick Testing Guide</h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm text-green-700">
                        <div>
                            <h4 className="font-semibold mb-2">For Students:</h4>
                            <ol className="list-decimal list-inside space-y-1">
                                <li>Logout from current account</li>
                                <li>Login with any department credentials</li>
                                <li>View that department's timetable</li>
                                <li>Test different departments to compare</li>
                            </ol>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">For Admin Testing:</h4>
                            <ol className="list-decimal list-inside space-y-1">
                                <li>Login as admin</li>
                                <li>Generate timetables for all departments</li>
                                <li>Approve all generated timetables</li>
                                <li>Test student logins to verify</li>
                            </ol>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};


// --- Main Student Dashboard Component ---
const StudentDashboard: FC<{
    currentUser: User, timetables: TimetablesMap, announcements: Announcement[],
    handleLogout: () => void, createTimetableHtml: Function, generatePdf: Function, generateExcel: Function,
    showToast?: Function, uploadedMaterials?: ClassMaterial[],
}> = (props) => {
    const [activeView, setActiveView] = useState('timetable');
    const studentDetails = props.currentUser.details as StudentDetails;
    const currentDay = useMemo(() => new Date().toLocaleString('en-US', { weekday: 'long' }), []);


    const timetableEntry = useMemo(() => {
        const key = `${studentDetails.department}-${studentDetails.section}`;
        const entry = props.timetables[key];
        if (entry && entry.approved) {
            return {
                ...entry,
                html: props.createTimetableHtml(entry.data, 'student', { day: currentDay })
            };
        }
        return null;
    }, [props.timetables, studentDetails, props.createTimetableHtml, currentDay]);

    const renderView = () => {
        const timetableData = timetableEntry?.data || null;
        switch (activeView) {
            case 'subjects': return <SubjectListView timetableData={timetableData} />;
            case 'attendance': return <AttendanceView timetableData={timetableData} />;
            case 'announcements': return <AnnouncementsView announcements={props.announcements} />;
            case 'materials': return <StudyMaterialsView studentDetails={studentDetails} showToast={props.showToast || (() => { })} uploadedMaterials={props.uploadedMaterials} />;
            case 'credentials': return <CredentialsView />;
            case 'timetable':
            default: return <TimetableView timetableHtml={timetableEntry?.html || null} studentDetails={studentDetails} timetableData={timetableData} generatePdf={props.generatePdf} generateExcel={props.generateExcel} />;
        }
    };

    return (
        <DashboardLayout sidebar={<StudentSidebar activeView={activeView} setActiveView={setActiveView} handleLogout={props.handleLogout} currentUser={props.currentUser} />}>
            {renderView()}
        </DashboardLayout>
    );
};

export default StudentDashboard;