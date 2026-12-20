import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import InboxIcon from '@mui/icons-material/Inbox';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Link as RouterLink } from 'react-router-dom';

type Tone = 'primary' | 'error' | 'warning' | 'success' | 'info';

interface StateViewProps {
    icon?: ReactNode;
    title: string;
    message?: ReactNode;
    actionLabel?: string;
    actionTo?: string;
    onAction?: () => void;
    tone?: Tone;
    compact?: boolean;
}

// A centred message with an icon and an optional action, for empty, error and info states.
export function StateView({ icon, title, message, actionLabel, actionTo, onAction, tone = 'primary', compact }: StateViewProps) {
    return (
        <Box
            sx={{
                textAlign: 'center',
                py: compact ? 4 : { xs: 6, md: 8 },
                px: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
            }}
        >
            <Box
                sx={{
                    width: compact ? 56 : 72,
                    height: compact ? 56 : 72,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    color: `${tone}.main`,
                    bgcolor: (t) => alpha(t.palette[tone].main, 0.1),
                    '& svg': { fontSize: compact ? 28 : 36 },
                }}
            >
                {icon ?? <InboxIcon />}
            </Box>
            <Typography variant={compact ? 'subtitle1' : 'h6'} sx={{ fontWeight: 700 }}>
                {title}
            </Typography>
            {message && (
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
                    {message}
                </Typography>
            )}
            {actionLabel && (actionTo || onAction) && (
                actionTo ? (
                    <Button component={RouterLink} to={actionTo} variant="contained" sx={{ mt: 1 }}>
                        {actionLabel}
                    </Button>
                ) : (
                    <Button onClick={onAction} variant="contained" sx={{ mt: 1 }}>
                        {actionLabel}
                    </Button>
                )
            )}
        </Box>
    );
}

export function ServerErrorState({ compact, onRetry }: { compact?: boolean; onRetry?: () => void }) {
    return (
        <StateView
            icon={<CloudOffIcon />}
            tone="warning"
            title="We can't reach the server"
            message="Something went wrong while loading this page. Please try again in a few minutes."
            actionLabel={onRetry ? 'Try again' : undefined}
            onAction={onRetry}
            compact={compact}
        />
    );
}

export function SignInRequiredState({ message, compact }: { message?: string; compact?: boolean }) {
    return (
        <StateView
            icon={<LockOutlinedIcon />}
            title="Please sign in"
            message={message ?? 'You need to be signed in to see this.'}
            actionLabel="Sign in"
            actionTo="/sign-in"
            compact={compact}
        />
    );
}

export function LoadingState({ label = 'Loading…', compact }: { label?: string; compact?: boolean }) {
    return (
        <Box
            role="status"
            sx={{ py: compact ? 4 : 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
        >
            <CircularProgress size={compact ? 28 : 40} />
            <Typography variant="body2" color="text.secondary">
                {label}
            </Typography>
        </Box>
    );
}
