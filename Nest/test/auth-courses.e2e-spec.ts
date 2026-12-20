import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import * as request from 'supertest';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../src/app/app.module';
import { User } from '../src/Schemas/user.schema';
import { Role } from '../src/Roles/Role.enum';

// Uses the separate nest_e2e database (see test/setup-e2e.ts).
describe('Sign-in and courses (e2e)', () => {
  let app: INestApplication;
  let connection: Connection;

  const password = 'Secret123!';
  const admin = {
    firstName: 'Admin',
    lastName: 'Test',
    email: 'admin@e2e.test',
    phone: '0500000000',
    address: 'Pool St 1',
    role: Role.Admin,
  };
  const user = {
    ...admin,
    firstName: 'User',
    email: 'user@e2e.test',
    role: Role.User,
  };

  let adminToken: string;
  let userToken: string;

  // A Monday at 10:00, a few weeks ahead: not Saturday and within opening hours.
  function nextMondayAt10(weeksAhead: number): Date {
    const d = new Date();
    d.setDate(d.getDate() + ((1 - d.getDay() + 7) % 7 || 7) + weeksAhead * 7);
    d.setHours(10, 0, 0, 0);
    return d;
  }
  const start = nextMondayAt10(4);
  const end = new Date(start);
  end.setDate(end.getDate() + 14); // three Mondays: start, +7, +14

  const course = {
    TeacherName: 'E2E Teacher',
    NumberOfMeeting: 0,
    CoursesType: 'Begginners',
    Gender: 'Female',
    StartDate: start.toISOString(),
    EndDate: end.toISOString(),
    duration: 1,
    price: 300,
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();

    connection = app.get<Connection>(getConnectionToken());
    await connection.dropDatabase();

    const userModel = app.get<Model<User>>(getModelToken(User.name));
    const hashed = await bcrypt.hash(password, 10);
    await userModel.create([
      { ...admin, password: hashed },
      { ...user, password: hashed },
    ]);
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await app.close();
  });

  describe('POST /signin', () => {
    it('returns a token and the role for correct credentials', async () => {
      const res = await request(app.getHttpServer())
        .post('/signin')
        .send({ email: admin.email, password })
        .expect(200);

      const [token, role] = res.body;
      expect(typeof token).toBe('string');
      expect(role).toBe(Role.Admin);
      adminToken = token;
    });

    it('returns the user role for a regular user', async () => {
      const res = await request(app.getHttpServer())
        .post('/signin')
        .send({ email: user.email, password })
        .expect(200);

      expect(res.body[1]).toBe(Role.User);
      userToken = res.body[0];
    });

    it('rejects a wrong password with 401', () =>
      request(app.getHttpServer())
        .post('/signin')
        .send({ email: admin.email, password: 'wrong' })
        .expect(401));

    it('rejects an unknown email with 404', () =>
      request(app.getHttpServer())
        .post('/signin')
        .send({ email: 'nobody@e2e.test', password })
        .expect(404));

    it('lets the token open GET /profile, without the password in it', async () => {
      const res = await request(app.getHttpServer())
        .get('/profile')
        .set('authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(res.body.email).toBe(user.email);
      expect(res.body.role).toBe(Role.User);
      expect(res.body.password).toBeUndefined();
    });

    it('rejects GET /profile without a token', () =>
      request(app.getHttpServer()).get('/profile').expect(401));
  });

  describe('courses', () => {
    let courseId: string;

    it('GET /course/getType lists the course types', async () => {
      const res = await request(app.getHttpServer())
        .get('/course/getType')
        .expect(200);
      expect(res.body).toContain('Begginners');
    });

    it('POST /course/add rejects a request without a token (401)', () =>
      request(app.getHttpServer())
        .post('/course/add')
        .send(course)
        .expect(401));

    it('POST /course/add rejects a regular user (403)', () =>
      request(app.getHttpServer())
        .post('/course/add')
        .set('authorization', `Bearer ${userToken}`)
        .send(course)
        .expect(403));

    it('POST /course/add lets an admin create a course and its schedule', async () => {
      const res = await request(app.getHttpServer())
        .post('/course/add')
        .set('authorization', `Bearer ${adminToken}`)
        .send(course)
        .expect(201);

      const [created, schedule] = res.body;
      expect(created.TeacherName).toBe(course.TeacherName);
      expect(created.NumberOfMeeting).toBe(3);
      expect(schedule).toHaveLength(3);
      courseId = created._id;
    });

    it('POST /course/add refuses a course that clashes with the schedule', async () => {
      const res = await request(app.getHttpServer())
        .post('/course/add')
        .set('authorization', `Bearer ${adminToken}`)
        .send(course)
        .expect(201);
      // The server answers with the bare JSON value false; supertest turns a
      // falsy body into {}, so check the raw text.
      expect(res.text).toBe('false');
      const list = await request(app.getHttpServer()).get('/course/get');
      expect(list.body).toHaveLength(1);
    });

    it('GET /course/get lists the upcoming course', async () => {
      const res = await request(app.getHttpServer())
        .get('/course/get')
        .expect(200);
      expect(res.body.map((c) => c._id)).toContain(courseId);
    });

    it('PUT /course/:id rejects a regular user (403)', () =>
      request(app.getHttpServer())
        .put(`/course/${courseId}`)
        .set('authorization', `Bearer ${userToken}`)
        .send({ price: 1 })
        .expect(403));

    it('PUT /course/:id lets an admin update the course', async () => {
      const res = await request(app.getHttpServer())
        .put(`/course/${courseId}`)
        .set('authorization', `Bearer ${adminToken}`)
        .send({ price: 350 })
        .expect(200);
      expect(res.body.price).toBe(350);
    });

    it('DELETE /course/:id rejects a regular user (403)', () =>
      request(app.getHttpServer())
        .delete(`/course/${courseId}`)
        .set('authorization', `Bearer ${userToken}`)
        .expect(403));

    it('DELETE /course/:id lets an admin delete the course and its schedule', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/course/${courseId}`)
        .set('authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(res.body.success).toBe(true);

      const list = await request(app.getHttpServer()).get('/course/get');
      expect(list.body.map((c) => c._id)).not.toContain(courseId);
      expect(await connection.collection('schedules').countDocuments()).toBe(0);
    });

    it('DELETE /course/:id answers 404 for a course that no longer exists', () =>
      request(app.getHttpServer())
        .delete(`/course/${courseId}`)
        .set('authorization', `Bearer ${adminToken}`)
        .expect(404));

    it('DELETE /course/:id answers 404 for a malformed id', () =>
      request(app.getHttpServer())
        .delete('/course/not-an-id')
        .set('authorization', `Bearer ${adminToken}`)
        .expect(404));
  });
});
