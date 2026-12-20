import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { getCoursesType, getSchedule } from '../api/api';
import { useEffect, useRef, useState } from 'react';
import { CustomButtonInput } from '@fullcalendar/core/index.js';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DownloadIcon from '@mui/icons-material/Download';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import ScheduleDetailCard from './ScheduleDetailCard';
import PageHeader from './common/PageHeader';
import { LoadingState, ServerErrorState, StateView } from './common/StateViews';
import { colorForCourseType, prettyCourseType } from './common/courseVisuals';
import { PDFDownloadLink, Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

// Styles for the downloadable PDF of the month's schedule.
const styles = StyleSheet.create({
  page: {
    backgroundColor: '#ffffff',
    padding: 28,
  },
  title: {
    fontSize: 20,
    marginBottom: 4,
    color: '#0277BD',
  },
  subtitle: {
    fontSize: 10,
    color: '#4A6275',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E1EAF0',
    borderBottomStyle: 'solid',
    paddingVertical: 6,
    fontSize: 11,
  },
  header: {
    flexDirection: 'row',
    paddingVertical: 6,
    fontSize: 10,
    color: '#4A6275',
    borderBottomWidth: 1,
    borderBottomColor: '#0277BD',
    borderBottomStyle: 'solid',
  },
  course: {
    width: '70%',
  },
  date: {
    width: '30%',
  },
});

const MyDoc = ({ events }: { events: any[] }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>Paradise Pool schedule</Text>
      <Text style={styles.subtitle}>{events.length} sessions</Text>
      <View style={styles.header}>
        <Text style={styles.course}>Session</Text>
        <Text style={styles.date}>Date</Text>
      </View>
      {events.map((event: any, index: any) => (
        <View style={styles.row} key={index}>
          <Text style={styles.course}>{event.title}</Text>
          <Text style={styles.date}>{event.date}</Text>
        </View>
      ))}
    </Page>
  </Document>
);

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function ColumnSpanningDerived() {
  const [schedule, setSchedule] = useState([]);
  const [courseTypes, setCourseTypes] = useState<string[]>([]);
  const [error, setError] = useState("");
  const calendarRef = useRef<FullCalendar | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [clickedDateEvents, setClickedDateEvents] = useState<any[]>([]);

  const getEventColor = (courseType: string) => colorForCourseType(courseTypes, courseType);

  const fetchSchedule = async (date: Date) => {
    try {
      const res = await getSchedule(date);

      if (res === undefined) {
        setError("Ooops... Fail to connect server, try later...");
      }
      setSchedule(res);
    }
    catch (error) {
      setError("Ooops... Fail to connect server, try later...");
    }

  };

  const fetchInitialSchedule = async () => {
    if (calendarRef.current) {
      const currentDate = calendarRef.current.getApi().getDate();
      const res = await getSchedule(currentDate);
      if (res === undefined) {
        setError("Ooops... Fail to connect server, try later...");
      } else {
        setSchedule(res);
        setSelectedDate(currentDate); // Start on today's date
        setClickedDateEvents(Array.isArray(res) ? res.filter((course: any) => sameDay(new Date(course.TimeBegin), currentDate)) : []);
      }
    }
  };

  useEffect(() => {
    const fetchCourseTypes = async () => {
      const types = await getCoursesType();
      setCourseTypes(types);
    };

    fetchCourseTypes();
    fetchInitialSchedule();
  }, []);

  const handlePrevMonthClick = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.prev();
      const currentDate = calendarApi.getDate();
      fetchSchedule(currentDate);
    }
  };

  const handleNextMonthClick = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.next();
      const currentDate = calendarApi.getDate();
      fetchSchedule(currentDate);
    }
  };

  const handleTodayClick = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.today();
      const currentDate = calendarApi.getDate();
      fetchSchedule(currentDate);
    }
  };

  const handleDateClick = (arg: Date | any) => {
    const d = new Date(arg);
    let clickedDate: Date;
    if (arg.toString() === d.toString()) {
      d.setHours(0);
      d.setMinutes(0);
      d.setSeconds(0);
      d.setMilliseconds(0);
      clickedDate = d;
    } else {
      clickedDate = arg.date;
    }

    setSelectedDate(clickedDate);

    // All sessions that start on the clicked day
    const clickedDateEvents = (Array.isArray(schedule) ? schedule : []).filter((course: any) =>
      sameDay(new Date(course.TimeBegin), clickedDate));

    setClickedDateEvents(clickedDateEvents);
  };


  const customButtons: { [name: string]: CustomButtonInput } = {
    prev: {
      text: '‹',
      click: handlePrevMonthClick,
    },
    next: {
      text: '›',
      click: handleNextMonthClick,
    },
    today: {
      text: 'Today',
      click: handleTodayClick,
    },
  };

  const events = Array.isArray(schedule)
    ? schedule.map((course: any) => {
      const timeBegin = new Date(course.TimeBegin);
      const courseType = course.Course ? course.Course.CoursesType : 'N/A';
      const eventColor = getEventColor(courseType);

      return {
        title: prettyCourseType(courseType) + ' ' + timeBegin.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        color: eventColor,
        date: timeBegin.toISOString().substring(0, 10),
      };
    }) : [];

  const sortedDayEvents = [...clickedDateEvents].sort(
    (a, b) => new Date(a.TimeBegin).getTime() - new Date(b.TimeBegin).getTime());

  const retry = () => {
    setError('');
    // The calendar mounts again once the error is cleared; wait a tick for its ref.
    setTimeout(fetchInitialSchedule, 0);
  };

  return (
    <>
      <PageHeader
        icon={<CalendarMonthIcon />}
        title="Pool schedule"
        subtitle="Pick a day to see its sessions."
        actions={!error && (
          <PDFDownloadLink document={<MyDoc events={events} />} fileName="schedule.pdf" style={{ textDecoration: 'none' }}>
            {({ loading }) => (
              <Button variant="outlined" startIcon={<DownloadIcon />} disabled={loading}>
                {loading ? 'Preparing PDF…' : 'Download PDF'}
              </Button>
            )}
          </PDFDownloadLink>
        )}
      />

      {error ? (
        <Paper variant="outlined"><ServerErrorState onRetry={retry} /></Paper>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: { xs: 1.5, sm: 2.5 } }}>
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, interactionPlugin]}
                dateClick={handleDateClick}
                weekends={true}
                events={events}
                customButtons={customButtons}
                height="auto"
                dayMaxEvents={3}
                eventDisplay="list-item"
              />
              {Array.isArray(courseTypes) && courseTypes.length > 0 && (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 2 }}>
                  {courseTypes.map((type) => (
                    <Chip
                      key={type}
                      size="small"
                      variant="outlined"
                      label={prettyCourseType(type)}
                      icon={<Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: getEventColor(type), ml: '8px !important' }} />}
                    />
                  ))}
                </Stack>
              )}
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 2.5, position: { md: 'sticky' }, top: { md: 96 } }}>
              {!selectedDate ? (
                <LoadingState compact label="Loading the schedule…" />
              ) : (
                <>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                    {selectedDate.toLocaleDateString('en-GB', { weekday: 'long' })}
                  </Typography>
                  <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
                    {selectedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Typography>
                  {sortedDayEvents.length > 0 ? (
                    <Stack spacing={1.5}>
                      {sortedDayEvents.map((event: any, index: number) => (
                        <ScheduleDetailCard
                          key={event._id ?? index}
                          props={event}
                          color={getEventColor(event.Course?.CoursesType)}
                        />
                      ))}
                    </Stack>
                  ) : (
                    <StateView
                      compact
                      icon={<EventBusyIcon />}
                      title="No sessions on this day"
                      message="Choose another day in the calendar."
                    />
                  )}
                </>
              )}
            </Card>
          </Grid>
        </Grid>
      )}
    </>
  );
}
