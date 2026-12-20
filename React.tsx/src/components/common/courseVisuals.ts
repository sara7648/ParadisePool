import image1 from '../../assets/SwimmingPool/water-top-1.jpg';
import image2 from '../../assets/SwimmingPool/water-droplets-blue-water-drops-splashes-drop-water-close-up-blue-water-drop-macro-1024x596.jpg';
import image3 from '../../assets/SwimmingPool/shutterstock_254911351_utgelp.jpg';
import image4 from '../../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_2.jpg';
import image5 from '../../assets/SwimmingPool/DreamShaper_v7_Swimming_pool_without_swimmers_with_grass_aroun_2.jpg';
import image6 from '../../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_lot_of_2.jpg';
import image7 from '../../assets/SwimmingPool/DreamShaper_v7_A_swimming_pool_without_swimmers_with_a_view_in_2.jpg';
import image8 from '../../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_1.jpg';
import image9 from '../../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_bubbles_3.jpg';
import image10 from '../../assets/SwimmingPool/DreamShaper_v7_Background_of_blue_water_with_shifts_and_bubble_1.jpg';

const images = [image1, image2, image3, image4, image5, image6, image7, image8, image9, image10];

const hash = (value: string) => {
    let h = 0;
    for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
    return Math.abs(h);
};

// The same course always gets the same picture (it used to change on every render).
export const courseImage = (key: string | undefined) => images[hash(key || '') % images.length];

// Colours for course types in the schedule, in a fixed order that was checked for colour-blind safety.
// Types past the eighth are grey rather than a repeated colour; every event also shows its name as text.
export const courseTypeColors = [
    '#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647',
];
export const otherCourseColor = '#90A4AE';

export const colorForCourseType = (courseTypes: string[] | undefined, courseType: string) => {
    const index = Array.isArray(courseTypes) ? courseTypes.indexOf(courseType) : -1;
    return index === -1 || index >= courseTypeColors.length ? otherCourseColor : courseTypeColors[index];
};

// Turns "SwimmingForSubscribers" into "Swimming For Subscribers".
export const prettyCourseType = (type: string | undefined) =>
    (type || '').replace(/([a-z])([A-Z])/g, '$1 $2');
