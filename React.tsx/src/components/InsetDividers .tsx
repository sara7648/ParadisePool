import * as React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import dayjs from 'dayjs';
import TodayIcon from '@mui/icons-material/Today';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SupervisedUserCircleIcon from '@mui/icons-material/SupervisedUserCircle';
import SchoolIcon from '@mui/icons-material/School';
import RepeatIcon from '@mui/icons-material/Repeat';
import PaymentsIcon from '@mui/icons-material/Payments';
import { prettyCourseType } from './common/courseVisuals';

interface ResData {
  TeacherName: string;
  NumberOfMeeting: number;
  CoursesType: string;
  Gender: string;
  StartDate: string;
  EndDate: string;
  price: number;
  duration: number;
}

interface InsetDividersProps {
  data: ResData;
}

const Detail = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 2.5,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        color: 'primary.main',
        bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
        '& svg': { fontSize: 20 },
      }}
    >
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  </Box>
);

// A grid of a course's key facts: teacher, type, dates, time, meetings and price.
const InsetDividers: React.FC<InsetDividersProps> = ({ data }) => {
  const startDate = dayjs(data.StartDate);
  const endDate = dayjs(data.EndDate);

  const formattedDate = startDate.format('DD/MM/YYYY') + (data.EndDate ? ' – ' + endDate.format('DD/MM/YYYY') : '');
  const formattedTime = startDate.format('HH:mm') + (data.duration ? ` · ${data.duration} h` : '');

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12} sm={6}>
        <Detail icon={<SchoolIcon />} label="Teacher" value={data.TeacherName || '—'} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Detail icon={<SupervisedUserCircleIcon />} label="Course type" value={`${prettyCourseType(data.CoursesType)} · ${data.Gender}`} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Detail icon={<TodayIcon />} label="Dates" value={formattedDate} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Detail icon={<ScheduleIcon />} label="Start time" value={formattedTime} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Detail icon={<RepeatIcon />} label="Meetings" value={data.NumberOfMeeting ?? '—'} />
      </Grid>
      {data.price ? (
        <Grid item xs={12} sm={6}>
          <Detail icon={<PaymentsIcon />} label="Price" value={`₪${data.price}`} />
        </Grid>
      ) : null}
    </Grid>
  );
};

export default InsetDividers;
