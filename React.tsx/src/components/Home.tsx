import { useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import EqualizerIcon from '@mui/icons-material/Equalizer';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import InfoIcon from '@mui/icons-material/Info';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import PoolIcon from '@mui/icons-material/Pool';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import logo from '../assets/SwimmingPool/logo.png';
import SwipeableTextMobileStepper from './SwipeableTextMobileStepper';
import { GetCookie, checkIsManager } from '../api/api';
import AccountMenu from './AccountMenu';

const publicLinks = [
    { label: 'Subscription', path: '/check-out', icon: <FavoriteIcon /> },
    { label: 'Courses', path: '/courses', icon: <PoolIcon /> },
    { label: 'Schedule', path: '/schedule', icon: <CalendarMonthIcon /> },
    { label: 'Satisfaction', path: '/satisfaction', icon: <EqualizerIcon /> },
    { label: 'Contact', path: '/contact', icon: <ContactSupportIcon /> },
    { label: 'About', path: '/about', icon: <InfoIcon /> },
];
const adminLink = { label: 'Management', path: '/management', icon: <AdminPanelSettingsIcon /> };

// Admin pages live under several paths; treat them all as "Management" for the active state.
const adminPaths = ['/management', '/manageusers', '/managecourses', '/managecontact', '/addcourse', '/courseschedule'];

function Home() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isManager, setIsManager] = useState<boolean>(false);
    const [showAccountMenu, setShowAccountMenu] = useState(GetCookie() ? true : false);
    const [userChanger, setUserChanger] = useState(1);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const showInHome = location.pathname === '/';

    const fetchIsManager = async () => {
        const res = await checkIsManager();

        if (res == 200)
            setIsManager(true);
        else {
            setIsManager(false);
        }
    };

    useEffect(() => {
        fetchIsManager();
    }, []);

    useEffect(() => {
        // Check if the user has just signed in successfully
        const queryParams = new URLSearchParams(location.search);
        const isSignInSuccess = queryParams.get('success');
        setUserChanger(userChanger + 1);

        if (isSignInSuccess) {
            setShowAccountMenu(true);
            if (isSignInSuccess === 'true') {
                // Update the isManager state when the user signs in successfully
                setIsManager(true);
                navigate('/management');
            }
        }
        fetchIsManager();
    }, [location.search]);

    useEffect(() => {
        setDrawerOpen(false);
        window.scrollTo(0, 0);
    }, [location.pathname]);

    const links = isManager ? [...publicLinks, adminLink] : publicLinks;
    const path = location.pathname.toLowerCase();
    const isActive = (linkPath: string) =>
        linkPath === '/management' ? adminPaths.some((p) => path.startsWith(p)) : path.startsWith(linkPath);

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AppBar
                position="sticky"
                color="inherit"
                elevation={0}
                sx={{
                    bgcolor: (t) => alpha(t.palette.background.paper, 0.9),
                    backdropFilter: 'blur(10px)',
                    borderBottom: 1,
                    borderColor: 'divider',
                }}
            >
                <Container maxWidth="lg">
                    <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 1 }}>
                        <IconButton
                            aria-label="Open menu"
                            onClick={() => setDrawerOpen(true)}
                            sx={{ display: { md: 'none' }, mr: 0.5 }}
                        >
                            <MenuIcon />
                        </IconButton>

                        <Box
                            component={RouterLink}
                            to="/"
                            sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none', color: 'text.primary', mr: 2 }}
                        >
                            <Box component="img" src={logo} alt="" sx={{ width: 44, height: 44, objectFit: 'contain' }} />
                            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.01em', display: { xs: 'none', sm: 'block' } }}>
                                Paradise Pool
                            </Typography>
                        </Box>

                        <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
                            {links.map((link) => {
                                const active = isActive(link.path);
                                return (
                                    <Button
                                        key={link.path}
                                        component={RouterLink}
                                        to={link.path}
                                        color={active ? 'primary' : 'inherit'}
                                        aria-current={active ? 'page' : undefined}
                                        sx={{
                                            px: 1.5,
                                            color: active ? 'primary.main' : 'text.secondary',
                                            bgcolor: (t) => (active ? alpha(t.palette.primary.main, 0.08) : 'transparent'),
                                            '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.06), color: 'primary.main' },
                                        }}
                                    >
                                        {link.label}
                                    </Button>
                                );
                            })}
                        </Stack>

                        <Box sx={{ flexGrow: { xs: 1, md: 0 } }} />

                        {!showAccountMenu && (
                            <Button
                                component={RouterLink}
                                to="/sign-in"
                                variant="contained"
                                startIcon={<LockOutlinedIcon />}
                            >
                                Sign in
                            </Button>
                        )}
                        {userChanger &&
                            <AccountMenu userChanger={userChanger} showAccountMenu={showAccountMenu}
                                setShowAccountMenu={setShowAccountMenu}
                                setIsManager={setIsManager} />}
                    </Toolbar>
                </Container>
            </AppBar>

            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: 280, borderRadius: 0 } }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Box component="img" src={logo} alt="" sx={{ width: 40, height: 40, objectFit: 'contain' }} />
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>Paradise Pool</Typography>
                    </Stack>
                    <IconButton aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </Stack>
                <Divider />
                <List sx={{ px: 1 }}>
                    {links.map((link) => (
                        <ListItemButton
                            key={link.path}
                            component={RouterLink}
                            to={link.path}
                            selected={isActive(link.path)}
                            sx={{ borderRadius: 2, my: 0.25 }}
                        >
                            <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>{link.icon}</ListItemIcon>
                            <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: 600 }} />
                        </ListItemButton>
                    ))}
                </List>
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1 }}>
                {showInHome ? (
                    <SwipeableTextMobileStepper />
                ) : (
                    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
                        <Outlet />
                    </Container>
                )}
            </Box>

            <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper', py: 3 }}>
                <Container maxWidth="lg">
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                    >
                        <Stack direction="row" spacing={1} alignItems="center">
                            <PoolIcon color="primary" fontSize="small" />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>Paradise Pool</Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                            © {new Date().getFullYear()} Paradise Pool. Swim, learn and relax.
                        </Typography>
                    </Stack>
                </Container>
            </Box>
        </Box>
    );
}

export default Home;
