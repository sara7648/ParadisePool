import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CelebrationIcon from '@mui/icons-material/Celebration';
import VerifiedIcon from '@mui/icons-material/Verified';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddressForm from './SubscriptionSettings';
import PaymentForm from './PaymentForm';
import Review from './Review';
import { Fragment } from 'react';
import SharedContext from './SharedContext';
import { GetCookie, addPaymentDetails, addSubscribe, checkIsSubscribe, getPrice } from '../api/api';
import { useNavigate } from 'react-router-dom';
import BootstrapDialogTitle from './BootstrapDialogTitle';
import PageHeader from './common/PageHeader';
import { LoadingState, StateView } from './common/StateViews';

const steps = ['Choose a plan', 'Payment', 'Review'];

function getStepContent(step: number, res: any) {
  switch (step) {
    case 0:
      return <AddressForm />;
    case 1:
      return <PaymentForm />;
    case 2:
      return <Review res={res} />;
    default:
      throw new Error('Unknown step');
  }
}

export default function Checkout() {
  const [res, setRes] = useState<any>(null); // Define the "res" state
  const navigate = useNavigate();
  const [totalSum, setTotalSum] = useState(0);
  const [nameCard, setNameCard] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expDate, setExpDate] = useState(new Date());
  const [cvv, setCvv] = useState('');
  const [rememberDetails, setRememberDetails] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [duration, setDuration] = useState('');
  const [useStorageCreditDetails, setUseStorageCreditDetails] = useState(false);
  const [storageCreditDetails, setStorageCreditDetails] = useState(0);
  const [capacity, setCapacity] = useState(0);

  const [isSubscribe, setIsSubscribe] = useState(false);
  const [error, setError] = useState<boolean | string>(false);
  const [checking, setChecking] = useState(true);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const fetchIsSubscribe = async () => {
      const isSubscribe = await checkIsSubscribe();
      switch (isSubscribe) {
        case true:
          setIsSubscribe(true);
          setError(false);
          break;
        case false:
          setIsSubscribe(false);
          setError(false);
          break;
        case 401:
          setError(false)
          setIsSubscribe(false);
          break;
        case undefined:
          setError(true)
          setIsSubscribe(false);
          break;
        default:
          break;
      }
      setChecking(false);
    }
    fetchIsSubscribe();
  }, []);


  const handleNext = async () => {
    setWorking(true);
    if (activeStep === 0) {
      const price = await getPrice(duration);
      setError(price === undefined ? true : false)
      setTotalSum(price);
    }
    if (activeStep === 1) {
      const response = await addSubscribe(duration);
      setError(response === undefined ? true : false)
      setRes(response);

      if (rememberDetails) {
        const resStatus = await addPaymentDetails(nameCard, cardNumber, expDate, cvv);

        switch (resStatus) {
          case 201:
            setActiveStep(activeStep + 1);
            break;
          case 401:
            navigate('/sign-in');
            break;
          default:
            setError(true);
            break;
        }
      }
      setActiveStep(activeStep + 1);

    } else {
      setActiveStep(activeStep + 1);
    }
    setWorking(false);
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  const nextDisabled = working || (error === true) || (activeStep === 0 && (isSubscribe || duration === '')) ||
    (activeStep === 1 && ((!useStorageCreditDetails) && (nameCard === '' || cardNumber.length < 16 || expDate === new Date() || cvv.length < 3)));

  const header = (
    <PageHeader
      icon={<FavoriteIcon />}
      title="Subscription"
      subtitle="Unlimited free swimming for the period you choose."
    />
  );

  if (checking) {
    return <>{header}<LoadingState label="Checking your subscription…" /></>;
  }

  if (activeStep === steps.length) {
    return (
      <>
        {header}
        <Paper variant="outlined" sx={{ maxWidth: 640, mx: 'auto' }}>
          <StateView
            icon={<CelebrationIcon />}
            tone="success"
            title="Your subscription is active!"
            message="We wish you a lot of fun in the water. You can now come to every free-swimming session."
            actionLabel="See the schedule"
            actionTo="/schedule"
          />
        </Paper>
      </>
    );
  }

  if (isSubscribe) {
    return (
      <>
        {header}
        <Paper variant="outlined" sx={{ maxWidth: 640, mx: 'auto' }}>
          <StateView
            icon={<VerifiedIcon />}
            tone="success"
            title="You already have an active subscription"
            message="There's nothing more to buy right now. You can sign up for courses too."
            actionLabel="Browse courses"
            actionTo="/courses"
          />
        </Paper>
      </>
    );
  }

  return (
    <>
      {header}
      <Paper variant="outlined" sx={{ maxWidth: 760, mx: 'auto', p: { xs: 2.5, md: 4 } }}>
        {error && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            We can't reach the server right now. Please try again later.
          </Alert>
        )}
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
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
            capacity,
            setCapacity,
          }}
        >

          <Fragment>
            {getStepContent(activeStep, res)}
            {activeStep === 0 && !GetCookie() && <BootstrapDialogTitle />}
            <Divider sx={{ mt: 4, mb: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              {activeStep !== 0 ? (
                <Button
                  onClick={handleBack}
                  color="inherit"
                  startIcon={<ArrowBackIcon />}
                  disabled={error === true || activeStep === 2 || working}
                >
                  Back
                </Button>
              ) : <span />}
              <Button
                variant="contained"
                size="large"
                onClick={handleNext}
                disabled={nextDisabled}
                endIcon={working ? <CircularProgress size={18} color="inherit" /> : activeStep === steps.length - 1 ? undefined : <ArrowForwardIcon />}
              >
                {activeStep === steps.length - 1 ? 'Finish' : activeStep === 1 ? 'Pay and subscribe' : 'Continue'}
              </Button>
            </Box>
          </Fragment>

        </SharedContext.Provider>
      </Paper>
    </>
  );
}
