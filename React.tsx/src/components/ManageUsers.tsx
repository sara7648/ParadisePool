import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import SearchIcon from '@mui/icons-material/Search';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Dispatch, useEffect, useMemo, useState } from 'react';
import { getUsers, getAllUserDetails, deleteUser, getEnrollment, checkIsManager } from '../api/api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Chip from '@mui/material/Chip';
import DialogUpdateDetails from './DialogUpdateDetails';
import { Alert, Button, CircularProgress } from '@mui/material';
import PageHeader from './common/PageHeader';
import { LoadingState, StateView } from './common/StateViews';
import { prettyCourseType } from './common/courseVisuals';

function createData(
  id: string,
  firstName: string,
  lastName: string,
  address: string,
  email: string,
  phone: string,
  role: string,
) {
  return {
    id,
    firstName,
    lastName,
    address,
    email,
    phone,
    role,
  };
}

const scoreLabels = [
  { key: 'Service', label: 'Service' },
  { key: 'Cleanly', label: 'Cleanliness' },
  { key: 'lessons', label: 'Lessons' },
  { key: 'Availability', label: 'Availability' },
  { key: 'Staff', label: 'Staff' },
];

const DetailBlock = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box sx={{ p: 2, height: '100%', borderRadius: 3, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
    <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>{title}</Typography>
    <Box sx={{ mt: 1 }}>{children}</Box>
  </Box>
);

function Row(props: { row: ReturnType<typeof createData>, setDelete: Dispatch<React.SetStateAction<boolean>>, setOpenDeleted: Dispatch<React.SetStateAction<boolean>>, setSuccessDelete: Dispatch<React.SetStateAction<string>> }) {
  const { setDelete, setOpenDeleted, setSuccessDelete } = props;
  const [row, setRow] = useState(props.row);
  const [open, setOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [subscription, setSubscription] = useState<string | null>("");
  const [scores, setScores] = useState<{ label: string; value: number }[]>([]);
  const [edit, setEdit] = useState(false);
  const [update, setUpdate] = useState(0);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchUserDetails = async (email: string) => {
    setLoadingDetails(true);
    const details = await getAllUserDetails(email);
    setUserDetails(details);
    setLoadingDetails(false);
  };

  useEffect(() => {
    if (userDetails) {
      setSubscription(userDetails.subscription?.SubscriptionType || null);
    }

    if (userDetails?.satisfaction?.length > 0) {
      const amount = userDetails.satisfaction.length;
      setScores(scoreLabels.map(({ key, label }) => ({
        label,
        value: Math.round(userDetails.satisfaction.reduce((acc: number, c: any) => acc + (parseInt(c?.[key]) || 0), 0) / amount),
      })));
    }
  }, [userDetails]);

  const handleRowClick = async () => {
    if (!open) {
      await fetchUserDetails(row.email);
    }
    setOpen(!open);
  };

  const handleEditClick = () => {
    setEdit(!edit);
  };

  const handleDeleteClick = async () => {
    setDeleting(true);
    const res = await deleteUser(row.id);
    setDeleting(false);
    setOpenDelete(false);
    setOpenDeleted(true);
    if (res == 200) {
      setSuccessDelete("The user was deleted.");
      setDelete((d) => !d);

    } else {

      setSuccessDelete("The user couldn't be deleted. Please try again later.");
    }
  };

  const fullName = `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim();
  const isAdmin = row.role == "admin";

  return (
    <React.Fragment>
      <TableRow hover sx={{ '& > *': { borderBottom: open ? 'unset' : undefined } }}>
        <TableCell padding="checkbox" sx={{ pl: 1 }}>
          <Tooltip title={open ? 'Hide details' : 'Show details'}>
            <IconButton aria-label="expand row" size="small" onClick={handleRowClick} disabled={loadingDetails}>
              {loadingDetails ? <CircularProgress size={18} /> : open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </Tooltip>
        </TableCell>
        <TableCell component="th" scope="row">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ width: 36, height: 36, bgcolor: (t) => alpha(t.palette.primary.main, 0.12), color: 'primary.main', fontWeight: 700, fontSize: 15 }}>
              {(row.firstName?.[0] || '?').toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600 }} noWrap>{fullName || '—'}</Typography>
              <Typography variant="body2" color="text.secondary" noWrap>{row.email}</Typography>
            </Box>
          </Stack>
        </TableCell>
        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{row.phone}</TableCell>
        <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>{row.address}</TableCell>
        <TableCell>
          <Chip size="small" label={isAdmin ? 'Admin' : 'User'} color={isAdmin ? 'secondary' : 'default'} variant={isAdmin ? 'filled' : 'outlined'} />
        </TableCell>
        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
          <Tooltip title="Edit">
            <IconButton onClick={handleEditClick} aria-label={`Edit ${fullName}`}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton onClick={() => { setOpenDelete(true); }} aria-label={`Delete ${fullName}`} sx={{ '&:hover': { color: 'error.main' } }}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell sx={{ py: 0, bgcolor: '#F7FAFC' }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Grid container spacing={2} sx={{ py: 2 }}>
              <Grid item xs={12} md={3}>
                <DetailBlock title="Subscription">
                  {subscription ? (
                    <Stack spacing={1} alignItems="flex-start">
                      <Chip label={subscription} color="success" />
                      {userDetails?.subscription?.EndDate && (
                        <Typography variant="body2" color="text.secondary">
                          Until {new Date(userDetails.subscription.EndDate).toLocaleDateString()}
                        </Typography>
                      )}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">No active subscription</Typography>
                  )}
                </DetailBlock>
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailBlock title="Average feedback">
                  {scores.length > 0 ? (
                    <Stack spacing={1}>
                      {scores.map((s) => (
                        <Box key={s.label}>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2">{s.label}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{s.value}</Typography>
                          </Stack>
                          <LinearProgress variant="determinate" value={Math.min(100, s.value)} sx={{ height: 6, borderRadius: 3 }} />
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">No feedback yet</Typography>
                  )}
                </DetailBlock>
              </Grid>
              <Grid item xs={12} md={5}>
                <DetailBlock title="Courses">
                  {userDetails?.adaptedCourses?.length > 0 ? (
                    <Table size="small" aria-label="Courses">
                      <TableHead>
                        <TableRow>
                          <TableCell>Course</TableCell>
                          <TableCell>Teacher</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {userDetails.adaptedCourses.map((course: any, index: any) => {
                          const active = new Date(course.EndDate) > new Date();
                          return (
                            <TableRow key={index}>
                              <TableCell>{prettyCourseType(course.CoursesType)}</TableCell>
                              <TableCell>{course.TeacherName}</TableCell>
                              <TableCell>
                                <Chip size="small" label={active ? 'Active' : 'Ended'} color={active ? 'success' : 'default'} variant="outlined" />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  ) : (
                    <Typography variant="body2" color="text.secondary">Not registered to any course</Typography>
                  )}
                </DetailBlock>
              </Grid>
            </Grid>
          </Collapse>
        </TableCell>
      </TableRow>
      {edit && <DialogUpdateDetails details={row} setDetails={setRow} update={update} setUpdate={setUpdate} showModal={edit} setShowModal={setEdit} />}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete this user?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <b>{fullName || row.email}</b> will be removed permanently. This can't be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteClick}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={18} color="inherit" /> : <DeleteIcon />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}


export default function ManageUsers() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [deleteIt, setDelete] = useState(false);
  const nav = useNavigate();
  const location = useLocation();
  const [openDeleted, setOpenDeleted] = useState(false);
  const [successDelete, setSuccessDelete] = useState("Try Later...:(");
  const [query, setQuery] = useState('');
  const isRegisters = location.pathname.toLowerCase() == '/managecourses/viewregisters';

  useEffect(() => {

    const fetchIsManager = async () => {
      const res = await checkIsManager();
      if (res != 200)
        nav('/sign-in');
    };
    fetchIsManager();

    const checkAdminStatus = async () => {
      let res = !isRegisters ? await getUsers() : await getEnrollment("0");
      switch (res) {
        case 403:
          nav('/');
          break;
        case 401:
          nav('/sign-in');
          break;
        default:
          if (isRegisters && Array.isArray(res)) {
            res = res.map((u: any) => u.user);
          }
          if (Array.isArray(res)) {
            const usersData: ReturnType<typeof createData>[] = res.map(
              (row: any) =>
                createData(
                  row._id,
                  row.firstName,
                  row.lastName,
                  row.address,
                  row.email,
                  row.phone,
                  row.role
                )
            );
            setRows(usersData);
          } else {
            nav('/sign-in');
          }
          break;
      }
    };
    checkAdminStatus();
  }, [deleteIt]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      `${r.firstName} ${r.lastName} ${r.email} ${r.phone}`.toLowerCase().includes(q));
  }, [rows, query]);

  const deletedOk = successDelete.startsWith('The user was deleted');

  return (
    <>
      <PageHeader
        icon={<PeopleAltIcon />}
        title={isRegisters ? 'Course registrations' : 'Users'}
        subtitle={rows ? `${rows.length} ${rows.length === 1 ? 'person' : 'people'}` : undefined}
        actions={isRegisters && (
          <Button component={Link} to="/manageCourses" color="inherit" startIcon={<ArrowBackIcon />}>
            Back to courses
          </Button>
        )}
      />

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        {rows !== null && rows.length > 0 && (
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <TextField
              size="small"
              placeholder="Search by name, email or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ width: { xs: '100%', sm: 360 } }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
              inputProps={{ 'aria-label': 'Search users' }}
            />
          </Box>
        )}

        {rows === null ? (
          <LoadingState label="Loading users…" />
        ) : rows.length === 0 ? (
          <StateView icon={<PeopleAltIcon />} title="No users yet" message="People who sign up will appear here." />
        ) : filtered.length === 0 ? (
          <StateView compact icon={<SearchIcon />} title="No matches" message={`Nobody matches "${query}".`} />
        ) : (
          <TableContainer>
            <Table aria-label="Users">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" />
                  <TableCell>Name</TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Phone</TableCell>
                  <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>Address</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((user) => (
                  <Row key={user.email} row={user} setDelete={setDelete} setOpenDeleted={setOpenDeleted} setSuccessDelete={setSuccessDelete} />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Snackbar
        open={openDeleted}
        autoHideDuration={5000}
        onClose={() => setOpenDeleted(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={deletedOk ? 'success' : 'error'} variant="filled" onClose={() => setOpenDeleted(false)}>
          {successDelete}
        </Alert>
      </Snackbar>
    </>
  );
}
