import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

interface PageHeaderProps {
    title: string;
    subtitle?: ReactNode;
    icon?: ReactNode;
    actions?: ReactNode;
}

// Title block shown at the top of every page.
export default function PageHeader({ title, subtitle, icon, actions }: PageHeaderProps) {
    return (
        <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            sx={{ mb: { xs: 3, md: 4 } }}
        >
            <Stack direction="row" spacing={2} alignItems="center">
                {icon && (
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 3,
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                            color: 'primary.main',
                            bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                        }}
                    >
                        {icon}
                    </Box>
                )}
                <Box>
                    <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                            {subtitle}
                        </Typography>
                    )}
                </Box>
            </Stack>
            {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
        </Stack>
    );
}
