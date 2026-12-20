import { useEffect, useState } from "react";
import { getCourses } from "../api/api";
import CourseCard from "./CourseCard";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import PoolIcon from "@mui/icons-material/Pool";
import PageHeader from "./common/PageHeader";
import { ServerErrorState, StateView } from "./common/StateViews";

export const CourseGridSkeleton = () => (
    <Grid container spacing={3}>
        {Array.from({ length: 6 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
                <Card>
                    <Skeleton variant="rectangular" height={180} />
                    <CardContent>
                        <Skeleton width="60%" height={32} />
                        <Skeleton width="40%" />
                        <Skeleton width="80%" />
                        <Skeleton height={44} sx={{ mt: 1 }} />
                    </CardContent>
                </Card>
            </Grid>
        ))}
    </Grid>
);

export default function Courses() {
    // null while loading; an array once loaded; anything else means the request failed.
    const [courses, setCourses] = useState<any[] | null | undefined | number>(null);

    const fetchCourses = async () => {
        setCourses(null);
        const res = await getCourses();
        setCourses(res);
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    return (
        <>
            <PageHeader
                icon={<PoolIcon />}
                title="Courses"
                subtitle="Swimming lessons for every age and level. Pick a course to see the details and register."
            />

            {courses === null ? (
                <CourseGridSkeleton />
            ) : !Array.isArray(courses) ? (
                <Paper variant="outlined"><ServerErrorState onRetry={fetchCourses} /></Paper>
            ) : courses.length === 0 ? (
                <Paper variant="outlined">
                    <StateView
                        icon={<PoolIcon />}
                        title="No courses right now"
                        message="New courses are added regularly. Check the schedule or come back soon."
                        actionLabel="View schedule"
                        actionTo="/schedule"
                    />
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {courses.map((course: any, index: number) => (
                        <Grid item xs={12} sm={6} md={4} key={course._id ?? index}>
                            <CourseCard prop={course} />
                        </Grid>
                    ))}
                </Grid>
            )}
        </>
    );
}
