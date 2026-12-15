export const COURSE_OPTIONS = [
  'Computer Engineering',
  'Computer Science',
  'Information Technology',
  'Data Science & AI',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Business Administration',
  'Mathematics & Computing',
];

export const ACADEMIC_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
];

export const SEMESTER_OPTIONS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say',
];

export const EMPTY_STUDENT_FORM = {
  student_id: '',
  full_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: '',
  course: '',
  academic_year: '',
  semester: '',
  enrollment_date: new Date().toISOString().slice(0, 10),
  address: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;
const STUDENT_ID_REGEX = /^[A-Za-z0-9_-]{2,30}$/;

export function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

export function validateStudentForm(values) {
  const errors = {};

  const studentId = (values.student_id || '').trim();
  if (!studentId) {
    errors.student_id = 'Student ID is required';
  } else if (!STUDENT_ID_REGEX.test(studentId)) {
    errors.student_id = 'Use 2–30 letters, numbers, hyphens, or underscores';
  }

  const fullName = (values.full_name || '').trim();
  if (!fullName) {
    errors.full_name = 'Full name is required';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.full_name = 'Full name must be between 2 and 120 characters';
  }

  const email = (values.email || '').trim();
  if (!email) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address';
  }

  const phone = (values.phone || '').trim();
  if (!phone) {
    errors.phone = 'Phone number is required';
  } else if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid phone number (7–20 digits)';
  }

  const dob = (values.date_of_birth || '').trim();
  if (dob) {
    if (!isValidIsoDate(dob)) {
      errors.date_of_birth = 'Enter a valid date (YYYY-MM-DD)';
    } else if (new Date(`${dob}T00:00:00Z`) > new Date()) {
      errors.date_of_birth = 'Date of birth cannot be in the future';
    }
  }

  if (!(values.course || '').trim()) {
    errors.course = 'Course is required';
  }

  if (!(values.academic_year || '').trim()) {
    errors.academic_year = 'Academic year is required';
  }

  if (!(values.semester || '').trim()) {
    errors.semester = 'Semester is required';
  }

  const enrollmentDate = (values.enrollment_date || '').trim();
  if (!enrollmentDate) {
    errors.enrollment_date = 'Enrollment date is required';
  } else if (!isValidIsoDate(enrollmentDate)) {
    errors.enrollment_date = 'Enter a valid enrollment date (YYYY-MM-DD)';
  }

  return errors;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const clean = String(dateStr).slice(0, 10);
  const parsed = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name) {
  if (!name) return 'ST';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function exportStudentsToCsv(students) {
  const headers = [
    'ID',
    'Student ID',
    'Full Name',
    'Email',
    'Phone',
    'Date of Birth',
    'Gender',
    'Course',
    'Academic Year',
    'Semester',
    'Enrollment Date',
    'Address',
  ];

  const escapeCsv = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = students.map((s) =>
    [
      s.id,
      s.student_id,
      s.full_name,
      s.email,
      s.phone,
      s.date_of_birth || '',
      s.gender || '',
      s.course,
      s.academic_year,
      s.semester,
      s.enrollment_date,
      s.address || '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `studenthub-records-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
