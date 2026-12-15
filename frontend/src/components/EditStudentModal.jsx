import { X } from 'lucide-react';
import StudentForm from './StudentForm';

export default function EditStudentModal({
  student,
  isOpen,
  isSubmitting,
  onClose,
  onSave,
}) {
  if (!isOpen || !student) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="modal-panel modal-lg">
        <div className="modal-header">
          <div>
            <h2 id="edit-modal-title" className="modal-title">
              Edit Student Record
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 2 }}>
              Updating <span className="mono">{student.student_id}</span> — {student.full_name}
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <StudentForm
            initialValues={student}
            onSubmit={(payload) => onSave(student.id, payload)}
            onCancel={onClose}
            submitLabel="Save Changes"
            isSubmitting={isSubmitting}
            showReset={false}
          />
        </div>
      </div>
    </div>
  );
}
