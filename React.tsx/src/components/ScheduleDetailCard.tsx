import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import BoyIcon from '@mui/icons-material/Boy';
import GirlIcon from '@mui/icons-material/Girl';
import { prettyCourseType } from './common/courseVisuals';

const time = (value: string) =>
    new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// One session in the schedule's day panel. The colour matches the session's colour in the calendar.
export default function ScheduleDetailCard(props: { props: any; color?: string }) {
    const schedule = props.props;
    const course = schedule.Course || {};
    const color = props.color || '#78909C';

    return (
        <Box
            sx={{
                p: 2,
                borderRadius: 3,
                border: 1,
                borderColor: 'divider',
                borderLeft: `5px solid ${color}`,
                bgcolor: alpha(color, 0.04),
            }}
        >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                <Typography sx={{ fontWeight: 700 }}>{prettyCourseType(course.CoursesType) || 'Session'}</Typography>
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary', flexShrink: 0 }}>
                    <AccessTimeFilledIcon sx={{ fontSize: 16 }} />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {time(schedule.TimeBegin)} – {time(schedule.TimeEnd)}
                    </Typography>
                </Stack>
            </Stack>
            <Stack direction="row" spacing={2} sx={{ mt: 1, color: 'text.secondary', flexWrap: 'wrap' }}>
                {course.TeacherName && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                        <SchoolIcon sx={{ fontSize: 16 }} />
                        <Typography variant="body2">{course.TeacherName}</Typography>
                    </Stack>
                )}
                {course.Gender && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                        {course.Gender === 'Male' ? <BoyIcon sx={{ fontSize: 18 }} /> : <GirlIcon sx={{ fontSize: 18 }} />}
                        <Typography variant="body2">{course.Gender}</Typography>
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}
