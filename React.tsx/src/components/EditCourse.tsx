import { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { updateCourse, getCoursesType } from '../api/api'
import dayjs from 'dayjs'
import utcPlugin from 'dayjs/plugin/utc'
import CourseFormFields from './common/CourseFormFields'

dayjs.extend(utcPlugin)

export default function EditCourse(props: any) {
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
          break
        case 401:
          break
        default:
          setCoursesType(res)
          break
      }
    }
    checkAdminStatus()
  }, [])

  const [course, setCourse] = useState({
    TeacherName: props.prop.TeacherName || '',
    NumberOfMeeting: props.prop.NumberOfMeeting || 1,
    CoursesType: props.prop.CoursesType || '',
    Gender: props.prop.Gender || 'Male',
    StartDate: props.prop.StartDate ? dayjs(props.prop.StartDate) : null,
    EndDate: props.prop.EndDate ? dayjs(props.prop.EndDate) : null,
    duration: props.prop.duration || 1,
    price: props.prop.price || 0,
    capacity: props.prop.capacity || 1,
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

      const updateData = {
        TeacherName: course.TeacherName,
        NumberOfMeeting: course.NumberOfMeeting,
        CoursesType: course.CoursesType,
        Gender: course.Gender,
        StartDate: startDate,
        EndDate: endDate,
        duration: course.duration,
        price: course.price,
        capacity: course.capacity,
      }

      setSaving(true)
      const res = await updateCourse(props.prop._id, updateData)
      setSaving(false)

      if (res && typeof res === 'object' && '_id' in res) {
        setFail(false)
        props.onSave(res)
        props.onClose()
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
    <Dialog open={true} onClose={props.onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 1.5 }}>
        Edit course
        <IconButton aria-label="Close" onClick={props.onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box component="form" id="edit-course-form" onSubmit={handleSubmit}>
          {fail && formErrors.startDate && formErrors.endDate && (
            <Alert severity="error" sx={{ mb: 3 }}>
              The course can't be updated at this time. Try different dates.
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
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={props.onClose} color="inherit">Cancel</Button>
        <Button
          type="submit"
          form="edit-course-form"
          variant="contained"
          disabled={saving}
          startIcon={saving ? <CircularProgress size={18} color="inherit" /> : undefined}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
