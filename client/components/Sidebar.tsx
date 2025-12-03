import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Building2,
  GraduationCap,
  MessageSquare,
  BarChart3,
  ClipboardList,
  Clock,
  DollarSign,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = {
    SUPER_ADMIN: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "Colleges", icon: Building2, href: "/tenants" },
      { label: "Analytics", icon: BarChart3, href: "/analytics" },
    ],
    COLLEGE_ADMIN: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "Departments", icon: BookOpen, href: "/departments" },
      { label: "Students", icon: Users, href: "/students" },
      { label: "Teachers", icon: GraduationCap, href: "/teachers" },
      { label: "Courses", icon: BookOpen, href: "/courses" },
      { label: "Timetable", icon: Calendar, href: "/timetable" },
      { label: "Attendance", icon: ClipboardList, href: "/attendance" },
      { label: "Assignments", icon: FileText, href: "/assignments" },
      { label: "Exams", icon: Clock, href: "/exams" },
      { label: "Fees", icon: DollarSign, href: "/fees" },
      { label: "Announcements", icon: Bell, href: "/announcements" },
    ],
    TEACHER: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "My Classes", icon: BookOpen, href: "/my-classes" },
      { label: "Assignments", icon: FileText, href: "/assignments" },
      { label: "Attendance", icon: ClipboardList, href: "/attendance" },
      { label: "Exams", icon: Clock, href: "/exams" },
      { label: "Grades", icon: BarChart3, href: "/grades" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
    ],
    STUDENT: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "My Classes", icon: BookOpen, href: "/my-classes" },
      { label: "Assignments", icon: FileText, href: "/assignments" },
      { label: "Attendance", icon: ClipboardList, href: "/attendance" },
      { label: "Exams", icon: Clock, href: "/exams" },
      { label: "Results", icon: BarChart3, href: "/results" },
      { label: "Chat", icon: MessageSquare, href: "/chat" },
    ],
  };

  const currentMenuItems =
    (user?.role && menuItems[user.role as keyof typeof menuItems]) || [];

  const isActive = (href: string) => {
    return location.pathname === href;
  };

  return (
    <div className="w-64 h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col fixed left-0 top-0 border-r border-slate-700">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">EduHub</h1>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-slate-700">
        <p className="text-sm font-semibold text-white">
          {user?.firstName} {user?.lastName}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          {user?.role.replace(/_/g, " ")}
        </p>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {currentMenuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                    active
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700 space-y-2">
        <Link
          to="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700/50 hover:text-white transition-all"
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
        <Button
          onClick={logout}
          variant="ghost"
          className="w-full justify-start text-slate-300 hover:bg-red-600/20 hover:text-red-400"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
}
