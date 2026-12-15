const studentService = require('../services/studentService');

async function getStudents(req, res, next) {
  try {
    const { search, course, academic_year, semester, sort, page, limit } = req.query;
    const result = await studentService.getAllStudents({
      search,
      course,
      academic_year,
      semester,
      sort,
      page,
      limit,
    });

    const response = {
      success: true,
      message: 'Students retrieved successfully',
      count: result.students.length,
      total: result.total,
      data: result.students,
    };

    if (result.pagination) {
      response.pagination = result.pagination;
    }

    return res.status(200).json(response);
  } catch (error) {
    return next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await studentService.getStudentById(Number(req.params.id));
    return res.status(200).json({
      success: true,
      message: 'Student retrieved successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const student = await studentService.createStudent(req.body);
    return res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const student = await studentService.updateStudent(Number(req.params.id), req.body);
    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const deleted = await studentService.deleteStudent(Number(req.params.id));
    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: {
        id: deleted.id,
        student_id: deleted.student_id,
        full_name: deleted.full_name,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
