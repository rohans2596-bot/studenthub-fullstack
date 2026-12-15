import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({
  student,
  isOpen,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  if (!isOpen || !student) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: '#fef2f2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <h2 id="delete-modal-title" className="modal-title">
              Delete Student Record
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: '0 0 12px', color: '#334155', lineHeight: 1.5 }}>
            Are you sure you want to permanently remove this student from the database? This action
            cannot be undone.
          </p>
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              fontSize: '0.88rem',
            }}
          >
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{student.full_name}</div>
            <div style={{ color: '#64748b', marginTop: 4 }}>
              <span className="mono">{student.student_id}</span> · {student.course}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(student)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
