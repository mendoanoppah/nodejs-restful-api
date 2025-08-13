import supertest from "supertest";
import { createManyTestContacts, createTestContact, createTestUser, getTestContact, removeAllTestContacts, removeTestUser } from "./test-utill";
import { web } from "../src/application/web";
import { logger } from "../src/application/logging";

describe('POST /api/contacts', () => {

  beforeEach(async () => {
    await createTestUser();
  });

  afterEach(async () => {
    await removeAllTestContacts();
    await removeTestUser();
  });

  it('should can create new contact', async () => {
    const result = await supertest(web)
      .post('/api/contacts')
      .set('Authorization', 'kesel')
      .send({
        first_name: "test",
        last_name: "test",
        email: "pisang@gmail.com",
        phone: "00099999"
      });
    expect(result.status).toBe(200);
    expect(result.body.data.id).toBeDefined();
    expect(result.body.data.first_name).toBe("test");
    expect(result.body.data.last_name).toBe("test");
    expect(result.body.data.email).toBe("pisang@gmail.com");
    expect(result.body.data.phone).toBe("00099999");
  });

  it('should REJECT if req is not valid', async () => {
    const result = await supertest(web)
      .post('/api/contacts')
      .set('Authorization', 'kesel')
      .send({
        first_name: "",
        last_name: "test",
        email: "error",
        phone: "0009999944444444444444444444444444444444444424"
      });
    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });
});

describe('GET /api/contacts/:contactId', () => {

  beforeEach(async () => {
    await createTestUser();
    await createTestContact();
  });

  afterEach(async () => {
    await removeAllTestContacts();
    await removeTestUser();
  });

  it('should be able to get contact', async () => {
    const testContact = await getTestContact();
    // logger.info(testContact)

    const result = await supertest(web)
      .get('/api/contacts/' + testContact.id)
      .set('Authorization', 'kesel')

    expect(result.status).toBe(200);
    expect(result.body.data.id).toBe(testContact.id);
    expect(result.body.data.first_name).toBe(testContact.first_name);
    expect(result.body.data.last_name).toBe(testContact.last_name);
    expect(result.body.data.email).toBe(testContact.email);
    expect(result.body.data.phone).toBe(testContact.phone);
  });

  it('should be able to return 404 if contactId is not found', async () => {
    const testContact = await getTestContact();

    const result = await supertest(web)
      .get('/api/contacts/' + (testContact.id + 1))
      .set('Authorization', 'kesel')

    expect(result.status).toBe(404);
  });
});


describe('PUT /api/contacts/:contactId', () => {

  beforeEach(async () => {
    await createTestUser();
    await createTestContact();
  });

  afterEach(async () => {
    await removeAllTestContacts();
    await removeTestUser();
  });

  it('should be able to update existing contacts', async () => {
    const testContact = await getTestContact();

    const result = await supertest(web)
      .put('/api/contacts/' + testContact.id)
      .set('Authorization', 'kesel')
      .send({
        first_name: "test",
        last_name: "test",
        email: "test@ioo.com",
        phone: "00008888"
      });

    expect(result.status).toBe(200);
    expect(result.body.data.id).toBe(testContact.id);
    expect(result.body.data.first_name).toBe("test");
    expect(result.body.data.email).toBe("test@ioo.com");
    expect(result.body.data.phone).toBe("00008888");
  });

  it('should be able to reject if request is invalid', async () => {
    const testContact = await getTestContact();

    const result = await supertest(web)
      .put('/api/contacts/' + testContact.id)
      .set('Authorization', 'kesel')
      .send({
        first_name: "",
        last_name: "",
        email: "dasdasdsada232",
        phone: ""
      });

    expect(result.status).toBe(400);
  });

  it('should be able to reject if contact is not found', async () => {
    const testContact = await getTestContact();

    const result = await supertest(web)
      .put('/api/contacts/' + (testContact.id + 1))
      .set('Authorization', 'kesel')
      .send({
        first_name: "test",
        last_name: "test",
        email: "test@ioo.com",
        phone: "00008888"
      });

    expect(result.status).toBe(404);
  });
});

describe('DELETE /api/contacts/:contactId', () => {

  beforeEach(async () => {
    await createTestUser();
    await createTestContact();
  });

  afterEach(async () => {
    await removeAllTestContacts();
    await removeTestUser();
  });

  it('should be able to delete contact', async () => {
    let testContact = await getTestContact();
    const result = await supertest(web)
      .delete('/api/contacts/' + testContact.id)
      .set('Authorization', 'kesel');

    expect(result.status).toBe(200);
    expect(result.body.data).toBe("OK")

    testContact = await getTestContact();
    expect(testContact).toBeNull();
  });

  it('should be able to reject if contact is not found', async () => {
    let testContact = await getTestContact();
    const result = await supertest(web)
      .delete('/api/contacts/' + (testContact.id + 1))
      .set('Authorization', 'kesel');

    expect(result.status).toBe(404);
  });
});

describe('GET /api/contacts', () => {

  beforeEach(async () => {
    await createTestUser();
    await createManyTestContacts();
  });

  afterEach(async () => {
    await removeAllTestContacts();
    await removeTestUser();
  });

  it('should be able to search without parameter', async () => {
    const result = await supertest(web)
      .get('/api/contacts')
      .set('Authorization', 'kesel')

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(10);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.total_page).toBe(2);
    expect(result.body.paging.total_item).toBe(15);
  });

  it('should be able to search page 2', async () => {
    const result = await supertest(web)
      .get('/api/contacts')
      .query({
        page: 2
      })
      .set('Authorization', 'kesel')
    
    // logger.info(result.body);

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(5);
    expect(result.body.paging.page).toBe(2);
    expect(result.body.paging.total_page).toBe(2);
    expect(result.body.paging.total_item).toBe(15);
  });

  it('should be able to search using name', async () => {
    const result = await supertest(web)
      .get('/api/contacts')
      .query({
        name: "test 1"
      })
      .set('Authorization', 'kesel')
    
    // logger.info(result.body);

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(6);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.total_page).toBe(1);
    expect(result.body.paging.total_item).toBe(6);
  });

  it('should be able to search using email', async () => {
    const result = await supertest(web)
      .get('/api/contacts')
      .query({
        email: "test1"
      })
      .set('Authorization', 'kesel')

    // logger.info(result.body);

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(6);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.total_page).toBe(1);
    expect(result.body.paging.total_item).toBe(6);
  });

  it('should be able to search using phone', async () => {
    const result = await supertest(web)
      .get('/api/contacts')
      .query({
        phone: "000088881"
      })
      .set('Authorization', 'kesel')

    // logger.info(result.body);

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(6);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.total_page).toBe(1);
    expect(result.body.paging.total_item).toBe(6);
  });
});
