import { useEffect, useState } from 'react';
import {
  ACADEMIC_YEAR_OPTIONS,
  COURSE_OPTIONS,
  EMPTY_STUDENT_FORM,
  GENDER_OPTIONS,
  SEMESTER_OPTIONS,
  validateStudentForm,
} from '../utils/validators';

function normalizeInitialValues(initialValues) {
  if (!initialValues) return { ...EMPTY_STUDENT_FORM };
  return {
    student_id: initialValues.student_id || '',
    full_name: initialValues.full_name || '',
    email: initialValues.email || '',
    phone: initialValues.phone || '',
    date_of_birth: initialValues.date_of_birth ? String(initialValues.date_of_birth).slice(0, 10) : '',
    gender: initialValues.gender || '',
    course: initialValues.course || '',
    academic_year: initialValues.academic_year || '',
    semester: initialValues.semester || '',
    enrollment_date: initialValues.enrollment_date
      ? String(initialValues.enrollment_date).slice(0, 10)
      : '',
    address: initialValues.address || '',
  };
}

export default function StudentForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Register Student',
  isSubmitting = false,
  showReset = true,
}) {
  const [formData, setFormData] = useState(() => normalizeInitialValues(initialValues));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setFormData(normalizeInitialValues(initialValues));
    setErrors({});
    setFormError('');
  }, [initialValues]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (formError) {
      setFormError('');
    }
  }

  function handleReset() {
    setFormData(normalizeInitialValues(initialValues));
    setErrors({});
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const validationErrors = validateStudentForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await onSubmit({
        ...formData,
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender || null,
        address: formData.address || null,
      });
    } catch (err) {
      const nextErrors = {};
      if (err.field) {
        nextErrors[err.field] = err.message;
      }
      if (Array.isArray(err.errors)) {
        err.errors.forEach((item) => {
          if (item.field) nextErrors[item.field] = item.message;
        });
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
      }
      setFormError(err.message || 'Failed to save student record.');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="error-banner" role="alert" style={{ marginBottom: 18 }}>
          <div className="error-banner-left">{formError}</div>
        </div>
      )}

      <div className="form-section">
        <h3 className="form-section-title">Personal Information</h3>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="full_name">
              Full Name <span className="required-star">*</span>
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              className={`form-input ${errors.full_name ? 'has-error' : ''}`}
              placeholder="e.g., Arun Kumar"
              value={formData.full_name}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.full_name && <span className="field-error">{errors.full_name}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="student_id">
              Student ID <span className="required-star">*</span>
            </label>
            <input
              id="student_id"
              name="student_id"
              type="text"
              className={`form-input mono ${errors.student_id ? 'has-error' : ''}`}
              placeholder="e.g., STU1001"
              value={formData.student_id}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.student_id && <span className="field-error">{errors.student_id}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="email">
              Email Address <span className="required-star">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g., arun.kumar@university.edu"
              value={formData.email}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="phone">
              Phone Number <span className="required-star">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              className={`form-input ${errors.phone ? 'has-error' : ''}`}
              placeholder="e.g., +91 98765 43210"
              value={formData.phone}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="date_of_birth">
              Date of Birth
            </label>
            <input
              id="date_of_birth"
              name="date_of_birth"
              type="date"
              className={`form-input ${errors.date_of_birth ? 'has-error' : ''}`}
              value={formData.date_of_birth}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.date_of_birth && <span className="field-error">{errors.date_of_birth}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="gender">
              Gender
            </label>
            <select
              id="gender"
              name="gender"
              className={`form-select ${errors.gender ? 'has-error' : ''}`}
              value={formData.gender}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="">Select gender (optional)</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.gender && <span className="field-error">{errors.gender}</span>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Academic Information</h3>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="course">
              Course / Program <span className="required-star">*</span>
            </label>
            <select
              id="course"
              name="course"
              className={`form-select ${errors.course ? 'has-error' : ''}`}
              value={formData.course}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="">Select course</option>
              {COURSE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.course && <span className="field-error">{errors.course}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="academic_year">
              Academic Year <span className="required-star">*</span>
            </label>
            <select
              id="academic_year"
              name="academic_year"
              className={`form-select ${errors.academic_year ? 'has-error' : ''}`}
              value={formData.academic_year}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="">Select academic year</option>
              {ACADEMIC_YEAR_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.academic_year && <span className="field-error">{errors.academic_year}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="semester">
              Semester <span className="required-star">*</span>
            </label>
            <select
              id="semester"
              name="semester"
              className={`form-select ${errors.semester ? 'has-error' : ''}`}
              value={formData.semester}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="">Select semester</option>
              {SEMESTER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.semester && <span className="field-error">{errors.semester}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="enrollment_date">
              Enrollment Date <span className="required-star">*</span>
            </label>
            <input
              id="enrollment_date"
              name="enrollment_date"
              type="date"
              className={`form-input ${errors.enrollment_date ? 'has-error' : ''}`}
              value={formData.enrollment_date}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.enrollment_date && <span className="field-error">{errors.enrollment_date}</span>}
          </div>
        </div>
      </div>

      <div className="form-section" style={{ marginBottom: 18 }}>
        <h3 className="form-section-title">Additional Information</h3>
        <div className="form-grid">
          <div className="form-field full-width">
            <label className="form-label" htmlFor="address">
              Residential Address
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              className={`form-textarea ${errors.address ? 'has-error' : ''}`}
              placeholder="Street address, city, state, postal code"
              value={formData.address}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        {showReset && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Reset
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
