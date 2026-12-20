import { useState } from 'react';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';
import BoyIcon from '@mui/icons-material/Boy';
import GirlIcon from '@mui/icons-material/Girl';
import dayjs from 'dayjs';
import AlertDialogSlide from './AlertDialogSlide';
import { courseImage, prettyCourseType } from './common/courseVisuals';

// Small "icon + text" line used inside course cards.
export const InfoLine = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary', '& svg': { fontSize: 18 } }}>
    {icon}
    <Typography variant="body2" component="span">{children}</Typography>
  </Stack>
);

// "7 of 20 spots taken" with a bar that turns orange and then red as the course fills.
export const CapacityBar = ({ register, capacity }: { register: number; capacity: number }) => {
  const taken = Number(register) || 0;
  const total = Number(capacity) || 0;
  const percent = total > 0 ? Math.min(100, (taken / total) * 100) : 0;
  const color = percent >= 100 ? 'error' : percent >= 75 ? 'warning' : 'primary';
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">Spots taken</Typography>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>{taken} / {total}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={percent} color={color} sx={{ height: 6, borderRadius: 3 }} />
    </Box>
  );
};

// A course as the backend returns it (see Nest/src/Schemas/courses/courses.ts).
export interface Course {
  _id?: string;
  TeacherName: string;
  NumberOfMeeting?: number;
  CoursesType: string;
  Gender: string;
  StartDate?: string;
  EndDate?: string;
  duration?: number;
  price: number;
  capacity: number;
  register: number;
}

export default function CourseCard(props: { prop: Course }) {

  const [openDialog, setOpenDialog] = useState(false);
  const course = props.prop;
  const isRegistrationFull = course.capacity <= course.register;
  const show = course.CoursesType != 'SwimmingForSubscribers' && course.CoursesType != 'free swimming';

  const handleDialogToggle = () => {
    setOpenDialog(!openDialog);
  };

  const start = course.StartDate ? dayjs(course.StartDate) : null;
  const end = course.EndDate ? dayjs(course.EndDate) : null;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia sx={{ height: 180 }} image={courseImage(course._id ?? course.CoursesType)} />
        <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 12, left: 12 }}>
          <Chip
            size="small"
            icon={course.Gender === 'Male' ? <BoyIcon /> : <GirlIcon />}
            label={course.Gender}
            sx={{ bgcolor: 'rgba(255,255,255,0.92)' }}
          />
          {isRegistrationFull && <Chip size="small" color="error" label="Full" />}
        </Stack>
        {show && course.price > 0 && (
          <Chip
            label={`₪${course.price}`}
            color="primary"
            sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 700 }}
          />
        )}
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2">
          {prettyCourseType(course.CoursesType)}
        </Typography>
        <Stack spacing={0.75} sx={{ mb: 2 }}>
          {course.TeacherName && <InfoLine icon={<SchoolIcon />}>{course.TeacherName}</InfoLine>}
          {start && (
            <InfoLine icon={<EventIcon />}>
              {start.format('DD MMM')}{end ? ` – ${end.format('DD MMM YYYY')}` : ''}
            </InfoLine>
          )}
        </Stack>
        {course.capacity > 0 && <CapacityBar register={course.register} capacity={course.capacity} />}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        {isRegistrationFull ? (
          <Button fullWidth variant="outlined" color="error" disabled>
            Registration is closed
          </Button>
        ) : (
          <Button fullWidth variant="contained" onClick={handleDialogToggle}>
            More details
          </Button>
        )}
      </CardActions>
      {openDialog && <AlertDialogSlide prop={course} show={show} onClose={handleDialogToggle} />}
    </Card>
  );
}
