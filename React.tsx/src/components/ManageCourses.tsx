import { useEffect, useMemo, useState } from 'react'
import { getManageCourses } from '../api/api'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import AddIcon from '@mui/icons-material/Add'
import PoolIcon from '@mui/icons-material/Pool'
import { useNavigate } from 'react-router-dom'
import CourseCardAdmin from './CourseCardAdmin'
import PageHeader from './common/PageHeader'
import { ServerErrorState, StateView } from './common/StateViews'
import { CourseGridSkeleton } from './Courses'

type Filter = 'all' | 'active' | 'finished'

export default function ManageCourses() {
  // null while loading; an array once loaded; anything else means the request failed.
  const [courses, setCourses] = useState<any[] | null | number | undefined>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setCourses(null)
    try {
      const res = await getManageCourses()
      setCourses(res)
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCourses(undefined)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const handleSubmit = () => {
    navigate('/AddCourse')
  }

  const handleCourseUpdate = (updatedCourse: any) => {
    setCourses((prevCourses) =>
      Array.isArray(prevCourses)
        ? prevCourses.map((course: any) => course._id === updatedCourse._id ? updatedCourse : course)
        : prevCourses
    )
  }

  const visible = useMemo(() => {
    if (!Array.isArray(courses)) return []
    const now = new Date()
    return courses.filter((c: any) => {
      const finished = c.EndDate ? new Date(c.EndDate) < now : false
      return filter === 'all' || (filter === 'finished' ? finished : !finished)
    })
  }, [courses, filter])

  return (
    <>
      <PageHeader
        icon={<PoolIcon />}
        title="Manage courses"
        subtitle={Array.isArray(courses) ? `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} in total` : 'Add, edit and review courses.'}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleSubmit}>
            Add course
          </Button>
        }
      />

      {Array.isArray(courses) && courses.length > 0 && (
        <ToggleButtonGroup
          size="small"
          exclusive
          value={filter}
          onChange={(_e, v) => v && setFilter(v)}
          sx={{ mb: 3 }}
          aria-label="Filter courses"
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="active">Active</ToggleButton>
          <ToggleButton value="finished">Finished</ToggleButton>
        </ToggleButtonGroup>
      )}

      {courses === null ? (
        <CourseGridSkeleton />
      ) : !Array.isArray(courses) ? (
        <Paper variant="outlined"><ServerErrorState onRetry={fetchCourses} /></Paper>
      ) : courses.length === 0 ? (
        <Paper variant="outlined">
          <StateView
            icon={<PoolIcon />}
            title="No courses yet"
            message="Create the first course and it will appear here and on the public Courses page."
            actionLabel="Add course"
            onAction={handleSubmit}
          />
        </Paper>
      ) : visible.length === 0 ? (
        <Paper variant="outlined">
          <StateView compact icon={<PoolIcon />} title={`No ${filter} courses`} message="Try another filter." />
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {visible.map((cardData: any, index: number) => (
            <Grid item xs={12} sm={6} md={4} key={cardData._id ?? index}>
              <CourseCardAdmin prop={cardData} onSave={handleCourseUpdate} />
            </Grid>
          ))}
        </Grid>
      )}
    </>
  )
}
