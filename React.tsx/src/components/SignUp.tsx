import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { registerUser } from '../api/api';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import AuthCard, { usePasswordToggle } from './common/AuthCard';

export default function SignUp() {
  const navigate = useNavigate();
  const [res, setRes] = useState<boolean | undefined | number>(false);
  const [submitting, setSubmitting] = useState(false);
  const passwordToggle = usePasswordToggle();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    try {
      const getValueOrDefault = (value: FormDataEntryValue | null, defaultValue: string) => {
        if (value instanceof File) {
          return defaultValue;
        }
        return value || '';
      };

      const firstName = getValueOrDefault(data.get('firstName'), 'DefaultFirstName');
      const lastName = getValueOrDefault(data.get('lastName'), 'DefaultLastName');
      const email = getValueOrDefault(data.get('email'), 'DefaultEmail');
      const phone = getValueOrDefault(data.get('phone'), 'DefaultPhone');
      const address = getValueOrDefault(data.get('address'), 'DefaultAddress');
      const password = getValueOrDefault(data.get('password'), 'DefaultPassword');

      setSubmitting(true);
      const res = await registerUser(firstName, lastName, email, phone, address, password);
      setSubmitting(false);
      switch (res) {
        case true:
          navigate('/?success=false');
          break;
        case false:
          setRes(false);
          navigate('/?success=true');
          break;
        case 409:
          setRes(409);
          break;
        default:
          // No answer from the server, or an unexpected error.
          setRes(undefined);
          break;

      }
    } catch (error) {
      setSubmitting(false);
      console.error(error);
    }
  };

  return (
    <AuthCard wide title="Create your account" subtitle="Join Paradise Pool to sign up for courses and subscriptions.">
      {res === undefined && <Alert severity="warning" sx={{ mb: 2 }}>We can't reach the server right now. Please try again later.</Alert>}
      {res === 409 && <Alert severity="error" sx={{ mb: 2 }}>An account with these details already exists. Try a different email address or sign in.</Alert>}

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              autoComplete="given-name"
              name="firstName"
              required
              fullWidth
              id="firstName"
              label="First name"
              autoFocus
              inputProps={{
                pattern: "[A-Za-zא-ת]+",
                title: "Please enter only letters",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              id="lastName"
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              inputProps={{
                pattern: "[A-Za-zא-ת]+",
                title: "Only letters",
              }}
            />
          </Grid>
          <Grid item xs={12} >
            <TextField
              required
              fullWidth
              id="email"
              label="Email address"
              name="email"
              autoComplete="email"
              inputProps={{
                pattern: "^[a-zA-Z0-9]+@[a-zA-Z]+\\.[a-zA-Z]+$",
                title: "Adjust to this pattern  john@example.com",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              id="phone"
              label="Phone"
              name="phone"
              autoComplete="tel"
              helperText="9 or 10 digits"
              inputProps={{
                pattern: "[0-9]{9,10}",
                title: "9 or 10 digits",
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              id="address"
              label="Address"
              name="address"
              autoComplete="street-address"
              helperText="Street and building number"
              inputProps={{
                pattern: "[a-zA-Z 0-9]+",
                title: "Adjust to this pattern: Your address XXX(number of building)",
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              required
              fullWidth
              name="password"
              label="Password"
              type={passwordToggle.type}
              id="password"
              autoComplete="new-password"
              helperText="6 to 8 characters"
              InputProps={{ endAdornment: passwordToggle.adornment }}
              inputProps={{
                pattern: "^.{6,8}$",
                title: "Lengthed 6-8 chars",
              }}
            />
          </Grid>
        </Grid>
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
          sx={{ mt: 3, mb: 2 }}
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
        <Typography variant="body2" color="text.secondary" align="center">
          Already have an account?{' '}
          <Link component={RouterLink} to="/sign-in" sx={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </Typography>
      </Box>
    </AuthCard>
  );
}
