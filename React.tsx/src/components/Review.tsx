import { ReactNode, useContext } from "react";
import SharedContext from "./SharedContext";
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import PaymentIcon from '@mui/icons-material/Payment';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import HourglassBottomIcon from '@mui/icons-material/HourglassBottom';
import CardMembershipIcon from '@mui/icons-material/CardMembership';

import dayjs from "dayjs";

const Row = ({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ py: 1.25 }}>
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ color: 'text.secondary' }}>
      {icon}
      <Typography>{label}</Typography>
    </Stack>
    <Typography sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
  </Stack>
);

// Step 3 of the checkout: a receipt of the new subscription.
export default function Review(res: any) {
  const startDate = dayjs(res.res?.StartDate).format('DD/MM/YYYY HH:mm');
  const endDate = dayjs(res.res?.EndDate).format('DD/MM/YYYY HH:mm');

  const contextValue = useContext(SharedContext);

  if (!contextValue) {
    throw new Error('SharedContext value is null');
  }

  const {
    cardNumber,
    useStorageCreditDetails,
    totalSum,
    storageCreditDetails,
    duration
  } = contextValue;

  const lastDigits = !useStorageCreditDetails ? cardNumber.substring(cardNumber.length - 4) : String(storageCreditDetails);

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Your subscription</Typography>
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 3, px: 2.5, py: 1 }}>
        <Row icon={<CardMembershipIcon />} label="Plan" value={duration} />
        <Divider />
        <Row icon={<HourglassTopIcon />} label="Starts" value={startDate} />
        <Divider />
        <Row icon={<HourglassBottomIcon />} label="Ends" value={endDate} />
        <Divider />
        <Row icon={<PaymentIcon />} label="Card" value={`•••• ${lastDigits}`} />
      </Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mt: 2, p: 2, borderRadius: 3, bgcolor: (t) => alpha(t.palette.primary.main, 0.06) }}
      >
        <Typography sx={{ fontWeight: 600 }}>Total paid</Typography>
        <Typography variant="h5" component="p" color="primary.main">₪{totalSum}</Typography>
      </Stack>
    </Box>
  );
}
