import { lookupPincode } from '../pincodeApi';

const respond = (body, ok = true, status = 200) => jest.fn().mockResolvedValue({ ok, status, json: async () => body });

afterEach(() => { delete global.fetch; });

test('returns the city for a valid PIN', async () => {
  global.fetch = respond([{ Status: 'Success', PostOffice: [{ Name: 'Sector 17', District: 'Chandigarh', State: 'Chandigarh' }] }]);
  await expect(lookupPincode('160017')).resolves.toEqual({ city: 'Chandigarh', district: 'Chandigarh', state: 'Chandigarh' });
  expect(global.fetch.mock.calls[0][0]).toMatch(/160017$/);
});

test('rejects malformed PINs without calling the network', async () => {
  global.fetch = jest.fn();
  await expect(lookupPincode('12')).rejects.toThrow(/valid 6-digit/);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('reports "not found" when the API says Error', async () => {
  global.fetch = respond([{ Status: 'Error', PostOffice: null }]);
  await expect(lookupPincode('999999')).rejects.toThrow(/No location found/);
});

test('retries once on a server error then fails with a message', async () => {
  global.fetch = respond({}, false, 503);
  await expect(lookupPincode('160017')).rejects.toThrow(/Lookup failed/);
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
