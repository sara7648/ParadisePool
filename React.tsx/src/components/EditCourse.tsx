import { Dayjs } from 'dayjs'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import CssBaseline from '@mui/material/CssBaseline'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import {
  FormControl,
  InputLabel,
  TextField,
  Select,
  MenuItem,
  Button,
  Grid,
  Typography,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { updateCourse, getCoursesType } from '../api/api'
import dayjs from 'dayjs'
import utcPlugin from 'dayjs/plugin/utc'

dayjs.extend(utcPlugin)

const defaultTheme = createTheme()

export default function EditCourse(props: any) {
  const [fail, setFail] = useState(false)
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
          // nav('/')
          break
        case 401:
          // nav('sign-in')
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

      const res = await updateCourse(props.prop._id, updateData)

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
    <ThemeProvider theme={defaultTheme}>
      <Dialog open={true} onClose={props.onClose} maxWidth="xs" fullWidth>
        <DialogTitle>Edit Course</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  label="Teacher Name"
                  name="TeacherName"
                  value={course.TeacherName}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel id="course-label">Course Type</InputLabel>
                  <Select
                    label="course-label"
                    id="course"
                    name="CoursesType"
                    value={course.CoursesType || ''}
                    onChange={handleChange}
                    required
                  >
                    {CoursesType.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel id="gender-label">Gender</InputLabel>
                  <Select
                    label="Gender"
                    id="gender"
                    name="Gender"
                    value={course.Gender}
                    onChange={handleChange}
                    required
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Grid container spacing={1} alignItems="center">
                  <Grid item>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateTimePicker
                        label="Start Date"
                        value={course.StartDate}
                        onChange={(date) =>
                          handleDateTimeChange(date, 'StartDate')
                        }
                        disablePast
                        format="DD/MM/YYYY hh:mm A"
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item>
                    {formErrors.startDate && !fail && (
                      <Typography variant="caption" color="error">
                        Start Date is required
                      </Typography>
                    )}
                    {formErrors.startDate && formErrors.endDate && fail && (
                      <Typography variant="caption" color="error">
                        Change date
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Grid container spacing={1} alignItems="center">
                  <Grid item>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateTimePicker
                        label="End Date"
                        value={course.EndDate}
                        onChange={(date) =>
                          handleDateTimeChange(date, 'EndDate')
                        }
                        disablePast
                        minDateTime={course.StartDate}
                        format="DD/MM/YYYY"
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item>
                    {formErrors.endDate && !fail && (
                      <Typography variant="caption" color="error">
                        End Date is required
                      </Typography>
                    )}
                    {formErrors.startDate && formErrors.endDate && fail && (
                      <Typography variant="caption" color="error">
                        Change Date
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Duration (hours)"
                  type="number"
                  name="duration"
                  value={course.duration}
                  onChange={handleChange}
                  inputProps={{
                    min: 1,
                    max: 10,
                  }}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Capacity"
                  type="number"
                  name="capacity"
                  value={course.capacity}
                  onChange={handleChange}
                  inputProps={{
                    min: 1,
                    max: 250,
                  }}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Price"
                  type="number"
                  name="price"
                  value={course.price}
                  disabled={course.CoursesType === 'Free swimming' || course.CoursesType === 'SwimmingForSubscribers'}
                  onChange={handleChange}
                  inputProps={{
                    min: 0,
                  }}
                  fullWidth
                  required
                />
                {fail && formErrors.startDate && formErrors.endDate && (
                  <><br /><Alert severity="error">
                    It is not possible to update the course at this time!!!
                  </Alert><br /></>
                )}
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={props.onClose}>Cancel</Button>
          <Button type="submit" onClick={handleSubmit} variant="contained" color="primary">
            Update Course
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  )
}