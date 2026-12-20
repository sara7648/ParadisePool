import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import InfoIcon from '@mui/icons-material/Info';
import PoolIcon from '@mui/icons-material/Pool';
import SchoolIcon from '@mui/icons-material/School';
import ShowerIcon from '@mui/icons-material/Shower';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import PlaceIcon from '@mui/icons-material/Place';
import PageHeader from './common/PageHeader';

const amenities = [
    { icon: <PoolIcon />, title: 'Pools for everyone', text: 'For all ages and skill levels.' },
    { icon: <SchoolIcon />, title: 'Classes and trainers', text: 'Lessons with professional instructors.' },
    { icon: <ShowerIcon />, title: 'Lockers and showers', text: 'Clean changing rooms on site.' },
    { icon: <LocalCafeIcon />, title: 'Cafe', text: 'Relax with a drink after your swim.' },
];

export default function About() {
    const [loading, setLoading] = useState(true);
    const handleLoad = () => {
        setLoading(false);
    }

    return (
        <>
            <PageHeader icon={<InfoIcon />} title="About us" subtitle="Get to know Paradise Pool." />
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                            <Typography variant="h5" component="h2" gutterBottom>
                                Welcome to our swimming pool
                            </Typography>
                            <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                                We are dedicated to providing high-quality swimming facilities for all
                                ages and skill levels. Whether you're a beginner or an experienced
                                swimmer, our pools are designed to meet your needs.
                            </Typography>
                            <Typography color="text.secondary" sx={{ lineHeight: 1.75, mt: 2 }}>
                                Our website lets you easily book swimming sessions, learn about our
                                trainers and classes, and stay updated with the latest news and events.
                            </Typography>

                            <Grid container spacing={2} sx={{ mt: 2 }}>
                                {amenities.map((item) => (
                                    <Grid item xs={12} sm={6} key={item.title}>
                                        <Stack direction="row" spacing={1.5} alignItems="flex-start">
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
                                                }}
                                            >
                                                {item.icon}
                                            </Box>
                                            <Box>
                                                <Typography sx={{ fontWeight: 600 }}>{item.title}</Typography>
                                                <Typography variant="body2" color="text.secondary">{item.text}</Typography>
                                            </Box>
                                        </Stack>
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ px: 3, py: 2 }}>
                            <PlaceIcon color="primary" />
                            <Typography variant="h6" component="h2">Find us</Typography>
                        </Stack>
                        <Box sx={{ position: 'relative', flexGrow: 1, minHeight: { xs: 320, md: 420 } }}>
                            {loading && (
                                <Skeleton variant="rectangular" sx={{ position: 'absolute', inset: 0, height: '100%' }} animation="wave" />
                            )}
                            <Box
                                component="iframe"
                                title="Map of Paradise Pool"
                                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d846.5605970089201!2d35.0423207304116!3d31.927175998376903!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzHCsDU1JzM3LjgiTiAzNcKwMDInMzAuMCJF!5e0!3m2!1siw!2sil!4v1688312649883!5m2!1siw!2sil"
                                sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                onLoad={handleLoad}
                            />
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </>
    );
}
