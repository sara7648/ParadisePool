/**
 * Seeds the local database with demo data (Israeli names, cities and phones).
 *
 *   npm run seed            -> refuses to run if the database already has users
 *   npm run seed -- --reset -> deletes the seeded collections first, then seeds
 *
 * All demo emails use the reserved example.com domain, so the 21:00 reminder
 * job can never email a real person.
 */
import mongoose, { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { config } from './config';
import { Role } from './Roles/role.enum';
import { UserSchema } from './Schemas/user.schema';
import { CreditDetailsSchema } from './Schemas/credit-details.schema';
import { CourseSchema, CoursesType, Gender } from './Schemas/courses/courses';
import { ScheduleSchema } from './Schemas/schedule/schedule';
import { EnrollmentSchema } from './Schemas/Enrollment/enrollment';
import {
  SubscriptionSchema,
  SubscriptionType,
} from './Schemas/subscription/subscription';
import { SatisfactionSchema } from './Schemas/satisfaction/satisfaction';
import { CommentSchema, status } from './Schemas/comments/comments';

const USER_PASSWORD = 'Pass1234';
const ADMIN_PASSWORD = 'Admin1234';
const DAY = 24 * 60 * 60 * 1000;

// Deterministic random numbers, so every run produces the same data.
let seedState = 20261220;
function rand(): number {
  seedState = (seedState + 0x6d2b79f5) | 0;
  let t = seedState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const randInt = (min: number, max: number) =>
  min + Math.floor(rand() * (max - min + 1));
const pick = <T>(items: T[]): T => items[Math.floor(rand() * items.length)];
function sample<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

const people: [string, string, Gender][] = [
  ['Noa', 'Levi', Gender.Female],
  ['Yossi', 'Cohen', Gender.Male],
  ['Tamar', 'Mizrahi', Gender.Female],
  ['Itai', 'Peretz', Gender.Male],
  ['Maya', 'Biton', Gender.Female],
  ['Avi', 'Dahan', Gender.Male],
  ['Shira', 'Avraham', Gender.Female],
  ['Daniel', 'Friedman', Gender.Male],
  ['Yael', 'Shapiro', Gender.Female],
  ['Omer', 'Ben-David', Gender.Male],
  ['Hila', 'Azoulay', Gender.Female],
  ['Eitan', 'Katz', Gender.Male],
  ['Michal', 'Ohana', Gender.Female],
  ['Lior', 'Amar', Gender.Male],
  ['Rivka', 'Goldberg', Gender.Female],
  ['Moshe', 'Malka', Gender.Male],
  ['Adi', 'Sasson', Gender.Female],
  ['Gal', 'Rosenberg', Gender.Male],
  ['Neta', 'Halevi', Gender.Female],
  ['Ariel', 'Vaknin', Gender.Male],
  ['Efrat', 'Elkayam', Gender.Female],
  ['Yonatan', 'Segal', Gender.Male],
  ['Chen', 'Hadad', Gender.Female],
  ['Uri', 'Weiss', Gender.Male],
];

const streets = [
  'Herzl',
  'Ben Yehuda',
  'Rothschild',
  'HaNasi',
  'Jabotinsky',
  'Weizmann',
  "Ahad Ha'am",
  'Bialik',
  'Rabbi Akiva',
  'HaPalmach',
  'Sokolov',
  'Allenby',
];
const cities = [
  'Jerusalem',
  'Tel Aviv',
  'Haifa',
  'Petah Tikva',
  'Bnei Brak',
  'Ramat Gan',
  'Netanya',
  'Rishon LeZion',
  'Modiin',
  'Beit Shemesh',
  'Ashdod',
  'Rehovot',
];

const phone = () =>
  `05${pick(['0', '2', '3', '4', '8'])}-${randInt(1000000, 9999999)}`;
const address = () => `${pick(streets)} ${randInt(1, 120)}, ${pick(cities)}`;
const emailFor = (first: string, last: string) =>
  `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '') + '@example.com';

// One weekly slot per course; no two slots overlap (the pool is one resource).
// weekday: 0 = Sunday ... 5 = Friday. No courses on Shabbat.
const courseDefs = [
  {
    teacher: 'Yael Mizrahi',
    type: CoursesType.Begginners,
    gender: Gender.Female,
    weekday: 0,
    hour: 16,
    duration: 1,
    meetings: 16,
    price: 450,
    capacity: 12,
    start: '2026-11-01',
  },
  {
    teacher: 'Avi Peretz',
    type: CoursesType.Begginners,
    gender: Gender.Male,
    weekday: 1,
    hour: 16,
    duration: 1,
    meetings: 16,
    price: 450,
    capacity: 12,
    start: '2026-11-01',
  },
  {
    teacher: 'Tamar Biton',
    type: CoursesType.Advanced,
    gender: Gender.Female,
    weekday: 2,
    hour: 18,
    duration: 1.5,
    meetings: 12,
    price: 600,
    capacity: 10,
    start: '2026-12-01',
  },
  {
    teacher: 'Eitan Friedman',
    type: CoursesType.Advanced,
    gender: Gender.Male,
    weekday: 3,
    hour: 18,
    duration: 1.5,
    meetings: 12,
    price: 600,
    capacity: 10,
    start: '2026-12-01',
  },
  {
    teacher: 'Shira Avraham',
    type: CoursesType.Hydrotherapy,
    gender: Gender.Female,
    weekday: 4,
    hour: 10,
    duration: 1,
    meetings: 10,
    price: 700,
    capacity: 6,
    start: '2026-11-15',
  },
  {
    teacher: 'Moshe Dahan',
    type: CoursesType.WaterExercise,
    gender: Gender.Male,
    weekday: 0,
    hour: 8,
    duration: 1,
    meetings: 20,
    price: 380,
    capacity: 15,
    start: '2026-10-01',
  },
  {
    teacher: 'Ronit Shapiro',
    type: CoursesType.WaterExercise,
    gender: Gender.Female,
    weekday: 2,
    hour: 9,
    duration: 1,
    meetings: 20,
    price: 380,
    capacity: 15,
    start: '2026-10-01',
  },
  {
    teacher: 'Dr. Lior Katz',
    type: CoursesType.TherapeuticSwimming,
    gender: Gender.Male,
    weekday: 1,
    hour: 11,
    duration: 1,
    meetings: 10,
    price: 750,
    capacity: 6,
    start: '2027-01-01',
  },
  {
    teacher: 'Omer Ben-David',
    type: CoursesType.LifeguardStudie,
    gender: Gender.Male,
    weekday: 3,
    hour: 14,
    duration: 3,
    meetings: 12,
    price: 1800,
    capacity: 14,
    start: '2026-12-01',
  },
  {
    teacher: 'Gil Azoulay',
    type: CoursesType.FreeSwimming,
    gender: Gender.Male,
    weekday: 5,
    hour: 7,
    duration: 2,
    meetings: 26,
    price: 40,
    capacity: 40,
    start: '2026-10-01',
  },
  {
    teacher: 'Hila Ohana',
    type: CoursesType.FreeSwimming,
    gender: Gender.Female,
    weekday: 4,
    hour: 20,
    duration: 2,
    meetings: 26,
    price: 40,
    capacity: 40,
    start: '2026-10-01',
  },
  {
    teacher: 'Neta Halevi',
    type: CoursesType.SwimmingForSubscribers,
    gender: Gender.Female,
    weekday: 0,
    hour: 19,
    duration: 2,
    meetings: 26,
    price: 0,
    capacity: 30,
    start: '2026-10-01',
  },
  {
    teacher: 'Uri Weiss',
    type: CoursesType.SwimmingForSubscribers,
    gender: Gender.Male,
    weekday: 1,
    hour: 19,
    duration: 2,
    meetings: 26,
    price: 0,
    capacity: 30,
    start: '2026-10-01',
  },
  {
    teacher: 'Efrat Elkayam',
    type: CoursesType.Begginners,
    gender: Gender.Female,
    weekday: 0,
    hour: 17,
    duration: 1,
    meetings: 14,
    price: 450,
    capacity: 12,
    start: '2027-01-01',
  },
  {
    teacher: 'Ariel Vaknin',
    type: CoursesType.Begginners,
    gender: Gender.Male,
    weekday: 1,
    hour: 17,
    duration: 1,
    meetings: 14,
    price: 450,
    capacity: 12,
    start: '2027-01-01',
  },
  {
    teacher: 'Rachel Toledano',
    type: CoursesType.Begginners,
    gender: Gender.Female,
    weekday: 2,
    hour: 11,
    duration: 1,
    meetings: 12,
    price: 420,
    capacity: 10,
    start: '2026-11-01',
  },
  {
    teacher: 'Yael Mizrahi',
    type: CoursesType.Begginners,
    gender: Gender.Female,
    weekday: 1,
    hour: 9,
    duration: 1,
    meetings: 12,
    price: 420,
    capacity: 10,
    start: '2026-06-01',
  },
  {
    teacher: 'Maya Golan',
    type: CoursesType.Advanced,
    gender: Gender.Female,
    weekday: 4,
    hour: 18,
    duration: 1.5,
    meetings: 12,
    price: 600,
    capacity: 10,
    start: '2027-02-01',
  },
  {
    teacher: 'Yonatan Segal',
    type: CoursesType.Advanced,
    gender: Gender.Male,
    weekday: 2,
    hour: 20,
    duration: 1.5,
    meetings: 12,
    price: 600,
    capacity: 10,
    start: '2026-11-01',
  },
  {
    teacher: 'Dr. Amir Toledano',
    type: CoursesType.Hydrotherapy,
    gender: Gender.Male,
    weekday: 3,
    hour: 10,
    duration: 1,
    meetings: 10,
    price: 700,
    capacity: 6,
    start: '2026-12-01',
  },
  {
    teacher: 'Dr. Sigal Mor',
    type: CoursesType.TherapeuticSwimming,
    gender: Gender.Female,
    weekday: 3,
    hour: 11,
    duration: 1,
    meetings: 10,
    price: 750,
    capacity: 6,
    start: '2026-12-01',
  },
  {
    teacher: 'Orly Nachmias',
    type: CoursesType.WaterExercise,
    gender: Gender.Female,
    weekday: 4,
    hour: 8,
    duration: 1,
    meetings: 20,
    price: 380,
    capacity: 15,
    start: '2026-11-01',
  },
  {
    teacher: 'Shlomo Biton',
    type: CoursesType.WaterExercise,
    gender: Gender.Male,
    weekday: 2,
    hour: 7,
    duration: 1,
    meetings: 20,
    price: 380,
    capacity: 15,
    start: '2026-11-01',
  },
  {
    teacher: 'Keren Ashkenazi',
    type: CoursesType.LifeguardStudie,
    gender: Gender.Female,
    weekday: 0,
    hour: 13,
    duration: 3,
    meetings: 12,
    price: 1800,
    capacity: 14,
    start: '2027-02-01',
  },
  {
    teacher: 'Liat Mor',
    type: CoursesType.FreeSwimming,
    gender: Gender.Female,
    weekday: 5,
    hour: 10,
    duration: 2,
    meetings: 26,
    price: 40,
    capacity: 40,
    start: '2026-10-01',
  },
  {
    teacher: 'Gil Azoulay',
    type: CoursesType.FreeSwimming,
    gender: Gender.Male,
    weekday: 0,
    hour: 6,
    duration: 1,
    meetings: 26,
    price: 40,
    capacity: 40,
    start: '2026-10-01',
  },
  {
    teacher: 'Neta Halevi',
    type: CoursesType.SwimmingForSubscribers,
    gender: Gender.Female,
    weekday: 3,
    hour: 20,
    duration: 2,
    meetings: 26,
    price: 0,
    capacity: 30,
    start: '2026-10-01',
  },
  {
    teacher: 'Uri Weiss',
    type: CoursesType.SwimmingForSubscribers,
    gender: Gender.Male,
    weekday: 4,
    hour: 6,
    duration: 1,
    meetings: 26,
    price: 0,
    capacity: 30,
    start: '2026-10-01',
  },
];

const feedback = [
  'The water was a perfect temperature this morning, thank you!',
  'Could you add more women-only free swimming hours on Fridays?',
  'The changing rooms need more hooks and a hair dryer.',
  'Yael is an amazing teacher, my kids finally love swimming.',
  'Is there parking for subscribers on Sunday evenings?',
  'The lockers on the left side do not close properly.',
  'Please extend the opening hours before the holidays.',
  'Great hydrotherapy course, my back feels much better.',
  'Can I freeze my monthly subscription while I am abroad?',
  'The lifeguard course schedule clashes with my reserve duty, is there an evening group?',
  'Will the pool be open during Chol HaMoed Pesach?',
  "The showers in the men's changing room were cold on Thursday.",
  'Do you offer a discount for families with more than three children?',
  'Avi was very patient with my son, who was afraid of the water. Thank you!',
  'The kiosk ran out of water bottles on Friday morning.',
  'Is there a beginners group for women over 60?',
  'I lost a blue towel and goggles on Sunday, did anyone find them?',
  'Can I pay for the course in three installments?',
  'The new lane ropes are a big improvement for lap swimming.',
  'There were too many people in the free swimming slot this Friday.',
  "Please add a non-slip mat near the kids' pool steps.",
  'Can my husband pick up my subscription card for me?',
  'The water exercise class with Ronit is the highlight of my week.',
  "Is there a lifeguard on duty during the subscribers' evening hours?",
  'The website did not let me sign up for the advanced course, it kept loading.',
];
const replies = [
  'Thank you for the feedback! We passed it on to the team.',
  'We are checking this and will update you soon.',
  'Yes, please come to the front desk and we will arrange it.',
  'Thanks, it has been fixed.',
  'Thank you for the kind words, we will tell the instructor!',
  'Yes, see the schedule page for the holiday opening hours.',
  'Lost items are kept at the front desk for 30 days.',
  'Sorry about that. We have spoken to the maintenance team.',
];
const managerMessages = [
  (name: string) =>
    `Hi ${name}, your subscription renewal is coming up. Come by the front desk if you have questions.`,
  (name: string) =>
    `Hi ${name}, next week's class is moved one hour later because of pool maintenance.`,
  (name: string) =>
    `Hi ${name}, we found the goggles you asked about. They are waiting at the front desk.`,
  (name: string) =>
    `Hi ${name}, a spot opened up in the course you asked about. Reply here if you still want it.`,
  (name: string) =>
    `Hi ${name}, the pool will close at 14:00 on Friday before the holiday. Chag Sameach!`,
  (name: string) =>
    `Hi ${name}, thank you for filling in the satisfaction survey. Your feedback helps us improve.`,
];

// Calendar weeks, so a 16:00 class stays at 16:00 across daylight saving changes.
function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + weeks * 7);
  return result;
}

