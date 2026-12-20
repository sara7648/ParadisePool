import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { Fragment, useContext } from 'react';
import SharedContext from './SharedContext';

const plans = [
  { value: 'Weekly', title: 'Weekly', text: '7 days of free swimming. Great for trying us out.' },
  { value: 'Monthly', title: 'Monthly', text: '30 days of free swimming for regular swimmers.' },
  { value: 'Yearly', title: 'Yearly', text: 'A full year in the water. Our best value.' },
];

// Step 1 of the checkout: pick how long the subscription lasts.
export default function SubscriptionSettings() {
  const contextValue = useContext(SharedContext);
  if (!contextValue) {
    throw new Error('SharedContext value is null');
  }

  const {
    duration,
    setDuration
  } = contextValue;

  return (
    <Fragment>
      <Typography variant="h6" gutterBottom>
        Choose your plan
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        The price is shown on the next step.
      </Typography>
      <Grid container spacing={2} role="radiogroup" aria-label="Subscription plan">
        {plans.map((plan) => {
          const selected = duration === plan.value;
          return (
            <Grid item xs={12} sm={4} key={plan.value}>
              <Card
                sx={{
                  height: '100%',
                  borderWidth: 2,
                  borderColor: selected ? 'primary.main' : 'divider',
                  bgcolor: (t) => (selected ? alpha(t.palette.primary.main, 0.05) : 'background.paper'),
                  transition: 'border-color 0.2s, background-color 0.2s',
                }}
              >
                <CardActionArea
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDuration(plan.value)}
                  sx={{ height: '100%', p: 2.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 1 }}>
                    <Typography variant="h6">{plan.title}</Typography>
                    {selected
                      ? <CheckCircleIcon color="primary" />
                      : <RadioButtonUncheckedIcon sx={{ color: 'text.disabled' }} />}
                  </Box>
                  <Typography variant="body2" color="text.secondary">{plan.text}</Typography>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Fragment>
  );
}
