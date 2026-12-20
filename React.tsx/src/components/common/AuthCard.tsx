import { ReactNode, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Typography from '@mui/material/Typography';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import poolImage from '../../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_view_in_1.jpg';

interface AuthCardProps {
    title: string;
    subtitle: string;
    children: ReactNode;
    wide?: boolean;
}

// Two-column card for the sign-in and sign-up pages: pool picture on the left, form on the right.
export default function AuthCard({ title, subtitle, children, wide }: AuthCardProps) {
    return (
        <Card
            sx={{
                maxWidth: wide ? 1000 : 900,
                mx: 'auto',
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '5fr 6fr' },
                overflow: 'hidden',
                borderRadius: 5,
            }}
        >
            <Box
                sx={{
                    display: { xs: 'none', md: 'flex' },
                    position: 'relative',
                    backgroundImage: `linear-gradient(180deg, rgba(1,40,70,0.15) 0%, rgba(1,40,70,0.8) 100%), url(${poolImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    color: '#fff',
                    p: 5,
                    alignItems: 'flex-end',
                    minHeight: 520,
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>Paradise Pool</Typography>
                    <Typography sx={{ mt: 1, opacity: 0.9 }}>
                        Courses, subscriptions and the daily schedule, all in one place.
                    </Typography>
                </Box>
            </Box>
            <Box sx={{ p: { xs: 3, sm: 5 } }}>
                <Typography variant="h4" component="h1">{title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>{subtitle}</Typography>
                {children}
            </Box>
        </Card>
    );
}

// The eye button that shows or hides a password field.
export function usePasswordToggle() {
    const [visible, setVisible] = useState(false);
    return {
        type: visible ? 'text' : 'password',
        adornment: (
            <InputAdornment position="end">
                <IconButton
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible((v) => !v)}
                    edge="end"
                >
                    {visible ? <VisibilityOff /> : <Visibility />}
                </IconButton>
            </InputAdornment>
        ),
    };
}
