import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { useNavigate } from 'react-router-dom';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { StateView } from './common/StateViews';

// Pops up when a signed-out visitor tries something that needs an account.
export default function CustomizedDialogs() {
    const [open, setOpen] = React.useState(true);
    const navigate = useNavigate();

    const handleClose = () => {
        setOpen(false);
        navigate('/sign-in');
    };

    return (
        <Dialog onClose={handleClose} aria-labelledby="sign-in-required" open={open} maxWidth="xs" fullWidth>
            <DialogContent>
                <StateView
                    compact
                    icon={<LockOutlinedIcon />}
                    title="Please sign in first"
                    message="You need an account to continue. It only takes a minute."
                />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                <Button fullWidth variant="outlined" onClick={() => { setOpen(false); navigate('/sign-up'); }}>
                    Create account
                </Button>
                <Button fullWidth variant="contained" autoFocus onClick={handleClose}>
                    Sign in
                </Button>
            </DialogActions>
        </Dialog>
    );
}
