import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import PoolIcon from '@mui/icons-material/Pool';
import InsetDividers from './InsetDividers ';
import { StateView } from './common/StateViews';

const columns: GridColDef[] = [
  { field: 'id', headerName: '#', width: 70 },
  {
    field: 'Date',
    headerName: 'Date',
    flex: 1,
    minWidth: 120,
    valueGetter: (params) => dayjs(params.row.TimeBegin).format('ddd, DD/MM/YYYY'),
  },
  {
    field: 'TimeBegin',
    headerName: 'Starts',
    flex: 1,
    minWidth: 90,
    valueFormatter: (params) => dayjs(params.value as string).format('HH:mm'),
  },
  {
    field: 'TimeEnd',
    headerName: 'Ends',
    flex: 1,
    minWidth: 90,
    valueFormatter: (params) => dayjs(params.value as string).format('HH:mm'),
  },
];

// Shown after a course is added: the new course and the sessions created for it.
export default function CourseSchedule() {
  const location = useLocation();
  const res = location.state?.res;

  if (!Array.isArray(res) || !res[0]) {
    return (
      <Paper variant="outlined" sx={{ maxWidth: 560, mx: 'auto' }}>
        <StateView
          icon={<PoolIcon />}
          title="No new course to show"
          message="This page shows a course right after you add it."
          actionLabel="Go to courses"
          actionTo="/manageCourses"
        />
      </Paper>
    );
  }

  const resSchedule = Array.isArray(res[1]) ? res[1] : [];
  const rowsWithId = resSchedule.map((row: any, index: any) => ({ ...row, id: index + 1 }));

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          borderColor: 'success.light',
          bgcolor: (t) => alpha(t.palette.success.main, 0.05),
        }}
      >
        <CheckCircleIcon color="success" sx={{ fontSize: 44 }} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="h1">The course was added</Typography>
          <Typography color="text.secondary">
            {rowsWithId.length} {rowsWithId.length === 1 ? 'session was' : 'sessions were'} added to the schedule.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={RouterLink} to="/AddCourse" variant="outlined" startIcon={<AddIcon />}>
            Add another
          </Button>
          <Button component={RouterLink} to="/manageCourses" variant="contained">
            All courses
          </Button>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" component="h2" sx={{ mb: 2 }}>Course details</Typography>
              <InsetDividers data={res[0]} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" component="h2" sx={{ mb: 2 }}>Sessions</Typography>
              <Box sx={{ height: 420, width: '100%' }}>
                <DataGrid
                  rows={rowsWithId}
                  columns={columns}
                  disableRowSelectionOnClick
                  sx={{ border: 0, '& .MuiDataGrid-columnHeaders': { bgcolor: '#F7FAFC' } }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
