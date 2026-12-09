import { campsApi } from '../api';
import { listUpcomingCamps, registerForCamp, changeRegistrationStatus, deleteRegistration, listMyRegistrations } from '../../features/camps/campService';

const form = (over = {}) => ({ fullName: 'Asha Rao', phone: '9876543210', email: 'Asha@x.com', bloodGroup: 'O+', slot: 'Morning (9 AM – 12 PM)', ...over });
const seats = async (id) => (await campsApi.get(id)).registered;

describe('camp registrations', () => {
  test('lists only upcoming camps sorted by date', async () => {
    const camps = await listUpcomingCamps();
    expect(camps.length).toBe(4);
    expect([...camps].sort((a, b) => a.date.localeCompare(b.date))).toEqual(camps);
  });

  test('register creates a record and takes a seat', async () => {
    const before = await seats('camp_1');
    const reg = await registerForCamp('camp_1', form());
    expect(reg).toMatchObject({ status: 'Registered', email: 'asha@x.com', campTitle: 'Corporate Donor Drive' });
    expect(await seats('camp_1')).toBe(before + 1);
    expect(await listMyRegistrations('ASHA@x.com')).toHaveLength(1);
  });

  test('blocks duplicates and full camps', async () => {
    await registerForCamp('camp_1', form());
    await expect(registerForCamp('camp_1', form())).rejects.toThrow(/already registered/i);
    await expect(registerForCamp('camp_4', form())).rejects.toThrow(/full/i); // seeded 2/2
  });

  test('cancel frees a seat; re-activating takes it again', async () => {
    const before = await seats('camp_2');
    const reg = await registerForCamp('camp_2', form());
    const cancelled = await changeRegistrationStatus(reg, 'Cancelled');
    expect(cancelled.status).toBe('Cancelled');
    expect(await seats('camp_2')).toBe(before);
    await changeRegistrationStatus(cancelled, 'Confirmed');
    expect(await seats('camp_2')).toBe(before + 1);
  });

  test('moving between active statuses does not change the seat count', async () => {
    const reg = await registerForCamp('camp_3', form());
    const n = await seats('camp_3');
    await changeRegistrationStatus(reg, 'Confirmed');
    expect(await seats('camp_3')).toBe(n);
  });

  test('delete removes the record and frees the seat of an active registration', async () => {
    const before = await seats('camp_1');
    const reg = await registerForCamp('camp_1', form());
    await deleteRegistration(reg);
    expect(await seats('camp_1')).toBe(before);
    expect(await listMyRegistrations('asha@x.com')).toHaveLength(0);
  });
});
