import { PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../server/utils/password";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  try {
    // Check if data already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: "admin@example.com" },
    });

    if (existingAdmin) {
      console.log("✅ Database already seeded. Skipping seed process.");
      console.log("\n🔐 Demo Credentials:");
      console.log("  Super Admin:");
      console.log("    Email: admin@example.com");
      console.log("    Password: password123");
      return;
    }

    // Clean existing data (optional - comment out to preserve data)
    // await prisma.$executeRawUnsafe('TRUNCATE TABLE "public"."users" CASCADE;');
    // console.log("🗑️  Cleared existing data");

    // Create Tenants (Colleges)
    console.log("📚 Creating tenants...");
    const tenant1 = await prisma.tenant.create({
      data: {
        name: "Tech Institute of Excellence",
        email: "admin@techie.edu",
        phone: "+1-234-567-8901",
        address: "123 Tech Street, Silicon Valley, CA",
      },
    });

    const tenant2 = await prisma.tenant.create({
      data: {
        name: "Global Engineering College",
        email: "admin@globaleng.edu",
        phone: "+1-234-567-8902",
        address: "456 Engineering Ave, Boston, MA",
      },
    });

    console.log(`✅ Created ${2} tenants`);

    // Create Super Admin
    console.log("👨‍💼 Creating super admin...");
    const adminPassword = await hashPassword("password123");
    const superAdmin = await prisma.user.create({
      data: {
        email: "admin@example.com",
        password: adminPassword,
        firstName: "System",
        lastName: "Admin",
        role: UserRole.SUPER_ADMIN,
      },
    });
    console.log(`✅ Created super admin: ${superAdmin.email}`);

    // Create College Admins
    console.log("🏫 Creating college admins...");
    const collegeAdminPassword = await hashPassword("password123");

    const collegeAdmin1 = await prisma.user.create({
      data: {
        email: "college1@example.com",
        password: collegeAdminPassword,
        firstName: "College",
        lastName: "Admin1",
        role: UserRole.COLLEGE_ADMIN,
        tenantId: tenant1.id,
      },
    });

    const collegeAdmin2 = await prisma.user.create({
      data: {
        email: "college2@example.com",
        password: collegeAdminPassword,
        firstName: "College",
        lastName: "Admin2",
        role: UserRole.COLLEGE_ADMIN,
        tenantId: tenant2.id,
      },
    });

    // Link to college admin mappings
    await prisma.collegeAdmin.create({
      data: {
        userId: collegeAdmin1.id,
        tenantId: tenant1.id,
      },
    });

    await prisma.collegeAdmin.create({
      data: {
        userId: collegeAdmin2.id,
        tenantId: tenant2.id,
      },
    });

    console.log(`✅ Created ${2} college admins`);

    // Create Departments for Tenant 1
    console.log("🏢 Creating departments...");
    const dept1 = await prisma.department.create({
      data: {
        name: "Computer Science",
        code: "CS",
        tenantId: tenant1.id,
      },
    });

    const dept2 = await prisma.department.create({
      data: {
        name: "Electronics & Communication",
        code: "EC",
        tenantId: tenant1.id,
      },
    });

    const dept3 = await prisma.department.create({
      data: {
        name: "Mechanical Engineering",
        code: "ME",
        tenantId: tenant2.id,
      },
    });

    console.log(`✅ Created ${3} departments`);

    // Create Teachers
    console.log("👨‍🏫 Creating teachers...");
    const teacherPassword = await hashPassword("password123");

    const teacher1User = await prisma.user.create({
      data: {
        email: "teacher1@example.com",
        password: teacherPassword,
        firstName: "Dr.",
        lastName: "Smith",
        role: UserRole.TEACHER,
        tenantId: tenant1.id,
      },
    });

    const teacher1 = await prisma.teacher.create({
      data: {
        userId: teacher1User.id,
        departmentId: dept1.id,
        tenantId: tenant1.id,
        qualifications: "PhD in Computer Science",
        experience: 10,
      },
    });

    const teacher2User = await prisma.user.create({
      data: {
        email: "teacher2@example.com",
        password: teacherPassword,
        firstName: "Prof.",
        lastName: "Johnson",
        role: UserRole.TEACHER,
        tenantId: tenant1.id,
      },
    });

    const teacher2 = await prisma.teacher.create({
      data: {
        userId: teacher2User.id,
        departmentId: dept2.id,
        tenantId: tenant1.id,
        qualifications: "M.Tech in Electronics",
        experience: 8,
      },
    });

    console.log(`✅ Created ${2} teachers`);

    // Create Academic Years
    console.log("📅 Creating academic years...");
    const academicYear1 = await prisma.academicYear.create({
      data: {
        year: "2024-2025",
        startDate: new Date("2024-06-01"),
        endDate: new Date("2025-05-31"),
        tenantId: tenant1.id,
      },
    });

    const academicYear2 = await prisma.academicYear.create({
      data: {
        year: "2024-2025",
        startDate: new Date("2024-06-01"),
        endDate: new Date("2025-05-31"),
        tenantId: tenant2.id,
      },
    });

    console.log(`✅ Created ${2} academic years`);

    // Create Batches
    console.log("👥 Creating batches...");
    const batch1 = await prisma.batch.create({
      data: {
        name: "B.Tech CSE 2024",
        academicYearId: academicYear1.id,
        tenantId: tenant1.id,
      },
    });

    const batch2 = await prisma.batch.create({
      data: {
        name: "B.Tech ME 2024",
        academicYearId: academicYear2.id,
        tenantId: tenant2.id,
      },
    });

    console.log(`✅ Created ${2} batches`);

    // Create Sections
    console.log("🎯 Creating sections...");
    const section1A = await prisma.section.create({
      data: {
        name: "A",
        batchId: batch1.id,
        tenantId: tenant1.id,
      },
    });

    const section1B = await prisma.section.create({
      data: {
        name: "B",
        batchId: batch1.id,
        tenantId: tenant1.id,
      },
    });

    const section2A = await prisma.section.create({
      data: {
        name: "A",
        batchId: batch2.id,
        tenantId: tenant2.id,
      },
    });

    console.log(`✅ Created ${3} sections`);

    // Create Courses
    console.log("📖 Creating courses...");
    const course1 = await prisma.course.create({
      data: {
        name: "Data Structures & Algorithms",
        code: "CS-101",
        description: "Learn fundamental data structures and algorithms",
        departmentId: dept1.id,
        tenantId: tenant1.id,
      },
    });

    const course2 = await prisma.course.create({
      data: {
        name: "Digital Circuits",
        code: "EC-101",
        description: "Digital circuit design and logic",
        departmentId: dept2.id,
        tenantId: tenant1.id,
      },
    });

    console.log(`✅ Created ${2} courses`);

    // Create Subjects
    console.log("📚 Creating subjects...");
    const subject1 = await prisma.subject.create({
      data: {
        name: "Arrays & Sorting",
        code: "CS-101-001",
        courseId: course1.id,
        teacherId: teacher1.id,
        tenantId: tenant1.id,
      },
    });

    const subject2 = await prisma.subject.create({
      data: {
        name: "Logic Gates",
        code: "EC-101-001",
        courseId: course2.id,
        teacherId: teacher2.id,
        tenantId: tenant1.id,
      },
    });

    console.log(`✅ Created ${2} subjects`);

    // Create Students
    console.log("👨‍🎓 Creating students...");
    const studentPassword = await hashPassword("password123");

    const students = [];
    for (let i = 1; i <= 5; i++) {
      const studentUser = await prisma.user.create({
        data: {
          email: `student${i}@example.com`,
          password: studentPassword,
          firstName: `Student`,
          lastName: `${i}`,
          role: UserRole.STUDENT,
          tenantId: tenant1.id,
        },
      });

      const student = await prisma.student.create({
        data: {
          userId: studentUser.id,
          rollNumber: `CS-2024-00${i}`,
          batchId: batch1.id,
          sectionId: i <= 2 ? section1A.id : section1B.id,
          tenantId: tenant1.id,
          parentName: `Parent ${i}`,
          parentPhone: `+1-555-000-${i}00${i}`,
        },
      });

      students.push(student);
    }

    console.log(`✅ Created ${students.length} students`);

    // Create Announcements
    console.log("📢 Creating announcements...");
    await prisma.announcement.create({
      data: {
        title: "Welcome to New Academic Year 2024-25",
        content:
          "Welcome back! This academic year we have exciting new courses and programs.",
        tenantId: tenant1.id,
      },
    });

    await prisma.announcement.create({
      data: {
        title: "Midterm Exams Schedule",
        content: "Midterm exams will be held from October 15-25, 2024.",
        tenantId: tenant1.id,
      },
    });

    console.log(`✅ Created ${2} announcements`);

    // Create Attendance Records
    console.log("📋 Creating attendance records...");
    for (const student of students.slice(0, 2)) {
      for (let day = 1; day <= 10; day++) {
        await prisma.attendance.create({
          data: {
            studentId: student.id,
            subjectId: subject1.id,
            date: new Date(2024, 8, day),
            status: Math.random() > 0.1 ? "PRESENT" : "ABSENT",
            tenantId: tenant1.id,
          },
        });
      }
    }

    console.log(`✅ Created attendance records`);

    // Create Assignments
    console.log("📝 Creating assignments...");
    const assignment1 = await prisma.assignment.create({
      data: {
        title: "Array Sorting Implementation",
        description: "Implement bubble sort and merge sort algorithms",
        subjectId: subject1.id,
        courseId: course1.id,
        teacherId: teacher1.id,
        tenantId: tenant1.id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Created ${1} assignments`);

    // Create Submissions
    console.log("✍️  Creating submissions...");
    await prisma.submission.create({
      data: {
        assignmentId: assignment1.id,
        studentId: students[0].id,
        fileUrl: "https://example.com/submission1.pdf",
        marks: 18,
        feedback: "Good work! Add more comments in your code.",
      },
    });

    console.log(`✅ Created submissions`);

    // Create Exams
    console.log("📝 Creating exams...");
    const exam1 = await prisma.exam.create({
      data: {
        title: "Data Structures Mid-term",
        subjectId: subject1.id,
        courseId: course1.id,
        teacherId: teacher1.id,
        tenantId: tenant1.id,
        examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        duration: 120,
        totalMarks: 100,
      },
    });

    console.log(`✅ Created ${1} exams`);

    // Create Exam Questions
    console.log("❓ Creating exam questions...");
    await prisma.examQuestion.create({
      data: {
        examId: exam1.id,
        question: "What is the time complexity of merge sort?",
        type: "MCQ",
        options: JSON.stringify([
          "O(n)",
          "O(n log n)",
          "O(n²)",
          "O(log n)",
        ]),
        answer: "O(n log n)",
        marks: 1,
      },
    });

    console.log(`✅ Created exam questions`);

    // Create Exam Results
    console.log("🏆 Creating exam results...");
    for (const student of students.slice(0, 3)) {
      await prisma.examResult.create({
        data: {
          examId: exam1.id,
          studentId: student.id,
          marksObtained: Math.floor(Math.random() * 100) + 1,
        },
      });
    }

    console.log(`✅ Created exam results`);

    // Create Study Materials
    console.log("📄 Creating study materials...");
    await prisma.studyMaterial.create({
      data: {
        title: "Data Structures Lecture Notes",
        fileUrl: "https://example.com/notes.pdf",
        courseId: course1.id,
        tenantId: tenant1.id,
        type: "PDF",
      },
    });

    await prisma.studyMaterial.create({
      data: {
        title: "Algorithm Visualization Video",
        fileUrl: "https://example.com/video.mp4",
        courseId: course1.id,
        tenantId: tenant1.id,
        type: "VIDEO",
      },
    });

    console.log(`✅ Created study materials`);

    // Create Fees
    console.log("💰 Creating fee records...");
    for (const student of students.slice(0, 3)) {
      await prisma.fee.create({
        data: {
          studentId: student.id,
          amount: 50000,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          status: Math.random() > 0.5 ? "PAID" : "PENDING",
          tenantId: tenant1.id,
        },
      });
    }

    console.log(`✅ Created fee records`);

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log("  - Tenants: 2");
    console.log("  - Users: 1 Super Admin + 2 College Admins + 2 Teachers + 5 Students");
    console.log("  - Departments: 3");
    console.log("  - Batches: 2");
    console.log("  - Sections: 3");
    console.log("  - Courses: 2");
    console.log("  - Subjects: 2");
    console.log("  - Announcements: 2");
    console.log("  - Assignments: 1");
    console.log("  - Exams: 1");
    console.log("\n🔐 Demo Credentials:");
    console.log("  Super Admin:");
    console.log("    Email: admin@example.com");
    console.log("    Password: password123");
    console.log("  College Admin:");
    console.log("    Email: college1@example.com");
    console.log("    Password: password123");
    console.log("  Teacher:");
    console.log("    Email: teacher1@example.com");
    console.log("    Password: password123");
    console.log("  Student:");
    console.log("    Email: student1@example.com");
    console.log("    Password: password123");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
