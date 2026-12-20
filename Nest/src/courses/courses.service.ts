import {
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { log } from 'console';
import { Model, ObjectId, Types, isValidObjectId } from 'mongoose';
import {
  Courses,
  CoursesType,
  coursesDocument,
} from 'src/Schemas/courses/courses';
import { EmailService } from 'src/email/email.service';
import { EnrollmentService } from 'src/enrollement/enrollment.service';
import { ScheduleService } from 'src/schedule/schedule.service';
@Injectable()
export class CoursesService {
  constructor(
    @InjectModel('Courses')
    private readonly CourseModel: Model<coursesDocument>,
    @Inject(forwardRef(() => ScheduleService))
    private schedule: ScheduleService,
    @Inject(forwardRef(() => EnrollmentService))
    private enrollment: EnrollmentService,
    private readonly email: EmailService,
  ) {}

  async create(course: Courses) {
    if (
      await this.schedule.checkAddCourse(
        course.StartDate,
        course.EndDate,
        course.duration,
      )
    ) {
      let newCourse = await new this.CourseModel(course).save();
      const countMeetings = await this.schedule.addCourse(course);

      newCourse.NumberOfMeeting = countMeetings;

      // Save the updated newCourse
      newCourse = await this.CourseModel.findByIdAndUpdate(
        newCourse._id,
        newCourse,
        { new: true },
      );

      return await this.schedule
        .findByCourseId(newCourse._id)
        .then((resSchedule) => {
          return [newCourse, resSchedule];
        });
    } else return false;
  }

  getCoursesType(): CoursesType[] {
    return Object.values(CoursesType);
  }

  async find_Id(course: Courses) {
    const res = await this.CourseModel.findOne(course).exec();
    if (res) return res._id;
  }

  async findById(courseId: any) {
    return await this.CourseModel.findById(courseId);
  }

  async getCourses() {
    const currentDate = new Date();
    return await this.CourseModel.find({
      StartDate: { $gte: currentDate },
    }).exec();
  }

  async getAllCourses() {
    this.schedule.checkEnrollmentsForNextDay();

    return await this.CourseModel.find().exec();
  }

  async checkUpdateCapacity(courseId: Types.ObjectId) {
    try {
      const course = await this.CourseModel.findById(courseId).exec();
      if (!course) {
        // Course not found
        return false;
      }

      if (course.register < course.capacity) {
        // If there is available capacity, decrement the capacity by 1
        const updatedCourse = await this.CourseModel.findByIdAndUpdate(
          courseId,
          { $inc: { register: +1 } }, // Increase register by 1
          { new: true }, // To return the updated course after the update
        ).exec();

        if (updatedCourse) {
          // Capacity updated successfully
          return true;
        } else {
          // Failed to update capacity
          return false;
        }
      } else {
        // Course is already at full capacity
        return false;
      }
    } catch (error) {
      // Handle any errors that occur during the database operation
      console.error('Error:', error);
      return false;
    }
  }

  async deleteCourse(id: Types.ObjectId) {
    // A malformed id can't match any course: answer 404, not a database error.
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Course not found');
    }

    const course = await this.CourseModel.findById(id).exec();
    if (course == null) {
      throw new NotFoundException('Course not found');
    }

    // Delete related data, then the course itself. Errors here are real
    // failures, so they reach the client as 500 instead of a fake success.
    await this.schedule.deleteCourse(course._id);
    const users = await this.enrollment.deleteEnrollment(id);
    await this.CourseModel.findByIdAndDelete(id).exec();

    // The course is already gone, so a failed email must not turn the
    // response into an error; log it instead.
    if (users.length > 0) {
      try {
        await this.email.sendEmailCanceledCourse(users, course.CoursesType);
      } catch (error) {
        console.error('Failed to send course-canceled emails:', error);
      }
    }

    return { success: true, message: 'Course deleted successfully' };
  }

  async updateCourse(id: Types.ObjectId, updateData: Partial<Courses>) {
    try {
      // Check if course exists
      const existingCourse = await this.CourseModel.findById(id).exec();
      if (!existingCourse) {
        throw new Error('Course not found');
      }

      // Update the course
      const updatedCourse = await this.CourseModel.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, runValidators: true },
      ).exec();

      if (!updatedCourse) {
        throw new Error('Failed to update course');
      }

      return updatedCourse;
    } catch (error) {
      throw new Error(`Failed to update course: ${error.message}`);
    }
  }
}
