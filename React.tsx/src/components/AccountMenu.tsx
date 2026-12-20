import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PersonAdd from '@mui/icons-material/PersonAdd';
import Settings from '@mui/icons-material/Settings';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import { Fragment, MouseEvent } from 'react';
import { RemoveCookie, getAmountNewReply, getDetails, updateUserDetails } from '../api/api';
import { useNavigate } from 'react-router-dom';
import CloseIcon from '@mui/icons-material/Close';
import Button from '@mui/material/Button';
import MailIcon from '@mui/icons-material/Mail';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import { Alert, Badge, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { ServerErrorState, StateView } from './common/StateViews';

interface UserDetails {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    phone: string;
    prevPassword: string;
    password: string;
}

interface TempUserDetails {
    firstName: string;
    email: string;
}

export default function AccountMenu({ userChanger, showAccountMenu, setShowAccountMenu, setIsManager }: any) {
    const nav = useNavigate();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [showModal, setShowModal] = useState(false);
    const [update, setUpdate] = useState(0);
    const [newReply, setNewReply] = useState(0);
    const [tempDetail, setTempDetail] = useState<TempUserDetails>({
        firstName: '',
        email: ''
    });
    const [details, setDetails] = useState<UserDetails>({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        phone: '',
        prevPassword: '',
        password: ''
    });

    const open = Boolean(anchorEl);

    const handleClick = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setUpdate(0);
    };

    const handleNavigation = () => {
        nav('sign-up');
    };

    const handleNavigationMessages = () => {
        nav('contact');
    };

    const handleLogOut = () => {
        setShowAccountMenu(false);
        setIsManager(false);
        RemoveCookie();
        nav('/');
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const res = await updateUserDetails(details);
        setUpdate(res);

    }

    useEffect(() => {
        const fetchDetails = async () => {
            const res = await getDetails();
            const resAmountNewReply = await getAmountNewReply();

            setNewReply(resAmountNewReply);
            setTempDetail({
                firstName: res.firstName || '',
                email: res.email || ''
            });
            setDetails({
                firstName: res.firstName || '',
                lastName: res.lastName || '',
                email: res.email || '',
                address: res.address || '',
                phone: res.phone || '',
                prevPassword: '',
                password: '',
            });
        };

        fetchDetails();
    }, [userChanger]);

    const initial = (tempDetail.firstName[0] || '?').toUpperCase();

    return (
        <Fragment>
            {showAccountMenu && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Tooltip title="Account">
                        <IconButton
                            onClick={handleClick}
                            size="small"
                            sx={{ ml: 1 }}
                            aria-label="Account menu"
                            aria-controls={open ? 'account-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                        >
                            <Badge color="error" variant="dot" overlap="circular" invisible={!(newReply > 0)}>
                                <Avatar sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontWeight: 700 }}>{initial}</Avatar>
                            </Badge>
                        </IconButton>
                    </Tooltip>
                </Box>
            )}
            <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: 'visible',
                        filter: 'drop-shadow(0px 4px 16px rgba(15,42,61,0.16))',
                        mt: 1.5,
                        minWidth: 260,
                        borderRadius: 3,
                        '&:before': {
                            content: '""',
                            display: 'block',
                            position: 'absolute',
                            top: 0,
                            right: 18,
                            width: 10,
                            height: 10,
                            bgcolor: 'background.paper',
                            transform: 'translateY(-50%) rotate(45deg)',
                            zIndex: 0,
                        },
                    },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
                <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>{initial}</Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700 }} noWrap>{tempDetail.firstName || 'My account'}</Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>{tempDetail.email}</Typography>
                    </Box>
                </Box>
                <Divider />
                {
                    newReply > 0 && <MenuItem onClick={handleNavigationMessages} sx={{ py: 1.25 }}>
                        <ListItemIcon>
                            <Badge color="error" badgeContent={newReply} max={9}>
                                <MailIcon fontSize="small" />
                            </Badge>
                        </ListItemIcon>
                        New messages
                    </MenuItem>
                }
                <MenuItem onClick={() => setShowModal(true)} sx={{ py: 1.25 }}>
                    <ListItemIcon>
                        <Settings fontSize="small" />
                    </ListItemIcon>
                    Account settings
                </MenuItem>
                <MenuItem onClick={handleNavigation} sx={{ py: 1.25 }}>
                    <ListItemIcon>
                        <PersonAdd fontSize="small" />
                    </ListItemIcon>
                    Add another account
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogOut} sx={{ py: 1.25, color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <ExitToAppIcon fontSize="small" />
                    </ListItemIcon>
                    Log out
                </MenuItem>
            </Menu>

            <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 1.5 }}>
                    {update == 200 ? 'Account settings' : 'Edit your details'}
                    <IconButton aria-label="Close" onClick={() => setShowModal(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                {(update === 0 || update === 400 || update === 421) &&
                    <DialogContent dividers>
                        <Box component="form" onSubmit={handleSubmit}>
                            {(update == 400 || update == 421) && (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    Your current password is incorrect. Please try again.
                                </Alert>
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
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
                                        Confirm with your password
                                    </Typography>
                                </Grid>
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
                    </DialogContent>}
                {![0, 200, 400, 421].includes(update) && <DialogContent dividers>
                    <ServerErrorState compact onRetry={() => setUpdate(0)} />
                </DialogContent>}
                {update == 200 && <DialogContent dividers>
                    <StateView
                        icon={<CheckCircleIcon />}
                        tone="success"
                        title="Your details were updated"
                        message="The changes are saved to your account."
                        actionLabel="Done"
                        onAction={() => setShowModal(false)}
                        compact
                    />
                </DialogContent>}
            </Dialog>


        </Fragment>
    );
}
