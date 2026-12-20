import { Dayjs } from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import {
  FormControl,
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material';
import { prettyCourseType } from './courseVisuals';

export interface CourseFormValues {
  TeacherName: string;
  CoursesType: string;
  Gender: string;
  StartDate: Dayjs | null;
  EndDate: Dayjs | null;
  duration: number;
  price: number;
  capacity: number;
}

interface CourseFormFieldsProps {
  course: CourseFormValues;
  courseTypes: string[];
  formErrors: { startDate: boolean; endDate: boolean };
  fail: boolean;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>,
  ) => void;
  onDateChange: (date: Dayjs | null, name: string) => void;
}

const SectionTitle = ({ children }: { children: string }) => (
  <Grid item xs={12}>
    <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>
      {children}
    </Typography>
  </Grid>
);

// The course fields shared by "Add course" and "Edit course".
export default function CourseFormFields({ course, courseTypes, formErrors, fail, onChange, onDateChange }: CourseFormFieldsProps) {
  const priceDisabled = course.CoursesType === 'free swimming' || course.CoursesType === 'SwimmingForSubscribers';
  const startError = formErrors.startDate && !fail ? 'Choose a start date' : formErrors.startDate && formErrors.endDate && fail ? 'Choose a different date' : '';
  const endError = formErrors.endDate && !fail ? 'Choose an end date after the start date' : formErrors.startDate && formErrors.endDate && fail ? 'Choose a different date' : '';

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Grid container spacing={2}>
        <SectionTitle>Course</SectionTitle>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth required>
            <InputLabel id="course-type-label">Course type</InputLabel>
            <Select
              labelId="course-type-label"
              label="Course type"
              id="course"
              name="CoursesType"
              value={Array.isArray(courseTypes) && courseTypes.includes(course.CoursesType) ? course.CoursesType : ''}
              onChange={onChange}
            >
              {(Array.isArray(courseTypes) ? courseTypes : []).map((type) => (
                <MenuItem key={type} value={type}>
                  {prettyCourseType(type)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth required>
            <InputLabel id="gender-label">Gender</InputLabel>
            <Select
              labelId="gender-label"
              label="Gender"
              id="gender"
              name="Gender"
              value={course.Gender}
              onChange={onChange}
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Teacher name"
            name="TeacherName"
            value={course.TeacherName}
            onChange={onChange}
            fullWidth
            required
          />
        </Grid>

        <SectionTitle>Dates</SectionTitle>
        <Grid item xs={12} sm={6}>
          <DateTimePicker
            label="Start date and time"
            value={course.StartDate}
            onChange={(date) => onDateChange(date, 'StartDate')}
            disablePast
            format="DD/MM/YYYY hh:mm A"
            slotProps={{ textField: { fullWidth: true, required: true, error: Boolean(startError), helperText: startError || ' ' } }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <DateTimePicker
            label="End date"
            value={course.EndDate}
            onChange={(date) => onDateChange(date, 'EndDate')}
            disablePast
            minDateTime={course.StartDate ?? undefined}
            format="DD/MM/YYYY"
            slotProps={{ textField: { fullWidth: true, required: true, error: Boolean(endError), helperText: endError || ' ' } }}
          />
        </Grid>

        <SectionTitle>Details</SectionTitle>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Duration"
            type="number"
            name="duration"
            value={course.duration}
            onChange={onChange}
            inputProps={{ min: 1, max: 10 }}
            InputProps={{ endAdornment: <InputAdornment position="end">hours</InputAdornment> }}
            fullWidth
            required
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Capacity"
            type="number"
            name="capacity"
            value={course.capacity}
            onChange={onChange}
            inputProps={{ min: 1, max: 250 }}
            InputProps={{ endAdornment: <InputAdornment position="end">people</InputAdornment> }}
            fullWidth
            required
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Price"
            type="number"
            name="price"
            value={course.price}
            disabled={priceDisabled}
            onChange={onChange}
            inputProps={{ min: 0 }}
            InputProps={{ startAdornment: <InputAdornment position="start">₪</InputAdornment> }}
            fullWidth
            required
          />
          {priceDisabled && <FormHelperText>Free for this course type</FormHelperText>}
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
}
