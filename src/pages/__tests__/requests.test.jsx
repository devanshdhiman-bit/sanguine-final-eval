import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, loginAsDemo } from '../../test/testUtils';
import { requestsApi } from '../../services/api';

const feedCards = () => screen.queryAllByRole('article');

async function fillRequestForm(user, { patient = 'Mohan Das', hospital = 'Test Hospital', units = '2', contact = '9123456780', city = 'Delhi' } = {}) {
  await user.type(await screen.findByLabelText('Patient name'), patient);
  await user.type(screen.getByLabelText('Hospital'), hospital);
  await user.click(screen.getByRole('radio', { name: 'AB+' }));
  await user.type(screen.getByLabelText('Units required'), units);
  await user.type(screen.getByLabelText('Contact number'), contact);
  await user.type(screen.getByLabelText('City'), city);
  await user.click(screen.getByRole('radio', { name: 'Critical' }));
}

describe('Blood requests', () => {
  test('lists open requests by default; status filter can show fulfilled ones', async () => {
    const user = userEvent.setup();
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    await user.selectOptions(screen.getByLabelText('Status'), 'Fulfilled');
    await waitFor(() => expect(feedCards()).toHaveLength(1));
    expect(within(feedCards()[0]).getByText('Harpreet Singh')).toBeInTheDocument();
  });

  test('form validates before saving', async () => {
    const user = userEvent.setup();
    renderApp('/requests');
    await user.click(await screen.findByRole('button', { name: /post blood request/i }));
    expect(await screen.findAllByText('This field is required.')).not.toHaveLength(0);
    expect((await requestsApi.list()).total).toBe(3);
  });

  test('Create: a valid request is saved, shown in the feed, and the form clears', async () => {
    const user = userEvent.setup();
    renderApp('/requests');
    await fillRequestForm(user);
    await user.click(screen.getByRole('button', { name: /post blood request/i }));
    expect(await screen.findByText(/no real donors are notified/i)).toBeInTheDocument();
    await waitFor(() => expect(feedCards()).toHaveLength(3));
    expect(screen.getByText('Mohan Das')).toBeInTheDocument();
    expect(screen.getByLabelText('Patient name')).toHaveValue('');
    const saved = (await requestsApi.list({ filters: { patient: 'Mohan Das' } })).items[0];
    expect(saved).toMatchObject({ bloodGroup: 'AB+', urgency: 'Critical', urgencyRank: 3, units: 2, status: 'Open' });
  });

  test('Read: sort by most urgent puts the critical request first', async () => {
    const user = userEvent.setup();
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    await user.click(screen.getByRole('button', { name: /sort:/i }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Most urgent' }));
    await waitFor(() => expect(within(feedCards()[0]).getByText('Ramesh Kumar')).toBeInTheDocument());
  });

  test('signed-out visitors cannot manage requests', async () => {
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    expect(screen.queryByRole('button', { name: /mark fulfilled/i })).not.toBeInTheDocument();
  });

  test('Update: edit in a modal (PUT)', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    const card = feedCards().find((c) => within(c).queryByText('Simran Kaur'));
    await user.click(within(card).getByRole('button', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog', { name: /edit blood request/i });
    const units = within(dialog).getByLabelText('Units required');
    expect(units).toHaveValue(1);
    await user.clear(units);
    await user.type(units, '4');
    await user.click(within(dialog).getByRole('button', { name: /save changes/i }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('4 unit(s) needed')).toBeInTheDocument();
    expect((await requestsApi.get('req_2')).units).toBe(4);
  });

  test('Update: "Mark fulfilled" (PATCH) moves it out of the Open list', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    const card = feedCards().find((c) => within(c).queryByText('Ramesh Kumar'));
    await user.click(within(card).getByRole('button', { name: /mark fulfilled/i }));
    await waitFor(() => expect(feedCards()).toHaveLength(1));
    expect((await requestsApi.get('req_1')).status).toBe('Fulfilled');
  });

  test('Delete: needs confirmation; cancelling keeps it, confirming removes it', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/requests');
    await waitFor(() => expect(feedCards()).toHaveLength(2));
    const card = () => feedCards().find((c) => within(c).queryByText('Simran Kaur'));
    await user.click(within(card()).getByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(feedCards()).toHaveLength(2);

    await user.click(within(card()).getByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(feedCards()).toHaveLength(1));
    await expect(requestsApi.get('req_2')).rejects.toMatchObject({ status: 404 });
  });

  test('owned requests can only be managed by their owner', async () => {
    loginAsDemo();
    await requestsApi.create({ patient: 'Owned By Someone', bloodGroup: 'A+', hospital: 'H', units: 1, contact: '9123456780', city: 'X', urgency: 'Low', urgencyRank: 1, status: 'Open', ownerEmail: 'other@x.com' });
    renderApp('/requests');
    const card = await screen.findByText('Owned By Someone').then((n) => n.closest('article'));
    expect(within(card).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });
});
