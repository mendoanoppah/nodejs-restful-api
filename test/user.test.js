import { logger } from "../src/application/logging";
import { web } from "../src/application/web";
import supertest from "supertest";
import { createTestUser, getTestUser, removeTestUser } from "./test-utill.js";
import bcrypt from "bcrypt";

describe('POST /api/users', () => {
  
  afterEach(async () => {
    await removeTestUser();
  });

  it('should can register new user', async () => {
    const result = await supertest(web)
      .post('/api/users')
      .send({
        username: "test",
        password: "rahasia123",
        name: "testname"
      });

    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.password).toBeUndefined();
    expect(result.body.data.name).toBe("testname");
  });

  it('should reject if request invalid', async () => {
    const result = await supertest(web)
      .post('/api/users')
      .send({
        username: "",
        password: "123",
        name: ""
      });

    // logger.info(result.body);

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it('should can register another new user', async () => {
    const result = await supertest(web)
      .post('/api/users')
      .send({
        username: "test",
        password: "rahasia123",
        name: "testname"
      });

    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.password).toBeUndefined();
    expect(result.body.data.name).toBe("testname");
  });
});

describe('POST /api/users/login', () => {

  beforeEach(async () => {
    await createTestUser();
  });

  afterEach(async () => {
    await removeTestUser();
  });

  it('should be able to login', async () => {
    const result = await supertest(web)
      .post('/api/users/login')
      .send({
        username: "test",
        password: "rahasia123",
      })

    // logger.info(result.body);
    // logger.info(result.status);
    // logger.info(result.body.data.token);

    expect(result.status).toBe(200);
    expect(result.body.data.token).toBeDefined();
    expect(result.body.data.token).not.toBe("kesel");
  });

  it('should be reject if login invalid', async () => {
    const result = await supertest(web)
      .post('/api/users/login')
      .send({
        username: "",
        password: "",
      })

    // logger.info(result.body);
    // logger.info(result.status);

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it('should be reject if password is wrong', async () => {
    const result = await supertest(web)
      .post('/api/users/login')
      .send({
        username: "test",
        password: "asal aja"
      });

    // logger.info(result.body);
    // logger.info(result.status);

    expect(result.status).toBe(401);
    expect(result.body.errors).toBeDefined();
  });

  it('should be reject if username is wrong', async () => {
    const result = await supertest(web)
      .post('/api/users/login')
      .send({
        username: "salah",
        password: "ngawur"
      });

    // logger.info(result.body);
    // logger.info(result.status);

    expect(result.status).toBe(401);
    expect(result.body.errors).toBeDefined();
  });
});

describe('GET /api/users/current', () => {

  beforeEach(async () => {
    await createTestUser();
  });

  afterEach(async () => {
    await removeTestUser();
  });

  it('should be able to get users now', async () => {
    const result = await supertest(web)
      .get('/api/users/current')
      .set('Authorization', 'kesel');
    
    // logger.info(result.status);
    // logger.info(result.body.data.name);
    // logger.info(result.body.data.username);
    
    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.name).toBe("testname");
  });

  it('should be reject if token is invalid', async () => {
    const result = await supertest(web)
      .get('/api/users/current')
      .set('Authorization', 'token salah');
    
    // logger.info(result.status);
    // logger.info(result.body.data.name);
    // logger.info(result.body.data.username);
    
    expect(result.status).toBe(401);
    expect(result.body.errors).toBeDefined();
  });
});

describe('PATCH /api/users/current', () => {
  
  beforeEach(async () => {
    await createTestUser();
  });

  afterEach(async () => {
    await removeTestUser();
  });

  it("should be able to update the user", async () => {
    const result = await supertest(web)
      .patch('/api/users/current')
      .set("Authorization", "kesel")
      .send({
        name: "ioo",
        password: "rahasiadong"
      });
    
    // logger.info(result.status);
    
    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.name).toBe("ioo");

    const user = await getTestUser();
    expect(await bcrypt.compare("rahasiadong", user.password)).toBe(true);
  });

  it("should be able to update the user name", async () => {
    const result = await supertest(web)
      .patch('/api/users/current')
      .set("Authorization", "kesel")
      .send({
        name: "ioo",
      });
    
    // logger.info(result.status);
    
    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.name).toBe("ioo");
  });

  it("should be able to update the user password", async () => {
    const result = await supertest(web)
      .patch('/api/users/current')
      .set("Authorization", "kesel")
      .send({
        password: "rahasiadong"
      });

    // logger.info(result.status);

    expect(result.status).toBe(200);
    expect(result.body.data.username).toBe("test");
    expect(result.body.data.name).toBe("testname");

    const user = await getTestUser();
    expect(await bcrypt.compare("rahasiadong", user.password)).toBe(true);
  });

  it("should be able to reject if request is not valid", async () => {
    const result = await supertest(web)
      .patch('/api/users/current')
      .set("Authorization", "salah")
      .send({});

    // logger.info(result.status);

    expect(result.status).toBe(401);
  });
});

describe('DELETE /api/users/logout', () => {

  beforeEach(async () => {
    await createTestUser();
  });

  afterEach(async () => {
    await removeTestUser();
  });

  it('shoud be able to logout', async () => {
    const result = await supertest(web)
      .delete('/api/users/logout')
      .set('Authorization', 'kesel');

    expect(result.status).toBe(200);
    expect(result.body.data).toBe("OK");

    const user = await getTestUser();
    expect(user.token).toBeNull();
  });

  it('shoud be reject logout if token is invalid', async () => {
    const result = await supertest(web)
      .delete('/api/users/logout')
      .set('Authorization', 'salah');

    expect(result.status).toBe(401);
  });
});
