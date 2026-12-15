import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  GraduationCap,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { formatDate, getInitials } from '../utils/validators';

export default function DashboardPage({
  students,
  isLoading,
  onNavigate,
  onSelectStudent,
}) {
  const stats = useMemo(() => {
    const total = students.length;
    const uniqueCourses = new Set(students.map((s) => s.course).filter(Boolean));

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const recentCount = students.filter((s) => {
      if (!s.created_at) return false;
      const created = new Date(s.created_at);
      return !Number.isNaN(created.getTime()) && created >= sevenDaysAgo;
    }).length;

    const courseCounts = students.reduce((acc, student) => {
      const key = student.course || 'Unassigned';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const courseBreakdown = Object.entries(courseCounts)
      .map(([course, count]) => ({
        course,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const recentStudents = [...students]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);

    return {
      total,
      active: total,
      coursesCount: uniqueCourses.size,
      recentCount,
      courseBreakdown,
      recentStudents,
    };
  }, [students]);

  if (isLoading) {
    return (
      <div className="card">
        <div className="loading-state">Loading dashboard metrics from MySQL...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="stats-grid">
        <StatCard
          label="Total Students"
          value={stats.total}
          note="Stored in MySQL database"
          icon={Users}
        />
        <StatCard
          label="Active Students"
          value={stats.active}
          note="Currently enrolled records"
          icon={UserCheck}
        />
        <StatCard
          label="Courses Represented"
          value={stats.coursesCount}
          note="Distinct academic programs"
          icon={BookOpen}
        />
        <StatCard
          label="Recently Registered"
          value={stats.recentCount}
          note="Added in the last 7 days"
          icon={CalendarClock}
        />
      </div>

      {stats.total === 0 ? (
        <div className="card">
          <EmptyState
            icon={GraduationCap}
            title="No student records in the database yet"
            description="Register your first student to populate live enrollment metrics, course distributions, and recent activity."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('register')}
              >
                <UserPlus size={16} />
                Register First Student
              </button>
            }
          />
        </div>
      ) : (
        <div className="dashboard-grid">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recently Registered Students</h2>
                <p className="card-subtitle">Latest enrollments from the student directory</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('students')}
              >
                View All Students
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>ID</th>
                    <th>Course</th>
                    <th>Enrolled</th>
                    <th style={{ textAlign: 'right' }}>Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div className="avatar-circle">{getInitials(student.full_name)}</div>
                          <div>
                            <div className="student-name-text">{student.full_name}</div>
                            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                              {student.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="student-id-badge">{student.student_id}</span>
                      </td>
                      <td>
                        <span className="course-badge">{student.course}</span>
                      </td>
                      <td>{formatDate(student.enrollment_date)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onSelectStudent(student.id)}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-student-list" style={{ padding: 14 }}>
              {stats.recentStudents.map((student) => (
                <div key={student.id} className="mobile-student-card">
                  <div className="mobile-card-top">
                    <div className="student-cell">
                      <div className="avatar-circle">{getInitials(student.full_name)}</div>
                      <div>
                        <div className="student-name-text">{student.full_name}</div>
                        <span className="student-id-badge" style={{ marginTop: 4 }}>
                          {student.student_id}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectStudent(student.id)}
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Course Distribution</h2>
                  <p className="card-subtitle">Live breakdown by academic program</p>
                </div>
              </div>
              <div className="card-body">
                <div className="course-bar-list">
                  {stats.courseBreakdown.map((item) => (
                    <div key={item.course} className="course-bar-row">
                      <div className="course-bar-labels">
                        <span>{item.course}</span>
                        <span className="mono" style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {item.count} ({item.percent}%)
                        </span>
                      </div>
                      <div className="course-bar-track">
                        <div
                          className="course-bar-fill"
                          style={{ width: `${Math.max(item.percent, 6)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Quick Actions</h2>
                  <p className="card-subtitle">Common administrative workflows</p>
                </div>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'space-between' }}
                  onClick={() => onNavigate('register')}
                >
                  <span>Register New Student</span>
                  <UserPlus size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'space-between' }}
                  onClick={() => onNavigate('students')}
                >
                  <span>Manage Student Directory</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
