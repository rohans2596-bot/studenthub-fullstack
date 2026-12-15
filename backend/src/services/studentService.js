const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const SORT_OPTIONS = {
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
  name_asc: 'full_name ASC, id ASC',
  name_desc: 'full_name DESC, id DESC',
  enrollment_desc: 'enrollment_date DESC, id DESC',
  enrollment_asc: 'enrollment_date ASC, id ASC',
};

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function buildStudentPayload(data) {
  return {
    student_id: String(data.student_id).trim(),
    full_name: String(data.full_name).trim(),
    email: String(data.email).trim().toLowerCase(),
    phone: String(data.phone).trim(),
    date_of_birth: normalizeOptionalString(data.date_of_birth),
    gender: normalizeOptionalString(data.gender),
    course: String(data.course).trim(),
    academic_year: String(data.academic_year).trim(),
    semester: String(data.semester).trim(),
    enrollment_date: String(data.enrollment_date).trim(),
    address: normalizeOptionalString(data.address),
  };
}

/**
 * Checks if student_id or email already exists, optionally excluding a given record id.
 */
async function ensureUniqueStudentFields(studentId, email, excludeId = null) {
  const params = [studentId, email];
  let sql = 'SELECT id, student_id, email FROM students WHERE (LOWER(student_id) = LOWER(?) OR LOWER(email) = LOWER(?))';

  if (excludeId !== null) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }

  const [existing] = await pool.query(sql, params);
  if (existing.length > 0) {
    const match = existing[0];
    if (match.student_id.toLowerCase() === studentId.toLowerCase()) {
      throw new AppError(`Student ID "${studentId}" is already registered.`, 409, { field: 'student_id' });
    }
    throw new AppError(`Email address "${email}" is already registered.`, 409, { field: 'email' });
  }
}

async function getAllStudents(filters = {}) {
  const {
    search = '',
    course = '',
    academic_year = '',
    semester = '',
    sort = 'newest',
    page,
    limit,
  } = filters;

  const conditions = [];
  const params = [];

  if (search && String(search).trim() !== '') {
    const term = `%${String(search).trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(student_id) LIKE ? OR LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(course) LIKE ?)'
    );
    params.push(term, term, term, term);
  }

  if (course && String(course).trim() !== '') {
    conditions.push('LOWER(course) = LOWER(?)');
    params.push(String(course).trim());
  }

  if (academic_year && String(academic_year).trim() !== '') {
    conditions.push('LOWER(academic_year) = LOWER(?)');
    params.push(String(academic_year).trim());
  }

  if (semester && String(semester).trim() !== '') {
    conditions.push('LOWER(semester) = LOWER(?)');
    params.push(String(semester).trim());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM students ${whereClause}`,
    params
  );
  const total = Number(countRow.total) || 0;

  let querySql = `
    SELECT
      id, student_id, full_name, email, phone, date_of_birth, gender,
      course, academic_year, semester, enrollment_date, address,
      created_at, updated_at
    FROM students
    ${whereClause}
    ORDER BY ${orderBy}
  `;
  const queryParams = [...params];

  let pagination = null;
  if (page !== undefined && limit !== undefined) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
    const offset = (pageNum - 1) * limitNum;
    querySql += ' LIMIT ? OFFSET ?';
    queryParams.push(limitNum, offset);

    pagination = {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    };
  }

  const [rows] = await pool.query(querySql, queryParams);

  return {
    students: rows,
    total,
    pagination,
  };
}

async function getStudentById(id) {
  const [rows] = await pool.query(
    `SELECT
      id, student_id, full_name, email, phone, date_of_birth, gender,
      course, academic_year, semester, enrollment_date, address,
      created_at, updated_at
     FROM students
     WHERE id = ?`,
    [id]
  );

  if (rows.length === 0) {
    throw new AppError('Student not found', 404);
  }

  return rows[0];
}

async function createStudent(rawData) {
  const payload = buildStudentPayload(rawData);
  await ensureUniqueStudentFields(payload.student_id, payload.email);

  const [result] = await pool.query(
    `INSERT INTO students (
      student_id, full_name, email, phone, date_of_birth, gender,
      course, academic_year, semester, enrollment_date, address
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.student_id,
      payload.full_name,
      payload.email,
      payload.phone,
      payload.date_of_birth,
      payload.gender,
      payload.course,
      payload.academic_year,
      payload.semester,
      payload.enrollment_date,
      payload.address,
    ]
  );

  return getStudentById(result.insertId);
}

async function updateStudent(id, rawData) {
  // Ensure record exists first
  await getStudentById(id);

  const payload = buildStudentPayload(rawData);
  await ensureUniqueStudentFields(payload.student_id, payload.email, id);

  await pool.query(
    `UPDATE students
     SET
       student_id = ?,
       full_name = ?,
       email = ?,
       phone = ?,
       date_of_birth = ?,
       gender = ?,
       course = ?,
       academic_year = ?,
       semester = ?,
       enrollment_date = ?,
       address = ?
     WHERE id = ?`,
    [
      payload.student_id,
      payload.full_name,
      payload.email,
      payload.phone,
      payload.date_of_birth,
      payload.gender,
      payload.course,
      payload.academic_year,
      payload.semester,
      payload.enrollment_date,
      payload.address,
      id,
    ]
  );

  return getStudentById(id);
}

async function deleteStudent(id) {
  const existing = await getStudentById(id);
  await pool.query('DELETE FROM students WHERE id = ?', [id]);
  return existing;
}

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
