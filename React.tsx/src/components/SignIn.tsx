import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { loginUser } from '../api/api';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthCard, { usePasswordToggle } from './common/AuthCard';

export default function SignIn() {
    const navigate = useNavigate();
    const [res, setRes] = useState<boolean | undefined>(true);
    const [submitting, setSubmitting] = useState(false);
    const password = usePasswordToggle();
    let response;

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const getValueOrDefault = (value: FormDataEntryValue | null, defaultValue: string) => {
            if (value instanceof File) {
                return defaultValue;
            }
            return value || '';
        };

        const email = getValueOrDefault(data.get('email'), 'DefaultEmail');
        const password = getValueOrDefault(data.get('password'), 'DefaultPassword');
        setSubmitting(true);
        response = await loginUser(email, password);
        setSubmitting(false);

        switch (response) {
            case true:
                navigate('/?success=false');
                break;
            case false:
                navigate('/?success=true');
                setRes(false);
                break;
            case 401:
                setRes(false);
                navigate("/sign-in");
                break;
            case 404:
                setRes(false);
                navigate("/sign-in");
                break;
            default:
                // No answer from the server, or an unexpected error.
                setRes(undefined);
                break;
        }
    };

    return (
        <AuthCard title="Welcome back" subtitle="Sign in to manage your courses and subscription.">
            {res === false && <Alert severity="error" sx={{ mb: 2 }}>The email address or password is incorrect.</Alert>}
            {res === undefined && <Alert severity="warning" sx={{ mb: 2 }}>We can't reach the server right now. Please try again later.</Alert>}
            <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    id="email"
                    label="Email address"
                    name="email"
                    autoComplete="email"
                    autoFocus
                />
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type={password.type}
                    id="password"
                    autoComplete="current-password"
                    InputProps={{ endAdornment: password.adornment }}
                />

                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={submitting}
                    startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
                    sx={{ mt: 3, mb: 2 }}
                >
                    {submitting ? 'Signing in…' : 'Sign in'}
                </Button>
                <Typography variant="body2" color="text.secondary" align="center">
                    Don't have an account?{' '}
                    <Link component={RouterLink} to="/sign-up" sx={{ fontWeight: 600 }}>
                        Sign up
                    </Link>
                </Typography>
            </Box>
        </AuthCard>
    );
}
