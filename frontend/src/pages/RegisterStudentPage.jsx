import StudentForm from '../components/StudentForm';

export default function RegisterStudentPage({
  onSubmit,
  onCancel,
  isSubmitting,
}) {
  return (
    <div className="card" style={{ maxWidth: 920, margin: '0 auto' }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">Register New Student</h2>
          <p className="card-subtitle">
            All fields marked with <span className="required-star">*</span> are required and validated
            by the API before saving to MySQL.
          </p>
        </div>
      </div>
      <div className="card-body">
        <StudentForm
          onSubmit={onSubmit}
          onCancel={onCancel}
          submitLabel="Register Student"
          isSubmitting={isSubmitting}
          showReset
        />
      </div>
    </div>
  );
}
