import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Edit2, Trash2, Users } from "lucide-react";

export default function Departments() {
  const departments = [
    {
      id: 1,
      name: "Computer Science",
      code: "CS",
      teachers: 15,
      students: 245,
    },
    {
      id: 2,
      name: "Electronics Engineering",
      code: "ECE",
      teachers: 12,
      students: 189,
    },
    {
      id: 3,
      name: "Mechanical Engineering",
      code: "ME",
      teachers: 14,
      students: 210,
    },
    {
      id: 4,
      name: "Civil Engineering",
      code: "CE",
      teachers: 11,
      students: 195,
    },
  ];

  return (
    <DashboardLayout title="Departments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Department Management
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Manage all departments in your college
            </p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Department
          </Button>
        </div>

        {/* Departments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {departments.map((dept) => (
            <Card
              key={dept.id}
              className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    {dept.name}
                  </h4>
                  <p className="text-sm text-gray-500">Code: {dept.code}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-blue-600"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600 mb-2" />
                  <p className="text-sm text-gray-600">Teachers</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {dept.teachers}
                  </p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <Users className="w-5 h-5 text-purple-600 mb-2" />
                  <p className="text-sm text-gray-600">Students</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {dept.students}
                  </p>
                </div>
              </div>

              <Button
                className="w-full mt-4 bg-gray-100 text-gray-900 hover:bg-gray-200"
              >
                View Details
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
