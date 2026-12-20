import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { forwardRef } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import PaymentForm from './PaymentForm';
import SharedContext from './SharedContext';
import { useNavigate } from 'react-router-dom';
import { GetCookie, addPaymentDetails, registerToCourse } from '../api/api';
import InsetDividers from './InsetDividers ';
import BootstrapDialogTitle from './BootstrapDialogTitle';
import { StateView } from './common/StateViews';
import { prettyCourseType } from './common/courseVisuals';


const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// Course details, then payment, then the registration result.
export default function AlertDialogSlide(props: any) {
  const [showPayment, setShowPayment] = useState(false);
  const [totalSum, setTotalSum] = useState(props.prop.price);
  const [capacity, setCapacity] = useState(props.prop.capacity);
  const [nameCard, setNameCard] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expDate, setExpDate] = useState(new Date());
  const [cvv, setCvv] = useState('');
  const [rememberDetails, setRememberDetails] = useState(false);
  const [duration, setDuration] = useState('');
  const [useStorageCreditDetails, setUseStorageCreditDetails] = useState(false);
  const [storageCreditDetails, setStorageCreditDetails] = useState(0);
  const [enrollment, setEnrollment] = useState('');
  const [paying, setPaying] = useState(false);

  const nav = useNavigate();

  const handleClose = () => {
    props.onClose();
  };

  const handlePayment = async () => {
    setPaying(true);
    if (rememberDetails) {
      const resStatus = await addPaymentDetails(nameCard, cardNumber, expDate, cvv);
      switch (resStatus) {
        case 201:
          // Handle success
          break;
        case 401:
          nav('/sign-in');
          break;
        case 409:
          // Handle conflict error
          break;
        default:
          // Handle other error cases
          break;
      }
    }
    const res = await registerToCourse(props.prop._id);
    setPaying(false);

    switch (res) {
      case 201:
        setEnrollment('success')
        break;
      case 409:
        setEnrollment('conflict');
        break;
      case 400:
        setEnrollment('full');
        break;
      case 404:
        setEnrollment('not found');
        break;
      default:
        setEnrollment('failed');
        break;
    }

  };

  const handleRegister = () => {
    setShowPayment(true);
  };

  const canPay = useStorageCreditDetails || !(nameCard === '' || cardNumber.length < 16 ||
    expDate === new Date() || cvv.length < 3);

  const result = {
    success: { icon: <CheckCircleIcon />, tone: 'success' as const, title: "You're registered!", message: 'Your place in the course is saved. See you at the pool!' },
    conflict: { icon: <EventAvailableIcon />, tone: 'info' as const, title: 'You are already registered', message: 'You already have a place in this course.' },
    full: { icon: <EventBusyIcon />, tone: 'warning' as const, title: 'This course is full', message: 'All the places were taken. Please try another course.' },
  }[enrollment as 'success' | 'conflict' | 'full'] ?? {
    icon: <ErrorOutlineIcon />, tone: 'error' as const, title: 'Registration failed', message: 'Something went wrong. Please try again later.',
  };

  return (
    <Dialog
      open={true}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="course-dialog-title"
    >
      <DialogTitle id="course-dialog-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1.5 }}>
        <Box>
          {prettyCourseType(props.prop.CoursesType)}
          {enrollment === '' && (
            <Typography variant="body2" color="text.secondary">
              {showPayment ? 'Payment details' : 'Course details'}
            </Typography>
          )}
        </Box>
        <IconButton aria-label="Close" onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {enrollment === '' ? (
          !showPayment ? (
            <>
              <InsetDividers data={props.prop} />
              {props.show !== true && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Registration isn't needed for this kind of session.
                </Typography>
              )}
            </>
          ) : (
            <SharedContext.Provider
              value={{
                totalSum,
                setTotalSum,
                nameCard,
                setNameCard,
                cardNumber,
                setCardNumber,
                expDate,
                setExpDate,
                cvv,
                setCvv,
                rememberDetails,
                setRememberDetails,
                duration,
                setDuration,
                useStorageCreditDetails,
                setUseStorageCreditDetails,
                storageCreditDetails,
                setStorageCreditDetails,
                capacity, setCapacity
              }}
            >
              <PaymentForm />
            </SharedContext.Provider>
          )
        ) : (
          <StateView compact {...result} />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">{enrollment === '' ? 'Cancel' : 'Close'}</Button>
        {showPayment && enrollment === '' ? (
          <Button variant="contained" onClick={handlePayment} disabled={!canPay || paying}>
            {paying ? 'Processing…' : `Pay${totalSum ? ` ₪${totalSum}` : ''}`}
          </Button>
        ) : enrollment === '' ? (
          GetCookie()
            ? props.show === true && <Button variant="contained" onClick={handleRegister}>Register</Button>
            : <BootstrapDialogTitle />
        ) : null}
      </DialogActions>
    </Dialog>
  );
}
