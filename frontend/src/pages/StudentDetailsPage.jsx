import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { getStudentById } from '../services/api';
import { formatDate, formatDateTime, getInitials } from '../utils/validators';
import ErrorBanner from '../components/ErrorBanner';

export default function StudentDetailsPage({
  studentId,
  refreshToken,
  onBack,
  onEdit,
  onDelete,
}) {
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDetails = useCallback(async () => {
    if (!studentId) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await getStudentById(studentId);
      setStudent(response.data);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load student details.');
      setStudent(null);
    } finally {
      setIsLoading(false);
    }
  }, [studentId, refreshToken]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  if (isLoading) {
    return (
      <div className="card">
        <div className="loading-state">Loading student profile from MySQL...</div>
      </div>
    );
  }

  if (errorMessage || !student) {
    return (
      <div>
        <ErrorBanner message={errorMessage || 'Student not found.'} onRetry={fetchDetails} />
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          Back to All Students
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} />
          Back to All Students
        </button>
      </div>

      <div className="details-hero">
        <div className="details-identity">
          <div className="details-avatar">{getInitials(student.full_name)}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>
                {student.full_name}
              </h2>
              <span
                className="mono"
                style={{
                  padding: '3px 9px',
                  borderRadius: 6,
                  background: 'rgba(255,255,255,0.12)',
                  fontSize: '0.82rem',
                  color: '#22d3ee',
                }}
              >
                {student.student_id}
              </span>
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: 4 }}>
              {student.course} · {student.academic_year} ({student.semester})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onEdit(student)}
          >
            <Pencil size={15} />
            Edit Student
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(student)}
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      <div className="details-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Personal Information</h3>
          </div>
          <div className="card-body">
            <div className="detail-list">
              <div>
                <div className="detail-item-label">Full Name</div>
                <div className="detail-item-value">{student.full_name}</div>
              </div>
              <div>
                <div className="detail-item-label">Student ID</div>
                <div className="detail-item-value mono">{student.student_id}</div>
              </div>
              <div>
                <div className="detail-item-label">Email Address</div>
                <div className="detail-item-value">{student.email}</div>
              </div>
              <div>
                <div className="detail-item-label">Phone Number</div>
                <div className="detail-item-value mono">{student.phone}</div>
              </div>
              <div>
                <div className="detail-item-label">Date of Birth</div>
                <div className="detail-item-value">{formatDate(student.date_of_birth)}</div>
              </div>
              <div>
                <div className="detail-item-label">Gender</div>
                <div className="detail-item-value">{student.gender || '—'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Academic & Enrollment</h3>
          </div>
          <div className="card-body">
            <div className="detail-list">
              <div>
                <div className="detail-item-label">Course / Program</div>
                <div className="detail-item-value">{student.course}</div>
              </div>
              <div>
                <div className="detail-item-label">Academic Year</div>
                <div className="detail-item-value">{student.academic_year}</div>
              </div>
              <div>
                <div className="detail-item-label">Semester</div>
                <div className="detail-item-value">{student.semester}</div>
              </div>
              <div>
                <div className="detail-item-label">Enrollment Date</div>
                <div className="detail-item-value">{formatDate(student.enrollment_date)}</div>
              </div>
              <div>
                <div className="detail-item-label">Record Created</div>
                <div className="detail-item-value">{formatDateTime(student.created_at)}</div>
              </div>
              <div>
                <div className="detail-item-label">Last Updated</div>
                <div className="detail-item-value">{formatDateTime(student.updated_at)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header">
            <h3 className="card-title">Residential Address</h3>
          </div>
          <div className="card-body">
            <div className="detail-item-value" style={{ fontWeight: 500, color: '#334155' }}>
              {student.address || 'No residential address provided.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