function firstDate(from: string, weekday: number, hour: number): Date {
  const [y, m, d] = from.split('-').map(Number);
  const date = new Date(y, m - 1, d, hour, 0, 0, 0);
  while (date.getDay() !== weekday) date.setDate(date.getDate() + 1);
  return date;
}

function model(name: string, schema: mongoose.Schema): Model<any> {
  return mongoose.model(name, schema);
}

async function main() {
  const reset = process.argv.includes('--reset');
  await mongoose.connect(config.mongoUri, { family: 4 });
  console.log(`Connected to ${config.mongoUri}`);

  // Model names match the ones AppModule registers (Schema class names).
  const User = model('User', UserSchema);
  const CreditDetails = model('CreditDetails', CreditDetailsSchema);
  const Courses = model('Courses', CourseSchema);
  const Schedule = model('Schedule', ScheduleSchema);
  const Enrollment = model('Enrollment', EnrollmentSchema);
  const Subscription = model('Subscription', SubscriptionSchema);
  const Satisfaction = model('Satisfaction', SatisfactionSchema);
  const Comments = model('Comments', CommentSchema);
  const all = [
    User,
    CreditDetails,
    Courses,
    Schedule,
    Enrollment,
    Subscription,
    Satisfaction,
    Comments,
  ];

  if ((await User.estimatedDocumentCount()) > 0) {
    if (!reset) {
      console.error(
        'The database already has users. Run "npm run seed -- --reset" to delete the seeded collections and seed again.',
      );
      process.exitCode = 1;
      return;
    }
  }
  if (reset) {
    for (const m of all) await m.deleteMany({});
    console.log('Cleared existing data');
  }

  const now = new Date();

  // Users
  const userHash = await bcrypt.hash(USER_PASSWORD, 10);
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await User.create({
    firstName: 'Michal',
    lastName: 'Ben-Ami',
    email: 'admin@example.com',
    phone: '052-7654321',
    address: 'HaBrecha 1, Modiin',
    password: adminHash,
    role: Role.Admin,
  });
  const users = await User.insertMany(
    people.map(([first, last]) => ({
      firstName: first,
      lastName: last,
      email: emailFor(first, last),
      phone: phone(),
      address: address(),
      password: userHash,
      role: Role.User,
    })),
  );
  const genderOf = new Map<string, Gender>(
    users.map((u, i) => [String(u._id), people[i][2]]),
  );

  // Courses and their weekly schedule
  const courses = [];
  const scheduleDocs = [];
  for (const def of courseDefs) {
    const start = firstDate(def.start, def.weekday, def.hour);
    const end = addWeeks(start, def.meetings - 1);
    const course = await Courses.create({
      TeacherName: def.teacher,
      NumberOfMeeting: def.meetings,
      CoursesType: def.type,
      Gender: def.gender,
      StartDate: start,
      EndDate: end,
      duration: def.duration,
      price: def.price,
      capacity: def.capacity,
      register: 0,
    });
    courses.push(course);
    for (let i = 0; i < def.meetings; i++) {
      const begin = addWeeks(start, i);
      scheduleDocs.push({
        TimeBegin: begin,
        TimeEnd: new Date(begin.getTime() + def.duration * 60 * 60 * 1000),
        Course: course._id,
      });
    }
  }
  await Schedule.insertMany(scheduleDocs);

  // Enrollments: users join courses of their own gender, within capacity
  const enrollmentDocs = [];
  for (const course of courses) {
    const eligible = users.filter(
      (u) => genderOf.get(String(u._id)) === course.Gender,
    );
    const count = Math.min(
      course.capacity,
      randInt(Math.floor(eligible.length / 3), eligible.length - 2),
    );
    for (const u of sample(eligible, count)) {
      enrollmentDocs.push({
        user: u._id,
        course: course._id,
        registrationDate: new Date(
          course.StartDate.getTime() - randInt(1, 30) * DAY,
        ),
      });
    }
    course.register = count;
    await course.save();
  }
  await Enrollment.insertMany(enrollmentDocs);

  // Subscriptions (some active, some expired) and saved cards
  const subscriptionDocs = [];
  const cardDocs = [];
  for (const u of sample(users, 14)) {
    const type = pick([
      SubscriptionType.Weekly,
      SubscriptionType.Monthly,
      SubscriptionType.Monthly,
      SubscriptionType.Yearly,
    ]);
    const start = new Date(now.getTime() - randInt(0, 120) * DAY);
    const end = new Date(start);
    if (type === SubscriptionType.Weekly) end.setDate(end.getDate() + 7);
    if (type === SubscriptionType.Monthly) end.setMonth(end.getMonth() + 1);
    if (type === SubscriptionType.Yearly)
      end.setFullYear(end.getFullYear() + 1);
    subscriptionDocs.push({
      SubscriptionType: type,
      StartDate: start,
      EndDate: end,
      User: u._id,
    });
    cardDocs.push({
      nameCard: `${u.firstName} ${u.lastName}`,
      cardNumber: '4111111111111111', // standard test card number
      expDate: new Date(2028 + randInt(0, 2), randInt(0, 11), 1),
      cvv: '123',
      user: u._id,
    });
  }
  await Subscription.insertMany(subscriptionDocs);
  await CreditDetails.insertMany(cardDocs);

  // Satisfaction surveys (sliders are 1-100)
  const satisfactionDocs = [];
  for (const u of sample(users, 16)) {
    for (let i = 0; i < randInt(1, 3); i++) {
      satisfactionDocs.push({
        Service: randInt(55, 100),
        Availability: randInt(40, 95),
        Cleanly: randInt(50, 100),
        lessons: randInt(60, 100),
        Staff: randInt(65, 100),
        Date: new Date(now.getTime() - randInt(0, 90) * DAY),
        User: u._id,
      });
    }
  }
  await Satisfaction.insertMany(satisfactionDocs);

  // Comments: from signed-in users, from guests, and messages from the manager
  const commentDocs = [];
  feedback.forEach((content, i) => {
    const date = new Date(now.getTime() - randInt(0, 60) * DAY);
    const answered = i % 2 === 0;
    const base = answered
      ? {
          reply: pick(replies),
          status: status.old,
          statusReply: rand() < 0.5 ? status.new : status.old,
        }
      : { status: i < feedback.length * 0.6 ? status.old : status.new };
    if (i % 3 === 2) {
      const [first, last] = pick(people);
      commentDocs.push({
        ...base,
        firstName: first,
        email:
          `${first}.${last}.guest`.toLowerCase().replace(/[^a-z.]/g, '') +
          '@example.com',
        address: address(),
        content,
        date,
      });
    } else {
      commentDocs.push({ ...base, user: pick(users)._id, content, date });
    }
  });
  for (const u of sample(users, 10)) {
    commentDocs.push({
      user: admin._id,
      to: u._id,
      content: pick(managerMessages)(u.firstName),
      date: new Date(now.getTime() - randInt(0, 14) * DAY),
      status: rand() < 0.6 ? status.new : status.old,
    });
  }
  await Comments.insertMany(commentDocs);

  console.log(`Seeded:
  users          ${users.length + 1} (1 admin)
  courses        ${courses.length}
  schedule       ${scheduleDocs.length}
  enrollments    ${enrollmentDocs.length}
  subscriptions  ${subscriptionDocs.length}
  credit cards   ${cardDocs.length}
  satisfaction   ${satisfactionDocs.length}
  comments       ${commentDocs.length}

Admin login: admin@example.com / ${ADMIN_PASSWORD}
User login:  noa.levi@example.com (or any other user) / ${USER_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
