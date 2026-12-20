import { PartialType } from '@nestjs/swagger';
import { Courses } from 'src/Schemas/courses/courses';

// Every Courses field is optional, so PUT /course/:id can update any subset.
export class UpdateCourseDto extends PartialType(Courses) {}
