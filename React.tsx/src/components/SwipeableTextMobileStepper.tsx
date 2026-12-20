import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import PoolIcon from '@mui/icons-material/Pool';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import f from '../assets/SwimmingPool/shutterstock_254911351_utgelp.jpg'
import f1 from '../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_lot_of_1.jpg'
import f2 from '../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_1.jpg'
import f3 from '../assets/SwimmingPool/water-top-1.jpg'
import WeatherWidget from './WeatherWidget';

const images = [
    f, f1, f2, f3
];

const quickLinks = [
    { title: 'Courses', text: 'Lessons for every age and level, with professional instructors.', path: '/courses', icon: <PoolIcon /> },
    { title: 'Subscription', text: 'Weekly, monthly or yearly passes for free swimming.', path: '/check-out', icon: <FavoriteIcon /> },
    { title: 'Schedule', text: 'See what is on at the pool each day of the month.', path: '/schedule', icon: <CalendarMonthIcon /> },
    { title: 'Contact us', text: 'Questions or feedback? Send us a message.', path: '/contact', icon: <ContactSupportIcon /> },
];

// The landing page: a rotating hero image, today's water temperature and quick links.
function SwipeableTextMobileStepper() {
    const [activeStep, setActiveStep] = React.useState(0);
    const maxSteps = images.length;

    React.useEffect(() => {
        const interval = setInterval(() => {
            setActiveStep((prevActiveStep) => (prevActiveStep + 1) % maxSteps);
        }, 10000);

        return () => clearInterval(interval);
    }, [maxSteps]);

    const handleNext = () => {
        setActiveStep((prevActiveStep) => (prevActiveStep + 1) % maxSteps);
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) =>
            prevActiveStep === 0 ? maxSteps - 1 : prevActiveStep - 1
        );
    };

    const arrowSx = {
        color: '#fff',
        bgcolor: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(6px)',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
    };

    return (
        <>
            <Box
                sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    minHeight: { xs: 560, md: 'calc(100vh - 72px)' },
                    maxHeight: { md: 820 },
                    display: 'flex',
                    alignItems: 'center',
                    color: '#fff',
                }}
            >
                {images.map((src, index) => (
                    <Box
                        key={src}
                        aria-hidden
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            backgroundImage: `url(${src})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            opacity: index === activeStep ? 1 : 0,
                            transform: index === activeStep ? 'scale(1.04)' : 'scale(1)',
                            transition: 'opacity 1.2s ease, transform 10s linear',
                        }}
                    />
                ))}
                <Box
                    aria-hidden
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(100deg, rgba(1,40,70,0.85) 0%, rgba(1,60,100,0.55) 45%, rgba(0,0,0,0.1) 100%)',
                    }}
                />

                <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 6, md: 8 } }}>
                    <Grid container spacing={4} alignItems="center">
                        <Grid item xs={12} md={7}>
                            <Typography
                                variant="overline"
                                sx={{ letterSpacing: '0.2em', fontWeight: 700, color: 'secondary.light' }}
                            >
                                Welcome to Paradise Pool
                            </Typography>
                            <Typography
                                variant="h2"
                                component="h1"
                                sx={{ fontSize: { xs: '2.4rem', sm: '3rem', md: '3.75rem' }, lineHeight: 1.05, mt: 1 }}
                            >
                                Swim, learn and relax all year round.
                            </Typography>
                            <Typography sx={{ mt: 2.5, fontSize: { xs: '1rem', md: '1.15rem' }, opacity: 0.9, maxWidth: 540 }}>
                                High-quality swimming facilities for all ages and skill levels.
                                Join a course, get a subscription and check the daily schedule.
                            </Typography>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
                                <Button
                                    component={RouterLink}
                                    to="/courses"
                                    variant="contained"
                                    color="secondary"
                                    size="large"
                                    endIcon={<ArrowForwardIcon />}
                                >
                                    Browse courses
                                </Button>
                                <Button
                                    component={RouterLink}
                                    to="/check-out"
                                    variant="outlined"
                                    size="large"
                                    sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
                                >
                                    Get a subscription
                                </Button>
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={5} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
                            <WeatherWidget />
                        </Grid>
                    </Grid>
                </Container>

                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)' }}
                >
                    <IconButton size="small" aria-label="Previous image" onClick={handleBack} sx={arrowSx}>
                        <KeyboardArrowLeft />
                    </IconButton>
                    {images.map((src, index) => (
                        <Box
                            key={src}
                            component="button"
                            aria-label={`Show image ${index + 1}`}
                            onClick={() => setActiveStep(index)}
                            sx={{
                                width: index === activeStep ? 28 : 10,
                                height: 10,
                                p: 0,
                                border: 0,
                                borderRadius: 5,
                                cursor: 'pointer',
                                bgcolor: index === activeStep ? '#fff' : 'rgba(255,255,255,0.5)',
                                transition: 'all 0.3s',
                            }}
                        />
                    ))}
                    <IconButton size="small" aria-label="Next image" onClick={handleNext} sx={arrowSx}>
                        <KeyboardArrowRight />
                    </IconButton>
                </Stack>
            </Box>

            <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
                <Typography variant="h4" component="h2" sx={{ mb: 1 }}>
                    Everything at the pool
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 4 }}>
                    Find what you need in one click.
                </Typography>
                <Grid container spacing={3}>
                    {quickLinks.map((link) => (
                        <Grid item xs={12} sm={6} md={3} key={link.path}>
                            <Card sx={{ height: '100%', transition: 'transform 0.2s, box-shadow 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                                <CardActionArea component={RouterLink} to={link.path} sx={{ height: '100%', p: 3, alignItems: 'flex-start' }}>
                                    <Box
                                        sx={{
                                            width: 48,
                                            height: 48,
                                            borderRadius: 3,
                                            display: 'grid',
                                            placeItems: 'center',
                                            color: 'primary.main',
                                            bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                                            mb: 2,
                                        }}
                                    >
                                        {link.icon}
                                    </Box>
                                    <Typography variant="h6">{link.title}</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {link.text}
                                    </Typography>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </>
    );
}

export default SwipeableTextMobileStepper;
