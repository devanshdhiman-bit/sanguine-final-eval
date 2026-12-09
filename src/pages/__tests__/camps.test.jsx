import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, loginAsDemo } from '../../test/testUtils';
import { campsApi, registrationsApi } from '../../services/api';

describe('Camps', () => {
  test('lists upcoming camps with seat progress; full camps are disabled', async () => {
    loginAsDemo();
    renderApp('/camps');
    expect(await screen.findByText('Corporate Donor Drive')).toBeInTheDocument();
    expect(screen.getByText('41/60 seats filled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Camp Full' })).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Register for Camp' })).toHaveLength(3);
  });

  test('signed-out visitors are asked to log in', async () => {
    renderApp('/camps');
    await screen.findByText('Corporate Donor Drive');
    expect(screen.queryByRole('button', { name: 'Register for Camp' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /log in to register/i }).length).toBe(3);
  });

  test('registration form validates, then registers and shows it under "My registrations"', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/camps');
    const card = (await screen.findByText('Corporate Donor Drive')).closest('article');
    await user.click(within(card).getByRole('button', { name: 'Register for Camp' }));

    const dialog = await screen.findByRole('dialog', { name: /register for corporate donor drive/i });
    expect(within(dialog).getByLabelText('Full name')).toHaveValue('Demo Donor'); // prefilled from the account
    await user.click(within(dialog).getByRole('button', { name: /confirm registration/i }));
    expect(await within(dialog).findByText('This field is required.')).toBeInTheDocument(); // phone
    expect(within(dialog).getByText(/please confirm you have read/i)).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Phone number'), '9876543210');
    await user.click(within(dialog).getByLabelText(/i have read the general eligibility/i));
    await user.click(within(dialog).getByRole('button', { name: /confirm registration/i }));

    // switches to the second tab automatically
    expect(await screen.findByRole('tab', { name: /my registrations/i, selected: true })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Corporate Donor Drive')).toBeInTheDocument();
    expect(within(table).getByText('Registered', { selector: '.badge' })).toBeInTheDocument();
    expect((await campsApi.get('camp_1')).registered).toBe(42);
  });

  test('status update: cancelling frees the seat', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    await registrationsApi.create({ campId: 'camp_2', campTitle: 'University Blood Camp', name: 'Demo Donor', phone: '9876543210', email: 'demo@sanguine.app', bloodGroup: 'O+', slot: 'Morning (9 AM – 12 PM)', status: 'Registered' });
    await campsApi.patch('camp_2', { registered: 89 });

    renderApp('/camps');
    await user.click(await screen.findByRole('tab', { name: /my registrations/i }));
    await user.click(await screen.findByRole('button', { name: /update status/i }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Cancelled' }));
    await waitFor(() => expect(screen.getByText('Cancelled', { selector: '.badge' })).toBeInTheDocument());
    expect((await campsApi.get('camp_2')).registered).toBe(88);
  });

  test('delete a registration with confirmation', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    await registrationsApi.create({ campId: 'camp_3', campTitle: 'Community Health Drive', name: 'Demo Donor', phone: '9876543210', email: 'demo@sanguine.app', bloodGroup: 'O+', slot: 'Evening (3 – 5 PM)', status: 'Confirmed' });
    renderApp('/camps');
    await user.click(await screen.findByRole('tab', { name: /my registrations/i }));
    await user.click(await screen.findByRole('button', { name: /delete registration for community health drive/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No registrations yet')).toBeInTheDocument();
  });

  test('"My registrations" asks signed-out users to log in', async () => {
    const user = userEvent.setup();
    renderApp('/camps');
    await user.click(await screen.findByRole('tab', { name: /my registrations/i }));
    expect(await screen.findByText('Log in to see your registrations')).toBeInTheDocument();
  });
});
