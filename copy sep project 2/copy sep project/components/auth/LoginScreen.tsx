import React, { useState, FC } from 'react';
import { User, UserRole } from '../../types';
import {
  GraduationCapIcon, UserShieldIcon, UserGraduateIcon, ChalkboardTeacherIcon, SignInIcon, ArrowRightIcon
} from '../icons';

// --- Reusable Internal Components ---
const Card: FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`bg-white rounded-xl shadow-md transition-all duration-300 ${className}`}>
    {children}
  </div>
);

const Button: FC<{ onClick?: () => void; children: React.ReactNode; className?: string; type?: "button" | "submit" | "reset"; disabled?: boolean }> = ({ children, onClick, className, type = "button", disabled }) => (
  <button onClick={onClick} type={type} disabled={disabled} className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-lg ${className}`}>
    {children}
  </button>
);

const Input: FC<{ id: string; type?: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean }> = (props) => (
  <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" />
);


// --- Login Flow Components ---
type CollegeConfig = { [key: string]: string[] };

const FacultyLoginDetails: FC<{user: User, setCurrentUser: (user: User) => void}> = ({ user, setCurrentUser }) => {
    const handleContinue = () => {
        // In this version, name and department are already on the user object
        if (user.fullName && user.department) {
            setCurrentUser({ ...user, details: { department: user.department, name: user.fullName } });
        }
    };
     // Auto-continue since we get details from the DB now.
    React.useEffect(() => {
        handleContinue();
    }, []);
    
    return <div className="text-center p-8">Loading faculty portal...</div>;
};

// --- Demo Credentials Component ---
const DemoCredentials: FC = () => {
    const [showCredentials, setShowCredentials] = useState(false);
    
    return (
        <Card className="p-6 mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-blue-800">Demo Login Credentials</h3>
                <button 
                    onClick={() => setShowCredentials(!showCredentials)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                >
                    {showCredentials ? 'Hide' : 'Show'} Credentials
                </button>
            </div>
            
            {showCredentials && (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <UserShieldIcon /> Admin
                        </h4>
                        <p><strong>Username:</strong> admin</p>
                        <p><strong>Password:</strong> admin</p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <UserGraduateIcon /> CSE Students
                        </h4>
                        <p><strong>Username:</strong> cse1, cse2, cse3</p>
                        <p><strong>Password:</strong> cse123</p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <UserGraduateIcon /> ME Students
                        </h4>
                        <p><strong>Username:</strong> me1, me2, me3</p>
                        <p><strong>Password:</strong> me123</p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <UserGraduateIcon /> ECE Students
                        </h4>
                        <p><strong>Username:</strong> ece1, ece2, ece3</p>
                        <p><strong>Password:</strong> ece123</p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <UserGraduateIcon /> EE Students
                        </h4>
                        <p><strong>Username:</strong> ee1, ee2, ee3</p>
                        <p><strong>Password:</strong> ee123</p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <ChalkboardTeacherIcon /> Faculty
                        </h4>
                        <p><strong>Username:</strong> anuradha, satya, navya, etc.</p>
                        <p><strong>Password:</strong> pass123</p>
                    </div>
                </div>
            )}
        </Card>
    );
};

// --- Main Login Screen Component ---
const LoginScreen: FC<{
    handleLogin: (username: string, password: string) => User | null;
    setCurrentUser: (user: User) => void;
    showToast: (msg: string, type: 'success' | 'error' | 'warning') => void;
    collegeConfig: CollegeConfig;
}> = ({ handleLogin, setCurrentUser, showToast, collegeConfig }) => {
    const [selectedRole, setSelectedRole] = useState<UserRole>(null);
    const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

    if (loggedInUser) {
        if (loggedInUser.role === 'faculty') {
            return <FacultyLoginDetails user={loggedInUser} setCurrentUser={setCurrentUser} />;
        }
    }
    
    const LoginCardInternal: FC<{role: UserRole, icon: React.ReactNode, title: string, gradient: string}> = ({role, icon, title, gradient}) => {
        const [username, setUsername] = useState('');
        const [password, setPassword] = useState('');

        const onLogin = () => {
            const user = handleLogin(username, password);
            if (user && user.role === role) {
                if (role === 'admin') {
                    setCurrentUser(user);
                    showToast(`Welcome, ${user.fullName || 'Administrator'}!`, 'success');
                } else if (role === 'student') {
                    // Bypass the details screen for students
                    setCurrentUser({ ...user, details: { department: user.department!, section: 'A' } });
                    showToast(`Welcome, ${user.fullName}!`, 'success');
                } else { // Faculty
                    setLoggedInUser(user);
                    showToast(`Welcome, ${user.fullName}!`, 'success');
                }
            } else {
                showToast('Invalid credentials or role mismatch!', 'error');
            }
        };

        return (
            <Card className="p-8 text-center hover:shadow-xl hover:-translate-y-2">
                <div className={`w-20 h-20 ${gradient} rounded-full flex items-center justify-center mx-auto mb-6 text-white text-3xl shadow-lg`}>
                    {icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-6">{title}</h3>
                <div className="space-y-4 text-left">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Username</label>
                        <Input id={`${role}-username`} placeholder={`Enter ${role} username`} value={username} onChange={e => setUsername(e.target.value)} />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
                        <Input id={`${role}-password`} type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                </div>
                <Button onClick={onLogin} className={`${gradient} hover:shadow-xl mt-6`}>
                    <SignInIcon /> Login as {title}
                </Button>
            </Card>
        );
    };

    return (
        <div className="animate-fade-in space-y-6">
            <DemoCredentials />
            <Card>
                <div className="p-8 bg-gray-50 rounded-t-xl border-b">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3"><GraduationCapIcon /> College Timetable Generator</h1>
                    <p className="text-gray-600 mt-2">Select your role to access the timetable system.</p>
                </div>
                <div className="p-8 grid md:grid-cols-3 gap-8">
                    <LoginCardInternal role="admin" icon={<UserShieldIcon />} title="Administrator" gradient="bg-gradient-to-br from-indigo-500 to-indigo-700" />
                    <LoginCardInternal role="student" icon={<UserGraduateIcon />} title="Student" gradient="bg-gradient-to-br from-purple-500 to-purple-700" />
                    <LoginCardInternal role="faculty" icon={<ChalkboardTeacherIcon />} title="Faculty" gradient="bg-gradient-to-br from-green-500 to-teal-500" />
                </div>
            </Card>
        </div>
    );
};

export default LoginScreen;