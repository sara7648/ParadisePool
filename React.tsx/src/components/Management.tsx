import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import PeopleAltIcon from '@mui/icons-material/PeopleAlt'
import PoolIcon from '@mui/icons-material/Pool'
import ForumIcon from '@mui/icons-material/Forum'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Link as RouterLink } from 'react-router-dom'
import image from '../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_lot_of_1.jpg'
import image2 from '../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_1.jpg'
import image3 from '../assets/SwimmingPool/water-droplets-blue-water-drops-splashes-drop-water-close-up-blue-water-drop-macro-1024x596.jpg'
import PageHeader from './common/PageHeader'

const sections = [
  {
    url: image,
    title: 'Users',
    text: 'View members, their subscriptions and feedback. Edit or remove accounts.',
    icon: <PeopleAltIcon />,
    navigateTo: '/manageUsers',
  },
  {
    url: image2,
    title: 'Courses',
    text: 'Add new courses, edit existing ones and see who registered.',
    icon: <PoolIcon />,
    navigateTo: '/manageCourses',
  },
  {
    url: image3,
    title: 'Messages',
    text: 'Read messages from swimmers and reply to them.',
    icon: <ForumIcon />,
    navigateTo: '/manageContact',
  },
]

export default function Management() {
  return (
    <>
      <PageHeader
        icon={<AdminPanelSettingsIcon />}
        title="Management"
        subtitle="Manage the pool's users, courses and messages."
      />
      <Grid container spacing={3}>
        {sections.map((section) => (
          <Grid item xs={12} md={4} key={section.title}>
            <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardActionArea component={RouterLink} to={section.navigateTo} sx={{ height: '100%' }}>
                <Box
                  sx={{
                    height: 160,
                    backgroundImage: `linear-gradient(180deg, rgba(1,40,70,0.05), rgba(1,40,70,0.55)), url(${section.url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    alignItems: 'flex-end',
                    p: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 3,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'background.paper',
                      color: 'primary.main',
                      boxShadow: 2,
                    }}
                  >
                    {section.icon}
                  </Box>
                </Box>
                <Box sx={{ p: 2.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" component="h2">{section.title}</Typography>
                    <ArrowForwardIcon color="primary" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {section.text}
                  </Typography>
                </Box>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  );
}
