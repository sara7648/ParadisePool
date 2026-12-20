import React, { useContext, ChangeEvent, useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha } from '@mui/material/styles';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SharedContext from './SharedContext';
import { checkCreditDetails } from '../api/api';

export default function PaymentForm() {
  const contextValue = useContext(SharedContext);

  if (!contextValue) {
    throw new Error('SharedContext value is null');
  }

  const {
    totalSum,
    nameCard,
    setNameCard,
    setCardNumber,
    setExpDate,
    cvv,
    setCvv,
    rememberDetails,
    setRememberDetails,
    useStorageCreditDetails, setUseStorageCreditDetails,
    storageCreditDetails, setStorageCreditDetails
  } = contextValue;
  const [displayCardNumber, setDisplayCardNumber] = useState('');
  const [displayExpDate, setDisplayExpDate] = useState('');
  const [displayownerId, setDisplayownerId] = useState('');
  useEffect(() => {
    if (displayExpDate.length === 5) {
      const dateString = displayExpDate;
      const currentYear = new Date().getFullYear();

      const [month, year] = dateString.split("/");

      const formattedYear = currentYear - (currentYear % 100) + parseInt(year);
      const formattedDate = `20${formattedYear}-${month}-01`;

      const date = new Date(formattedDate);
      const lastDayInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      const d = new Date(formattedYear, parseInt(month) - 1, lastDayInMonth);
      setExpDate(d);
    }
  }, [displayExpDate]);

  useEffect(() => {
    const fetchCreditDetails = async () => {
      const res = await checkCreditDetails();

      if (res && res.toString().length === 4) {
        setStorageCreditDetails(res);
      }
    };

    fetchCreditDetails();
  }, []);

  const handleNameChange = (value: string) => {
    const input = value.replace(/[^a-zA-Zא-ת ]/g, ''); // Remove non-letter characters
    setNameCard(input);
  };

  const handleCvvChange = (value: string) => {
    const input = value.replace(/\D/g, ''); // Remove non-digit characters
    if (/^\d{0,3}$/.test(input)) {
      setCvv(input);
    }
  };

  const handleIdChange = (value: string) => {
    const input = value.replace(/\D/g, ''); // Remove non-digit characters
    if (/^\d{0,9}$/.test(input)) {
      setDisplayownerId(input);
    }
  };

  const handleExpDate = (value: string) => {
    const input = value.replace(/[^0-9/]/g, '').substring(0, 5);
    let formattedInput = '';
    for (let i = 0; i < input.length; i++) {
      if (input.length === 3 && i === 2 && !input.includes("/")) {
        formattedInput += '/';
      }
      formattedInput += input.charAt(i);
    }
    if ((formattedInput.length === 2 && parseInt(formattedInput) > 12) || (formattedInput.length === 5 && new Date().getFullYear() >= ((Math.floor(new Date().getFullYear() / 100)) * 100) + parseInt(formattedInput.slice(3, 5)))) {
      setDisplayExpDate('');
      setExpDate(new Date()); // Reset expDate when displayExpDate is not valid
    } else {
      setDisplayExpDate(formattedInput);
    }
  };

  const handleCardNumberChange = (value: string) => {
    const input = value.replace(/[^0-9]/g, '');
    let formattedInput = '';

    for (let i = 0; i < input.length; i++) {
      if (i === 4 || i === 8 || i === 12) {
        formattedInput += ' ';
      }
      formattedInput += input.charAt(i);
    }

    if (formattedInput.length <= 19) {
      setCardNumber(formattedInput.trim());
      setDisplayCardNumber(formattedInput);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    switch (name) {
      case 'nameCard':
        handleNameChange(value);
        break;
      case 'cardNumber':
        handleCardNumberChange(value);
        break;
      case 'expDate':
        handleExpDate(value);
        break;
      case 'cvv':
        handleCvvChange(value);
        break;
      case 'rememberDetails':
        setRememberDetails(event.target.checked);
        break;
      case 'ownerId':
        handleIdChange(value);
        break;
      default:
        break;
    }
  };

  const hasSavedCard = Boolean(storageCreditDetails);

  return (
    <React.Fragment>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
          mb: 3,
          borderRadius: 3,
          bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
        }}
      >
        <Typography color="text.secondary">Total to pay</Typography>
        <Typography variant="h5" component="p" color="primary.main">
          {totalSum !== undefined && totalSum !== null ? `₪${totalSum}` : '—'}
        </Typography>
      </Box>

      {hasSavedCard && (
        <FormControlLabel
          sx={{ mb: 2 }}
          control={
            <Checkbox
              checked={useStorageCreditDetails}
              onChange={(e) => setUseStorageCreditDetails(e.target.checked)}
            />
          }
          label={`Use my saved card ending in ${storageCreditDetails}`}
        />
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            required
            id="nameCard"
            name="nameCard"
            label="Name on card"
            fullWidth
            autoComplete="cc-name"
            value={nameCard}
            onChange={handleInputChange}
            disabled={useStorageCreditDetails}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            required
            id="ownerId"
            name="ownerId"
            label="ID number"
            fullWidth
            inputMode="numeric"
            value={displayownerId}
            onChange={handleInputChange}
            disabled={useStorageCreditDetails}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            required
            id="cardNumber"
            name="cardNumber"
            label="Card number"
            placeholder="1234 5678 9012 3456"
            fullWidth
            autoComplete="cc-number"
            inputMode="numeric"
            value={displayCardNumber}
            onChange={handleInputChange}
            disabled={useStorageCreditDetails}
            InputProps={{ startAdornment: <InputAdornment position="start"><CreditCardIcon color="action" /></InputAdornment> }}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            required
            id="expDate"
            name="expDate"
            label="Expiry date"
            placeholder="MM/YY"
            fullWidth
            autoComplete="cc-exp"
            value={displayExpDate}
            onChange={handleInputChange}
            disabled={useStorageCreditDetails}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            required
            id="cvv"
            name="cvv"
            label="CVV"
            helperText="3 digits on the back"
            fullWidth
            autoComplete="cc-csc"
            inputMode="numeric"
            value={cvv}
            onChange={handleInputChange}
            disabled={useStorageCreditDetails}
          />
        </Grid>
        {!useStorageCreditDetails && (
          <Grid item xs={12}>
            <FormControlLabel
              control={<Checkbox name="rememberDetails" checked={rememberDetails} onChange={handleInputChange} />}
              label="Save this card for next time"
            />
          </Grid>
        )}
      </Grid>
    </React.Fragment>
  );
}
