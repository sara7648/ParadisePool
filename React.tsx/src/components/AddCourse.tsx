import { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Divider, Stack } from '@mui/material'
import AddCircleIcon from '@mui/icons-material/AddCircle'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { addCourse, getCoursesType } from '../api/api'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import utcPlugin from 'dayjs/plugin/utc'
import PageHeader from './common/PageHeader'
import CourseFormFields from './common/CourseFormFields'

dayjs.extend(utcPlugin)

export default function AddCourse() {
  const nav = useNavigate()
  const [fail, setFail] = useState(false)
  const [saving, setSaving] = useState(false)
  const [CoursesType, setCoursesType] = useState<string[]>([])
  const [formErrors, setFormErrors] = useState({
    startDate: false,
    endDate: false,
  })

  useEffect(() => {
    const checkAdminStatus = async () => {
      const res = await getCoursesType()
      switch (res) {
        case 403:
          nav('/')
          break
        case 401:
          nav('/sign-in')
          break
        default:
          setCoursesType(res)
          break
      }
    }
    checkAdminStatus()
  }, [])

  const [course, setCourse] = useState({
    CourseName: '',
    TeacherName: '',
    NumberOfMeeting: 1,
    CoursesType: '',
    Gender: 'Male',
    StartDate: null as Dayjs | null,
    EndDate: null as Dayjs | null,
    duration: 1,
    price: 0,
    capacity: 1,
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Perform form submission validation
    if (!course.StartDate) {
      setFormErrors((prevErrors) => ({ ...prevErrors, startDate: true }))
    } else if (!course.EndDate || course.EndDate.isBefore(course.StartDate)) {
      setFormErrors((prevErrors) => ({ ...prevErrors, endDate: true }))
    } else {
      const startDate = course.StartDate
        ? course.StartDate.toISOString()
        : new Date().toISOString()
      const endDate = course.EndDate
        ? course.EndDate.toISOString()
        : new Date().toISOString()

      setSaving(true)
      const res = await addCourse(
        course.TeacherName,
        course.NumberOfMeeting,
        course.CoursesType,
        course.Gender,
        new Date(startDate),
        new Date(endDate),
        course.duration,
        course.price,
        course.capacity,
      )
      setSaving(false)

      setFormErrors({ startDate: false, endDate: false })
      if (res != false) {
        setFail(false);
        nav('/courseSchedule', { state: { res } })
      } else {
        setFail(true)
        setFormErrors({ startDate: true, endDate: true })
      }
    }
  }

  const handleChange = (event: any) => {
    const { name, value } = event.target
    setCourse((prevCourse) => ({
      ...prevCourse,
      [name as string]: value,
    }))
  }

  const handleDateTimeChange = (date: Dayjs | null, name: string) => {
    const updatedCourse = { ...course }

    switch (name) {
      case 'StartDate':
        updatedCourse.StartDate = date
        setFormErrors((prevErrors) => ({ ...prevErrors, startDate: !date }))
        break
      case 'EndDate':
        updatedCourse.EndDate = date
        setFormErrors((prevErrors) => ({
          ...prevErrors,
          endDate: date
            ? updatedCourse.StartDate
              ? date.isBefore(updatedCourse.StartDate)
              : false
            : false,
        }))
        break
      default:
        break
    }

    setCourse(updatedCourse)
  }

  return (
    <>
      <PageHeader
        icon={<AddCircleIcon />}
        title="Add a course"
        subtitle="The schedule is created from the dates and duration you choose."
        actions={
          <Button color="inherit" startIcon={<ArrowBackIcon />} onClick={() => nav('/manageCourses')}>
            Back to courses
          </Button>
        }
      />
      <Card sx={{ maxWidth: 760, mx: 'auto' }}>
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Box component="form" onSubmit={handleSubmit}>
            {fail && formErrors.startDate && formErrors.endDate && (
              <Alert severity="error" sx={{ mb: 3 }}>
                The course can't be added at this time. Try different dates.
              </Alert>
            )}
            <CourseFormFields
              course={course}
              courseTypes={CoursesType}
              formErrors={formErrors}
              fail={fail}
              onChange={handleChange}
              onDateChange={handleDateTimeChange}
            />
            <Divider sx={{ my: 3 }} />
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button color="inherit" onClick={() => nav('/manageCourses')}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={saving}
                startIcon={saving ? <CircularProgress size={18} color="inherit" /> : undefined}
              >
                {saving ? 'Adding…' : 'Add course'}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </>
  )
}
