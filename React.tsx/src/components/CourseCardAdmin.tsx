import React, { useState, useMemo, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import BoyIcon from '@mui/icons-material/Boy';
import GirlIcon from '@mui/icons-material/Girl';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import dayjs from 'dayjs';
import AlertDialogSlide from './AlertDialogSlide';
import EditCourse from './EditCourse';
import { CapacityBar, InfoLine } from './CourseCard';
import { courseImage, prettyCourseType } from './common/courseVisuals';

interface CourseProp {
  _id?: string;
  CoursesType: string;
  Gender: string;
  capacity: number;
  register: number;
  StartDate?: string;
  EndDate: string;
  TeacherName?: string;
  price?: number;
}

interface CourseCardAdminProps {
  prop: CourseProp;
  onSave: (course: CourseProp) => void;
}

const CourseCardAdmin = React.memo<CourseCardAdminProps>(({ prop, onSave }) => {
  const course = prop;
  const handleSave = onSave;

  const endDate = useMemo(() => new Date(course.EndDate), [course.EndDate]);

  const isCourseFinished = !isNaN(endDate.getTime()) && endDate < new Date();
  const isRegistrationFull = course.capacity <= course.register;

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleDialogToggle = useCallback(() => {
    setOpenDialog(prev => !prev);
  }, []);

  const handleEditToggle = useCallback(() => {
    setOpenEditModal(prev => !prev);
  }, []);

  const status = isCourseFinished
    ? { label: 'Finished', color: 'default' as const }
    : isRegistrationFull
      ? { label: 'Full', color: 'error' as const }
      : { label: 'Open', color: 'success' as const };

  const start = course.StartDate ? dayjs(course.StartDate) : null;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', opacity: isCourseFinished ? 0.8 : 1 }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          sx={{ height: 140, filter: isCourseFinished ? 'grayscale(0.7)' : 'none' }}
          image={courseImage(course._id ?? course.CoursesType)}
        />
        <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 12, left: 12 }}>
          <Chip size="small" label={status.label} color={status.color} sx={status.color === 'default' ? { bgcolor: 'rgba(255,255,255,0.92)' } : undefined} />
          <Chip
            size="small"
            icon={course.Gender === 'Male' ? <BoyIcon /> : <GirlIcon />}
            label={course.Gender}
            sx={{ bgcolor: 'rgba(255,255,255,0.92)' }}
          />
        </Stack>
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2">
          {prettyCourseType(course.CoursesType)}
        </Typography>
        <Stack spacing={0.75} sx={{ mb: 2 }}>
          {course.TeacherName && <InfoLine icon={<SchoolIcon />}>{course.TeacherName}</InfoLine>}
          {start && (
            <InfoLine icon={<EventIcon />}>
              {start.format('DD MMM')} – {dayjs(course.EndDate).format('DD MMM YYYY')}
            </InfoLine>
          )}
        </Stack>
        <CapacityBar register={course.register} capacity={course.capacity} />
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
        <Button fullWidth variant="outlined" startIcon={<VisibilityIcon />} onClick={handleDialogToggle}>
          Details
        </Button>
        <Button fullWidth variant="contained" startIcon={<EditIcon />} onClick={handleEditToggle}>
          Edit
        </Button>
      </CardActions>
      {openDialog && <AlertDialogSlide prop={course} onClose={handleDialogToggle} />}
      {openEditModal && <EditCourse prop={course} onClose={handleEditToggle} onSave={handleSave} />}
    </Card>
  );
});

export default CourseCardAdmin;
