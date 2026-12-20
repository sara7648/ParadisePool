import React, { useState, useMemo, useCallback } from 'react';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import SupervisedUserCircleIcon from '@mui/icons-material/SupervisedUserCircle';
import AlertDialogSlide from './AlertDialogSlide';
import BoyIcon from '@mui/icons-material/Boy';
import GirlIcon from '@mui/icons-material/Girl';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import EditIcon from '@mui/icons-material/Edit';
import EditCourse from './EditCourse';

interface CourseProp {
  CoursesType: string;
  Gender: string;
  capacity: number;
  register: number;
  EndDate: string;
}

interface CourseCardAdminProps {
  prop: CourseProp;
  onSave: (course: CourseProp) => void;
}
import image1 from "../assets/SwimmingPool/water-top-1.jpg";
import image2 from "../assets/SwimmingPool/water-droplets-blue-water-drops-splashes-drop-water-close-up-blue-water-drop-macro-1024x596.jpg";
import image3 from "../assets/SwimmingPool/shutterstock_254911351_utgelp.jpg";
import image4 from "../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_2.jpg";
import image5 from "../assets/SwimmingPool/DreamShaper_v7_Swimming_pool_without_swimmers_with_grass_aroun_2.jpg";
import image6 from "../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_lot_of_2.jpg";
import image7 from "../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_view_in_2.jpg";
import image8 from "../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_1.jpg";
import image9 from "../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_3.jpg";
import image10 from "../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_shifts_and_bubble_1.jpg";


const images = [image1, image2, image3, image3, image4, image5, image6, image7, image8, image9, image10];


const CourseCardAdmin = React.memo<CourseCardAdminProps>(({ prop, onSave }) => {
  const course = prop;
  const handleSave = onSave;

  const currentDate = new Date();
  const endDate = useMemo(() => {
    try {
      return new Date(course.EndDate);
    } catch (error) {
      console.error('Invalid EndDate:', course.EndDate);
      return new Date(); // Default to current date if invalid
    }
  }, [course.EndDate]);

  const isCourseFinished = endDate < currentDate;
  const isRegistrationFull = course.capacity <= course.register;

  const randomImage = useMemo(() => {
    const randomIndex = Math.floor(Math.random() * images.length);
    return images[randomIndex];
  }, []); // Generate once per component instance

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleDialogToggle = useCallback(() => {
    setOpenDialog(prev => !prev);
  }, []);

  const handleEditToggle = useCallback(() => {
    setOpenEditModal(prev => !prev);
  }, []);

  return (
    <Card sx={{ maxWidth: 500 }} >
      <CardMedia sx={{ height: 300, width: 300 }} image={randomImage} />
      <CardContent>
        <Typography gutterBottom variant="h6" component="div">
          <SupervisedUserCircleIcon /> {course.CoursesType}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {course.Gender === 'Male' ? <BoyIcon /> : <GirlIcon />}Gender: {course.Gender}
        </Typography>
        <Typography variant="body2" color="text.secondary" ><PeopleAltIcon /> Capacity: {course.capacity}</Typography>
       <Typography variant="body2" color="text.secondary"><HowToRegIcon /> Register: {course.register}</Typography>

      </CardContent>
      <CardActions>
        {EndDate<date?<Button size="small" onClick={handleDialogToggle}  style={{color:'orange'}} >
          The Course finished
        </Button>
        :isRegistrationFull ? <Button size="small" onClick={handleDialogToggle}  style={{color:'red'}} >
          Registration is complete
        </Button> :
          <Button size="small" onClick={handleDialogToggle}>
            More Details
          </Button>}
        <Button size="small" onClick={handleEditToggle}>
          <EditIcon />
          Edit
        </Button>
      </CardActions>
      {openDialog && <AlertDialogSlide prop={course} onClose={handleDialogToggle} />}
      {openEditModal && <EditCourse prop={course} onClose={handleEditToggle} onSave={handleSave} />}
    </Card>
  );
});

export default CourseCardAdmin;
