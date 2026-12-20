import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import { updateUserDetails } from '../api/api';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import { Alert, Typography } from '@mui/material';
import { StateView } from './common/StateViews';

// Edit a user's details. Admins (on the Users page) can also change the role.
export default function DialogUpdateDetails(props: any) {

    const { details, setDetails, update, setUpdate, showModal, setShowModal } = props;
    const isAdminView = location.pathname.toLowerCase().includes('manageusers');

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const res = await updateUserDetails(details);
        setUpdate(res);

    }

    const handleClose = () => {
        setShowModal(false);
        setUpdate(400);
    };


    return (
        <Dialog open={showModal} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 1.5 }}>
                {update == 200 ? 'Details saved' : 'Edit user details'}
                <IconButton aria-label="Close" onClick={() => setShowModal(false)}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            {update == 200 ? <DialogContent dividers>
                <StateView
                    compact
                    icon={<CheckCircleIcon />}
                    tone="success"
                    title="The details were updated"
                    actionLabel="Done"
                    onAction={() => setShowModal(false)}
                />
            </DialogContent>
                :
                <DialogContent dividers>
                    <Box component="form" onSubmit={handleSubmit}>
                        {(update == 400 || update == 421) && !isAdminView && (
                            <Alert severity="error" sx={{ mb: 2 }}>The current password is incorrect.</Alert>
                        )}
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    autoComplete="given-name"
                                    name="firstName"
                                    fullWidth
                                    id="firstName"
                                    label="First name"
                                    value={details.firstName}
                                    autoFocus
                                    onChange={(e) => setDetails({ ...details, firstName: e.target.value })}
                                    inputProps={{
                                        pattern: "[A-Za-zא-ת]+",
                                        title: "Please enter only letters",
                                    }} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    id="lastName"
                                    label="Last name"
                                    name="lastName"
                                    value={details.lastName}
                                    autoComplete="family-name"
                                    onChange={(e) => setDetails({ ...details, lastName: e.target.value })}
                                    inputProps={{
                                        pattern: "[A-Za-zא-ת]+",
                                        title: "Only letters",
                                    }} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    required
                                    fullWidth
                                    id="email"
                                    label="Email address"
                                    name="email"
                                    value={details.email}
                                    autoComplete="email"
                                    onChange={(e) => setDetails({ ...details, email: e.target.value })}
                                    inputProps={{
                                        pattern: "^[a-zA-Z0-9]+@[a-zA-Z]+\\.[a-zA-Z]+$",
                                        title: "Adjust to this pattern  john@example.com",
                                    }} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    id="phone"
                                    label="Phone"
                                    name="phone"
                                    value={details.phone}
                                    autoComplete="tel"
                                    onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                                    inputProps={{
                                        pattern: "[0-9]{9,10}",
                                        title: "9 or 10 digits",
                                    }} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    id="address"
                                    label="Address"
                                    name="address"
                                    value={details.address}
                                    autoComplete="street-address"
                                    onChange={(e) => setDetails({ ...details, address: e.target.value })}
                                    inputProps={{
                                        pattern: "[a-zA-Z ]+[0-9]+",
                                        title: "Adjust to this pattern: Your address XXX(number of building)",
                                    }} />
                            </Grid>
                            {isAdminView && <Grid item xs={12}>
                                <Box sx={{ p: 2, borderRadius: 3, border: 1, borderColor: 'divider' }}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={details.role === 'admin'}
                                                onChange={(e) => setDetails({ ...details, role: e.target.checked ? 'admin' : 'user' })}
                                            />
                                        }
                                        label={<Typography sx={{ fontWeight: 600 }}>Administrator</Typography>}
                                    />
                                    <Typography variant="body2" color="text.secondary" sx={{ ml: 6 }}>
                                        Admins can manage users, courses and messages.
                                    </Typography>
                                </Box>
                            </Grid>}
                            {!isAdminView && (
                                <>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            required
                                            fullWidth
                                            name="prevPassword"
                                            label="Current password"
                                            type="password"
                                            id="prevPassword"
                                            value={details.prevPassword}
                                            autoComplete="current-password"
                                            error={update == 400 || update == 421}
                                            onChange={(e) => setDetails({ ...details, prevPassword: e.target.value })}
                                            inputProps={{
                                                pattern: "^.{6,8}$",
                                                title: "Lengthed 6-8 chars",
                                            }} />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            required
                                            fullWidth
                                            name="password"
                                            label="New password"
                                            type="password"
                                            id="password"
                                            value={details.password}
                                            autoComplete="new-password"
                                            helperText="6 to 8 characters"
                                            onChange={(e) => setDetails({ ...details, password: e.target.value })}
                                            inputProps={{
                                                pattern: "^.{6,8}$",
                                                title: "Lengthed 6-8 chars",
                                            }} />
                                    </Grid>
                                </>)}
                        </Grid>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            sx={{ mt: 3 }}
                        >
                            Save changes
                        </Button>
                    </Box>
                </DialogContent>
            }
        </Dialog>
    )
}
