import { donorsApi, requestsApi } from '../api';
import { buildDonorQuery, createDonor, updateDonor, setDonorAvailability, deleteDonor, listDonors, buildDonorRecord } from '../../features/donors/donorService';

const values = {
  fullName: ' Test Donor ', age: '30', gender: 'Male', bloodGroup: 'AB-', weight: '70', phone: '9876543210',
  email: 'TEST@Example.com', address: '1 Road', pincode: '', city: 'Mohali', lastDonation: '', available: true,
};

describe('local adapter CRUD (donors)', () => {
  test('seeds sample data on first read', async () => {
    const { items, total } = await donorsApi.list();
    expect(total).toBe(12);
    expect(items.every((d) => d.isSample)).toBe(true);
  });

  test('Create (POST) adds a cleaned record at the top', async () => {
    const created = await createDonor(values, 'me@x.com');
    expect(created).toMatchObject({ name: 'Test Donor', age: 30, email: 'test@example.com', ownerEmail: 'me@x.com', donationsCount: 0 });
    expect(created.id).toBeTruthy();
    const { items, total } = await donorsApi.list({ sort: 'createdAt', order: 'desc' });
    expect(total).toBe(13);
    expect(items[0].id).toBe(created.id);
  });

  test('Read (GET one) and 404 for unknown id', async () => {
    const created = await createDonor(values);
    expect((await donorsApi.get(created.id)).name).toBe('Test Donor');
    await expect(donorsApi.get('nope')).rejects.toMatchObject({ status: 404 });
  });

  test('Update (PUT) replaces fields but keeps id and createdAt', async () => {
    const created = await createDonor(values);
    const updated = await updateDonor(created, { ...values, fullName: 'Renamed', city: 'Pune' });
    expect(updated).toMatchObject({ id: created.id, name: 'Renamed', city: 'Pune', createdAt: created.createdAt });
  });

  test('Patch changes one field only', async () => {
    const created = await createDonor(values);
    const patched = await setDonorAvailability(created.id, false);
    expect(patched.available).toBe(false);
    expect(patched.name).toBe('Test Donor');
  });

  test('Delete (DELETE) removes the record; deleting twice fails', async () => {
    const created = await createDonor(values);
    await deleteDonor(created.id);
    await expect(donorsApi.get(created.id)).rejects.toMatchObject({ status: 404 });
    await expect(deleteDonor(created.id)).rejects.toMatchObject({ status: 404 });
  });

  test('search + filter + sort + pagination through listDonors', async () => {
    const mohali = await listDonors({ city: 'moh' });
    expect(mohali.items.every((d) => d.city === 'Mohali')).toBe(true);
    const available = await listDonors({ availableOnly: true, limit: 100 });
    expect(available.items.every((d) => d.available)).toBe(true);
    const page1 = await listDonors({ sortKey: 'name', page: 1 });
    const page2 = await listDonors({ sortKey: 'name', page: 2 });
    expect(page1.items).toHaveLength(6);
    expect(page1.items[0].name.localeCompare(page2.items[0].name)).toBeLessThan(0);
    expect(page1.total).toBe(12);
  });

  test('buildDonorQuery maps UI state to a query', () => {
    expect(buildDonorQuery({ group: 'O+', availableOnly: true, sortKey: 'donations', page: 2 })).toMatchObject({
      filters: { bloodGroup: 'O+', available: true }, sort: 'donationsCount', order: 'desc', page: 2,
    });
    expect(buildDonorRecord(values).phone).toBe('9876543210');
  });
});

test('requests seed includes both open and fulfilled', async () => {
  const open = await requestsApi.list({ filters: { status: 'Open' } });
  const done = await requestsApi.list({ filters: { status: 'Fulfilled' } });
  expect(open.total).toBe(2);
  expect(done.total).toBe(1);
});
