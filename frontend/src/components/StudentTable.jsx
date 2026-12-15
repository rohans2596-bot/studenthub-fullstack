import { Eye, Pencil, Trash2 } from 'lucide-react';
import { formatDate, getInitials } from '../utils/validators';

export default function StudentTable({ students, onView, onEdit, onDelete }) {
  return (
    <>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Course</th>
              <th>Academic Year</th>
              <th>Enrollment Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <span className="student-id-badge">{student.student_id}</span>
                </td>
                <td>
                  <div className="student-cell">
                    <div className="avatar-circle">{getInitials(student.full_name)}</div>
                    <div>
                      <div className="student-name-text">{student.full_name}</div>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        {student.semester}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{student.email}</td>
                <td className="mono" style={{ fontSize: '0.82rem' }}>
                  {student.phone}
                </td>
                <td>
                  <span className="course-badge">{student.course}</span>
                </td>
                <td>{student.academic_year}</td>
                <td>{formatDate(student.enrollment_date)}</td>
                <td>
                  <div className="action-group" style={{ justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="icon-btn"
                      title="View Student Details"
                      aria-label={`View ${student.full_name}`}
                      onClick={() => onView(student)}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit Student"
                      aria-label={`Edit ${student.full_name}`}
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete Student"
                      aria-label={`Delete ${student.full_name}`}
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card layout */}
      <div className="mobile-student-list">
        {students.map((student) => (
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
              <span className="course-badge">{student.course}</span>
            </div>

            <div className="mobile-card-meta">
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Email</div>
                <div style={{ wordBreak: 'break-all' }}>{student.email}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Phone</div>
                <div>{student.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Year & Semester</div>
                <div>
                  {student.academic_year} · {student.semester}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Enrolled</div>
                <div>{formatDate(student.enrollment_date)}</div>
              </div>
            </div>

            <div className="mobile-card-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onView(student)}
              >
                <Eye size={14} />
                View
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onEdit(student)}
              >
                <Pencil size={14} />
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(student)}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
