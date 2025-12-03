import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  BookOpen,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const chartData = [
  { name: "Jan", value: 400, students: 240 },
  { name: "Feb", value: 300, students: 139 },
  { name: "Mar", value: 200, students: 980 },
  { name: "Apr", value: 278, students: 390 },
  { name: "May", value: 189, students: 480 },
  { name: "Jun", value: 239, students: 380 },
];

const attendanceData = [
  { name: "Present", value: 85, fill: "#10b981" },
  { name: "Absent", value: 10, fill: "#ef4444" },
  { name: "Leave", value: 5, fill: "#f59e0b" },
];

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  change?: string;
  changeColor?: "green" | "red";
}

function StatCard({
  icon,
  label,
  value,
  change,
  changeColor = "green",
}: StatCardProps) {
  return (
    <Card className="p-6 bg-white border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {change && (
            <p
              className={`text-sm mt-2 ${
                changeColor === "green" ? "text-green-600" : "text-red-600"
              }`}
            >
              {change}
            </p>
          )}
        </div>
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
          {icon}
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === "SUPER_ADMIN") {
    return (
      <DashboardLayout title="Super Admin Dashboard">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Total Colleges"
              value="24"
              change="+2 this month"
              changeColor="green"
            />
            <StatCard
              icon={<BookOpen className="w-6 h-6" />}
              label="Total Students"
              value="8,542"
              change="+245 this month"
              changeColor="green"
            />
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Total Teachers"
              value="542"
              change="+12 this month"
              changeColor="green"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              label="System Health"
              value="98%"
              change="↑ 2% from last week"
              changeColor="green"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enrollment Trend */}
            <Card className="col-span-2 p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Enrollment Trend
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="students"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ fill: "#3b82f6", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Attendance Overview */}
            <Card className="p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Attendance Overview
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {attendanceData.map((item) => (
                  <div key={item.name} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-semibold text-gray-900">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6 bg-white border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-4">
              {[
                { type: "college", action: "New college registered", time: "2 hours ago", icon: CheckCircle },
                { type: "exam", action: "Exam completed in CSE Department", time: "4 hours ago", icon: CheckCircle },
                { type: "alert", action: "Low attendance in CS 101", time: "1 day ago", icon: AlertCircle },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0">
                    <Icon className={`w-5 h-5 mt-1 flex-shrink-0 ${item.type === 'alert' ? 'text-red-500' : 'text-green-500'}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.action}</p>
                      <p className="text-xs text-gray-500 mt-1">{item.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (user?.role === "COLLEGE_ADMIN") {
    return (
      <DashboardLayout title="College Admin Dashboard">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Total Students"
              value="1,245"
              change="+45 this semester"
              changeColor="green"
            />
            <StatCard
              icon={<BookOpen className="w-6 h-6" />}
              label="Departments"
              value="8"
              change="All active"
              changeColor="green"
            />
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Total Teachers"
              value="82"
              change="+5 this year"
              changeColor="green"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              label="Avg Attendance"
              value="88%"
              change="↑ 3% from last month"
              changeColor="green"
            />
          </div>

          {/* Quick Actions */}
          <Card className="p-6 bg-white border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Add Student
              </Button>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                Add Teacher
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                Create Class
              </Button>
              <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                Schedule Exam
              </Button>
            </div>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Distribution */}
            <Card className="p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Department Performance
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                    }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Attendance Chart */}
            <Card className="p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Attendance Status
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (user?.role === "TEACHER") {
    return (
      <DashboardLayout title="Teacher Dashboard">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="My Students"
              value="156"
              change="In 4 classes"
              changeColor="green"
            />
            <StatCard
              icon={<BookOpen className="w-6 h-6" />}
              label="My Courses"
              value="4"
              change="All active"
              changeColor="green"
            />
            <StatCard
              icon={<Clock className="w-6 h-6" />}
              label="Pending Submissions"
              value="23"
              change="12 overdue"
              changeColor="red"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              label="Avg Attendance"
              value="91%"
              change="↑ 2% from last week"
              changeColor="green"
            />
          </div>

          {/* Upcoming Classes & Assignments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Classes */}
            <Card className="p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Upcoming Classes
              </h3>
              <div className="space-y-3">
                {[
                  { name: "Data Structures", time: "10:00 AM", section: "CS-2A" },
                  { name: "Algorithms", time: "11:30 AM", section: "CS-2B" },
                  { name: "Database Design", time: "2:00 PM", section: "CS-2C" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.section}</p>
                    </div>
                    <p className="text-sm font-semibold text-blue-600">{item.time}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Pending Work */}
            <Card className="p-6 bg-white border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Pending Work
              </h3>
              <div className="space-y-3">
                {[
                  { task: "Grade Assignments", count: "12 submissions" },
                  { task: "Create Quiz", count: "For next class" },
                  { task: "Update Materials", count: "5 courses" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="font-medium text-gray-900">{item.task}</p>
                    <p className="text-sm text-orange-600">{item.count}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // STUDENT Dashboard
  return (
    <DashboardLayout title="Student Dashboard">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={<BookOpen className="w-6 h-6" />}
            label="My Courses"
            value="5"
            change="All active"
            changeColor="green"
          />
          <StatCard
            icon={<Clock className="w-6 h-6" />}
            label="Pending Assignments"
            value="3"
            change="Due this week"
            changeColor="red"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            label="My GPA"
            value="8.5"
            change="↑ 0.3 from last semester"
            changeColor="green"
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            label="Attendance"
            value="92%"
            change="↑ 3% from last week"
            changeColor="green"
          />
        </div>

        {/* My Classes & Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Classes */}
          <Card className="p-6 bg-white border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Today's Classes
            </h3>
            <div className="space-y-3">
              {[
                { name: "Mathematics", teacher: "Dr. Smith", time: "9:00 AM" },
                { name: "Physics", teacher: "Prof. Johnson", time: "11:00 AM" },
                { name: "Chemistry", teacher: "Dr. Brown", time: "2:00 PM" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.teacher}</p>
                  </div>
                  <p className="text-sm font-semibold text-green-600">{item.time}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Pending Assignments */}
          <Card className="p-6 bg-white border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pending Assignments
            </h3>
            <div className="space-y-3">
              {[
                { subject: "Math", title: "Problem Set 5", due: "Tomorrow" },
                { subject: "Physics", title: "Lab Report", due: "2 days left" },
                { subject: "Chemistry", title: "Project", due: "5 days left" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-between justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-600">{item.subject}</p>
                  </div>
                  <p className="text-sm font-semibold text-red-600">{item.due}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
