import Paper from '@mui/material/Paper';
import WavesIcon from '@mui/icons-material/Waves';
import { StateView } from './common/StateViews';

export default function NotFound() {
    return (
        <Paper variant="outlined" sx={{ maxWidth: 560, mx: 'auto', mt: { xs: 2, md: 6 } }}>
            <StateView
                icon={<WavesIcon />}
                title="This page drifted away"
                message="The page you're looking for doesn't exist or has moved."
                actionLabel="Back to home"
                actionTo="/"
            />
        </Paper>
    );
}
