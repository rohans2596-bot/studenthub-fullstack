import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { getStudents } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import {
  ACADEMIC_YEAR_OPTIONS,
  COURSE_OPTIONS,
  SEMESTER_OPTIONS,
  exportStudentsToCsv,
} from '../utils/validators';
import StudentTable from '../components/StudentTable';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';

const PAGE_LIMIT = 10;

export default function StudentsPage({
  refreshToken,
  onNavigate,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  onRetryConnection,
}) {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [courseFilter, setCourseFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Reset to page 1 when search or filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, courseFilter, yearFilter, semesterFilter, sortOrder]);

  const fetchStudentsList = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await getStudents({
        search: debouncedSearch,
        course: courseFilter,
        academic_year: yearFilter,
        semester: semesterFilter,
        sort: sortOrder,
        page,
        limit: PAGE_LIMIT,
      });
      setStudents(response.data || []);
      setPagination(
        response.pagination || {
          page: 1,
          limit: PAGE_LIMIT,
          total: response.total || 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load student records.');
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, courseFilter, yearFilter, semesterFilter, sortOrder, page, refreshToken]);

  useEffect(() => {
    fetchStudentsList();
  }, [fetchStudentsList]);

  const hasActiveFilters = Boolean(
    debouncedSearch || courseFilter || yearFilter || semesterFilter
  );

  function clearAllFilters() {
    setSearchInput('');
    setCourseFilter('');
    setYearFilter('');
    setSemesterFilter('');
    setSortOrder('newest');
    setPage(1);
  }

  return (
    <div>
      {errorMessage && (
        <ErrorBanner
          message={errorMessage}
          onRetry={() => {
            fetchStudentsList();
            if (onRetryConnection) onRetryConnection();
          }}
        />
      )}

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Student Directory</h2>
            <p className="card-subtitle">
              {pagination.total} {pagination.total === 1 ? 'record' : 'records'} found in MySQL
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {students.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => exportStudentsToCsv(students)}
              >
                <Download size={14} />
                Export CSV
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('register')}
            >
              <UserPlus size={14} />
              Register Student
            </button>
          </div>
        </div>

        <div className="card-body" style={{ paddingBottom: 16 }}>
          <div className="toolbar" style={{ marginBottom: 0 }}>
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search by name, Student ID, email, or course..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Search students"
              />
              {searchInput && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="filter-group">
              <select
                className="filter-select"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter by course"
              >
                <option value="">All Courses</option>
                {COURSE_OPTIONS.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by academic year"
              >
                <option value="">All Years</option>
                {ACADEMIC_YEAR_OPTIONS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                aria-label="Filter by semester"
              >
                <option value="">All Semesters</option>
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort students"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="name_desc">Name (Z–A)</option>
                <option value="enrollment_desc">Enrollment (Latest)</option>
                <option value="enrollment_asc">Enrollment (Earliest)</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={clearAllFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-state">Loading student records...</div>
        ) : students.length === 0 ? (
          <EmptyState
            icon={Users}
            title={hasActiveFilters ? 'No matching students found' : 'No students registered yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search query or clearing the active course, year, or semester filters.'
                : 'Add a student record using the registration form to see it listed here.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" className="btn btn-secondary" onClick={clearAllFilters}>
                  Reset Search & Filters
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('register')}
                >
                  <UserPlus size={16} />
                  Register Student
                </button>
              )
            }
          />
        ) : (
          <>
            <StudentTable
              students={students}
              onView={(student) => onViewStudent(student.id)}
              onEdit={onEditStudent}
              onDelete={onDeleteStudent}
            />

            {pagination.totalPages > 1 && (
              <div className="pagination-bar">
                <span>
                  Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong>{' '}
                  ({pagination.total} total)
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
