import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import { addComment, GetCookie, getDetails } from '../api/api';
import { useEffect, useState } from 'react';
import { Alert } from '@mui/material';
import CollapsibleTable from './CollapsibleTable';
import AnnouncementIcon from '@mui/icons-material/Announcement';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import SendIcon from '@mui/icons-material/Send';
import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import MarkUnreadChatAltIcon from '@mui/icons-material/MarkUnreadChatAlt';
import PageHeader from './common/PageHeader';
import { StateView } from './common/StateViews';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`contact-tabpanel-${index}`}
      aria-labelledby={`contact-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `contact-tab-${index}`,
    'aria-controls': `contact-tabpanel-${index}`,
  };
}

export default function BasicTabs() {
  // Signed-out visitors start on the form, since they have no messages to show.
  const [value, setValue] = useState(GetCookie() ? 0 : 1);
  const [status, setStatus] = useState(0);
  const [sending, setSending] = useState(false);
  const [details, setDetails] = useState({
    firstName: '',
    address: '',
    email: '',
  });

  useEffect(() => {
    const fetchDetails = async () => {
      const res = await getDetails();

      setDetails({
        firstName: res.firstName || '',
        address: res.address || '',
        email: res.email || '',
      });
    };

    fetchDetails();
  }, []);

  const handleChange = (event: any) => {
    const { name, value } = event.target;
    setDetails((prev) => ({
      ...prev,
      [name as string]: value,
    }));
  };
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    const firstName = data.get('firstName') || '';
    const address = data.get('address') || '';
    const email = data.get('email') || '';
    const content = data.get('Content') || '';

    setSending(true);
    const res = await addComment({ firstName, email, address, content });
    setSending(false);
    setStatus(res);
  };

  const handleChange2 = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };


  return (
    <>
      <PageHeader
        icon={<ContactSupportIcon />}
        title="Contact us"
        subtitle="Questions, requests or feedback? Send us a message and we'll reply here."
      />
      <Paper variant="outlined" sx={{ maxWidth: 820, mx: 'auto', overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 2 } }}>
          <Tabs value={value} onChange={handleChange2} aria-label="Contact sections" variant="fullWidth">
            <Tab label="My messages" icon={<MarkUnreadChatAltIcon />} iconPosition="start" {...a11yProps(0)} />
            <Tab label="New message" icon={<AnnouncementIcon />} iconPosition="start" {...a11yProps(1)} />
          </Tabs>
        </Box>
        <CustomTabPanel value={value} index={0}>
          <CollapsibleTable onNewMessage={() => setValue(1)} />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          {status == 201 ? (
            <StateView
              icon={<MarkEmailReadIcon />}
              tone="success"
              title="Thanks, your message was sent"
              message="Our team will get back to you soon. You'll find the reply under My messages."
              actionLabel="Go to my messages"
              onAction={() => { setStatus(0); setValue(0); }}
            />
          ) : (
            <Box component="form" onSubmit={handleSubmit}>
              {status === undefined && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  We can't reach the server right now. Please try again later.
                </Alert>
              )}
              {status === 401 && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  Please sign in to send us a message.
                </Alert>
              )}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    autoComplete="given-name"
                    name="firstName"
                    required
                    fullWidth
                    id="firstName"
                    label="First name"
                    value={details.firstName}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    id="email"
                    label="Email address"
                    name="email"
                    type="email"
                    value={details.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    id="address"
                    label="Address"
                    name="address"
                    value={details.address}
                    onChange={handleChange}
                    autoComplete="street-address"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    multiline
                    minRows={5}
                    id="Content"
                    label="Your message"
                    name="Content"
                    placeholder="How can we help?"
                  />
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={sending}
                  endIcon={sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                >
                  {sending ? 'Sending…' : 'Send message'}
                </Button>
              </Box>
            </Box>
          )}
        </CustomTabPanel>
      </Paper>
    </>
  );
}
