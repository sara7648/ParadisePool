import { useEffect, useState } from 'react'
import { getManageCourses } from '../api/api'
import { Box, createTheme } from '@mui/material'
import { Button, Container, ThemeProvider } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'
import CourseCardAdmin from './CourseCardAdmin'

const defaultTheme = createTheme();


export default function ManageCourses() {
  const [courses, setCourses] = useState<any[]>([])
  const navigate = useNavigate();
  useEffect(() => {

    const fetchCourses = async () => {
      try {
        const res = await getManageCourses()
        console.log('Fetched courses:', res);
        setCourses(res)
        console.log('State courses after set:', courses); // Note: This will log old state due to async nature
      } catch (error) {
        console.error('Error fetching courses:', error);
      }

    }
    fetchCourses()
  }, [])

  const handleSubmit = () => {
    navigate('/AddCourse')
  }

  const handleCourseUpdate = (updatedCourse: any) => {
    setCourses((prevCourses) =>
      prevCourses.map((course: any) =>
        course._id === updatedCourse._id ? updatedCourse : course
      )
    )
  }

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: '5%',
          gap: '20px',
        }}
      >
        {courses.map((cardData: any, index: number) => (
          <CourseCardAdmin key={index} prop={cardData} onSave={handleCourseUpdate} />
        ))}
      </div>
      <ThemeProvider theme={defaultTheme}>
      <Container >
      <Box>
        <Button
          color="primary"
          type="submit"
          // variant="contained"
          style={{ marginTop: '1rem', marginBottom: '1rem' }}
          onClick={handleSubmit}
        >
          Add Courses
        </Button>
        </Box>
            </Container>
        </ThemeProvider>
    </>
  )
}
