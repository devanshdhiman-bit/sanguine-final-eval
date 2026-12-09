import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, loginAsDemo } from '../../test/testUtils';
import { donorsApi } from '../../services/api';

describe('Donor registration', () => {
  test('shows validation errors and does not save when the form is invalid', async () => {
    const user = userEvent.setup();
    renderApp('/register-donor');
    await user.click(await screen.findByRole('button', { name: /complete registration/i }));
    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(screen.getAllByText('This field is required.').length).toBeGreaterThanOrEqual(5);
    expect(screen.getByText(/please confirm to continue/i)).toBeInTheDocument();
    expect((await donorsApi.list()).total).toBe(12);
  });

  test('field-level validation: age range, phone and email messages appear on blur', async () => {
    const user = userEvent.setup();
    renderApp('/register-donor');
    await user.type(await screen.findByLabelText('Age'), '15');
    await user.type(screen.getByLabelText('Phone number'), '12345');
    await user.type(screen.getByLabelText('Email address'), 'nope');
    await user.tab();
    expect(screen.getByText('Must be between 18 and 65.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
  });

  test('a valid submission creates the donor and opens their profile', async () => {
    const user = userEvent.setup();
    renderApp('/register-donor');
    await user.type(await screen.findByLabelText('Full name'), 'Tara Banerjee');
    await user.type(screen.getByLabelText('Age'), '29');
    await user.type(screen.getByLabelText('Weight (kg)'), '62');
    await user.click(screen.getByRole('radio', { name: 'B-' }));
    await user.type(screen.getByLabelText('Phone number'), '9876543210');
    await user.type(screen.getByLabelText('Email address'), 'tara@example.com');
    await user.type(screen.getByLabelText('Address'), '12 Rose Lane');
    await user.type(screen.getByLabelText('City'), 'Pune');
    await user.click(screen.getByLabelText(/i confirm the information/i));
    await user.click(screen.getByRole('button', { name: /complete registration/i }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Tara Banerjee' })).toBeInTheDocument();
    const { items } = await donorsApi.list({ filters: { name: 'Tara Banerjee' } });
    expect(items[0]).toMatchObject({ bloodGroup: 'B-', age: 29, city: 'Pune', available: true });
  });
});

describe('Find donors: search, filter, sort, pagination', () => {
  const cards = () => screen.queryAllByRole('article');

  test('lists the first page and "Load more" appends the rest', async () => {
    const user = userEvent.setup();
    renderApp('/donors');
    await waitFor(() => expect(cards()).toHaveLength(6));
    expect(screen.getByText('Showing 6 of 12 donors')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /load more donors/i }));
    await waitFor(() => expect(cards()).toHaveLength(12));
    expect(screen.queryByRole('button', { name: /load more/i })).not.toBeInTheDocument();
  });

  test('blood group filter (also pre-selected from ?group=)', async () => {
    renderApp('/donors?group=O%2B');
    await waitFor(() => expect(screen.getByText(/Showing \d+ of 2 donors/)).toBeInTheDocument());
    cards().forEach((c) => expect(within(c).getAllByText('O+').length).toBeGreaterThan(0));
    expect(screen.getByLabelText('Blood group')).toHaveValue('O+');
  });

  test('availability filter hides unavailable donors', async () => {
    const user = userEvent.setup();
    renderApp('/donors');
    await waitFor(() => expect(cards()).toHaveLength(6));
    await user.click(screen.getByLabelText('Available only'));
    await waitFor(() => expect(screen.getByText(/of 9 donors/)).toBeInTheDocument());
    expect(screen.queryByText('Currently unavailable')).not.toBeInTheDocument();
  });

  test('city search is debounced and shows an empty state with a way back', async () => {
    const user = userEvent.setup();
    renderApp('/donors');
    await waitFor(() => expect(cards()).toHaveLength(6));
    await user.type(screen.getByLabelText('City'), 'Atlantis');
    expect(await screen.findByText('No donors match those filters')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    await user.clear(screen.getByLabelText('City'));
    await waitFor(() => expect(cards()).toHaveLength(6));
  });

  test('sorting by name reorders results', async () => {
    const user = userEvent.setup();
    renderApp('/donors');
    await waitFor(() => expect(cards()).toHaveLength(6));
    await user.click(screen.getByRole('button', { name: /sort:/i }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Name (A–Z)' }));
    await waitFor(() => expect(within(cards()[0]).getByRole('heading')).toHaveTextContent('Aarav Sharma'));
  });

  test('sample donors cannot be called', async () => {
    renderApp('/donors');
    await waitFor(() => expect(cards()).toHaveLength(6));
    expect(screen.queryByRole('link', { name: /contact donor/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(/contact disabled for samples/i).length).toBe(6);
  });
});

describe('Donor CRUD for a signed-in user', () => {
  test('edit (PUT) changes the record and the detail page shows it', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/donors/seed_donor_1/edit');
    const city = await screen.findByLabelText('City');
    await user.clear(city);
    await user.type(city, 'Shimla');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Isha Verma' })).toBeInTheDocument();
    expect(await screen.findByText(/Shimla · Female/)).toBeInTheDocument();
    expect((await donorsApi.get('seed_donor_1')).city).toBe('Shimla');
  });

  test('availability toggle (PATCH) updates the badge', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/donors/seed_donor_1');
    await user.click(await screen.findByRole('button', { name: /mark unavailable/i }));
    expect(await screen.findByRole('button', { name: /mark available/i })).toBeInTheDocument();
    expect((await donorsApi.get('seed_donor_1')).available).toBe(false);
  });

  test('delete asks for confirmation, then removes the donor from the list', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/donors/seed_donor_1');
    await user.click(await screen.findByRole('button', { name: /delete profile/i }));
    const dialog = screen.getByRole('dialog', { name: /delete this donor profile/i });
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await screen.findByRole('heading', { name: /search the donor network/i });
    expect((await donorsApi.list()).total).toBe(11);
    await expect(donorsApi.get('seed_donor_1')).rejects.toMatchObject({ status: 404 });
  });

  test('signed-out visitors see no management buttons', async () => {
    renderApp('/donors/seed_donor_1');
    await screen.findByRole('heading', { level: 1, name: 'Isha Verma' });
    expect(screen.queryByRole('button', { name: /delete profile/i })).not.toBeInTheDocument();
    expect(screen.getByText(/to manage donor profiles/i)).toBeInTheDocument();
  });
});

describe('loading and error states', () => {
  afterEach(() => jest.restoreAllMocks());

  test('shows a loading indicator, then results', async () => {
    renderApp('/donors');
    expect(screen.getByText('Loading donors…')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryAllByRole('article')).toHaveLength(6));
  });

  test('shows an error with Try again, and recovers', async () => {
    const user = userEvent.setup();
    const spy = jest.spyOn(donorsApi, 'list').mockRejectedValueOnce(new Error('Server on fire'));
    renderApp('/donors');
    expect(await screen.findByRole('alert')).toHaveTextContent('Server on fire');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.queryAllByRole('article')).toHaveLength(6));
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
