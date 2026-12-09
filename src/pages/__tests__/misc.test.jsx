import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, loginAsDemo } from '../../test/testUtils';
import { messagesApi, donorsApi } from '../../services/api';
import { computeStats } from '../../features/dashboard/statsService';
import { createSeed } from '../../data/seed';
import { local, KEYS } from '../../services/storage';

describe('auth forms', () => {
  test('login: wrong credentials show an error, nothing is stored', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.type(await screen.findByLabelText('Email'), 'demo@sanguine.app');
    await user.type(screen.getByLabelText('Password'), 'wrongpass1');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/no account matches/i);
    expect(local.read(KEYS.currentUser)).toBeNull();
  });

  test('login: empty form shows required errors', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('button', { name: 'Log In' }));
    expect(await screen.findAllByText('This field is required.')).toHaveLength(2);
  });

  test('"keep me signed in" unchecked -> session lives in sessionStorage only', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('button', { name: /fill in for me/i }));
    await user.click(screen.getByLabelText('Keep me signed in'));
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    await screen.findByRole('heading', { name: /hi, demo/i });
    expect(window.sessionStorage.getItem(KEYS.currentUser)).toBeTruthy();
    expect(window.localStorage.getItem(KEYS.currentUser)).toBeNull();
  });

  test('signup validates password rules and confirmation', async () => {
    const user = userEvent.setup();
    renderApp('/signup');
    await user.type(await screen.findByLabelText('Full name'), 'Nina Paul');
    await user.type(screen.getByLabelText('Email'), 'nina@example.com');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.type(screen.getByLabelText('Confirm password'), 'different1');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText(/at least 8 characters, including a letter and a number/i)).toBeInTheDocument();
    expect(screen.getByText('The passwords must match.')).toBeInTheDocument();
    expect(local.read(KEYS.users)).toBeNull(); // nothing created
  });

  test('signup creates an account, signs in, and continues to donor registration', async () => {
    const user = userEvent.setup();
    renderApp('/signup');
    await user.type(await screen.findByLabelText('Full name'), 'Nina Paul');
    await user.type(screen.getByLabelText('Email'), 'nina@example.com');
    await user.type(screen.getByLabelText('Password'), 'goodpass1');
    await user.type(screen.getByLabelText('Confirm password'), 'goodpass1');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByRole('heading', { name: /register as a blood donor/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toHaveValue('Nina Paul'); // prefilled from the account
    expect(local.read(KEYS.users)).toHaveLength(2);
  });

  test('signup rejects an email that already exists', async () => {
    const user = userEvent.setup();
    renderApp('/signup');
    await user.type(await screen.findByLabelText('Full name'), 'Someone Else');
    await user.type(screen.getByLabelText('Email'), 'demo@sanguine.app');
    await user.type(screen.getByLabelText('Password'), 'goodpass1');
    await user.type(screen.getByLabelText('Confirm password'), 'goodpass1');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already exists/i);
  });

  test('register donor while signed in links the profile to the account and opens the dashboard profile', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/register-donor');
    await user.type(await screen.findByLabelText('Age'), '31');
    await user.type(screen.getByLabelText('Weight (kg)'), '70');
    await user.type(screen.getByLabelText('Phone number'), '9876543210');
    await user.type(screen.getByLabelText('Address'), '5 Park Road');
    await user.type(screen.getByLabelText('City'), 'Mohali');
    await user.click(screen.getByLabelText(/i confirm the information/i));
    await user.click(screen.getByRole('button', { name: /complete registration/i }));
    expect(await screen.findByRole('heading', { name: 'Demo Donor' })).toBeInTheDocument();
    expect(await screen.findByText('Available to donate')).toBeInTheDocument();
    expect(local.read(KEYS.currentUser).donorId).toBeTruthy();
  });
});

describe('dashboard', () => {
  test('computeStats derives metrics from the data (pure function)', () => {
    const seed = createSeed();
    const s = computeStats(seed);
    expect(s).toMatchObject({ totalDonors: 12, availableDonors: 9, totalRequests: 3, openRequests: 2, criticalOpen: 1, fulfilledRequests: 1, totalBanks: 4, upcomingCamps: 4 });
    expect(s.groupCounts.reduce((n, g) => n + g.count, 0)).toBe(12);
    expect(s.activity.length).toBeLessThanOrEqual(8);
  });

  test('overview renders metrics and recent activity from stored data', async () => {
    loginAsDemo();
    renderApp('/dashboard');
    expect(await screen.findByText('Total donors')).toBeInTheDocument();
    const totalCard = screen.getByText('Total donors').closest('.stat-card');
    await waitFor(() => expect(within(totalCard).getByText('12')).toBeInTheDocument());
    expect(screen.getByRole('img', { name: /donors by blood group/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1 of 3 requests fulfilled' })).toBeInTheDocument();
    expect(screen.getByText('Recent activity')).toBeInTheDocument();
  });

  test('profile: toggle availability (PATCH) and delete the profile (DELETE)', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    const donor = await donorsApi.create({ name: 'Demo Donor', age: 30, gender: 'Male', bloodGroup: 'O+', weight: 70, phone: '9876543210', email: 'demo@sanguine.app', city: 'Mohali', available: true, donationsCount: 2, ownerEmail: 'demo@sanguine.app' });
    local.write(KEYS.currentUser, { ...local.read(KEYS.currentUser), donorId: donor.id });

    renderApp('/dashboard/profile');
    await user.click(await screen.findByRole('button', { name: /mark unavailable/i }));
    expect(await screen.findByText('Currently unavailable')).toBeInTheDocument();
    expect((await donorsApi.get(donor.id)).available).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Quick actions')).toBeInTheDocument(); // back on overview
    await expect(donorsApi.get(donor.id)).rejects.toMatchObject({ status: 404 });
  });

  test('"Reset demo data" clears stored data after confirmation', async () => {
    const user = userEvent.setup();
    const assign = jest.fn();
    delete window.location;
    window.location = { assign };
    loginAsDemo();
    renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: /reset demo data/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset' }));
    expect(local.read(KEYS.donors)).toBeNull();
    expect(assign).toHaveBeenCalledWith('/login');
  });
});

describe('content pages', () => {
  test('contact form validates, then POSTs the message', async () => {
    const user = userEvent.setup();
    renderApp('/contact');
    await user.click(await screen.findByRole('button', { name: 'Send Message' }));
    expect(await screen.findAllByText('This field is required.')).toHaveLength(3);
    await user.type(screen.getByLabelText('Name'), 'Kiran');
    await user.type(screen.getByLabelText('Email'), 'kiran@example.com');
    await user.type(screen.getByLabelText('Message'), 'Short');
    await user.tab();
    expect(screen.getByText('Must be at least 10 characters.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Message'), ' but now long enough');
    await user.click(screen.getByRole('button', { name: 'Send Message' }));
    expect(await screen.findByText(/message saved/i)).toBeInTheDocument();
    const { items } = await messagesApi.list();
    expect(items[0]).toMatchObject({ name: 'Kiran', email: 'kiran@example.com' });
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  test('compatibility: selecting a group highlights its matches', async () => {
    const user = userEvent.setup();
    renderApp('/compatibility');
    await user.click(await screen.findByRole('button', { name: 'O-' }));
    expect(screen.getByRole('button', { name: 'O-' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'O- can donate to' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'O- can receive from' }).parentElement.querySelectorAll('.badge')).toHaveLength(1);
  });

  test('eligibility self-check responds to inputs (conditional rendering)', async () => {
    const user = userEvent.setup();
    renderApp('/eligibility');
    await user.type(await screen.findByLabelText('Age'), '17');
    await user.type(screen.getByLabelText('Weight (kg)'), '40');
    expect(screen.getByText(/aged 18–65/)).toBeInTheDocument();
    expect(screen.getByText(/at least about 45 kg/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Age'));
    await user.type(screen.getByLabelText('Age'), '30');
    await user.clear(screen.getByLabelText('Weight (kg)'));
    await user.type(screen.getByLabelText('Weight (kg)'), '60');
    expect(screen.getByText(/you may be eligible/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/days since last donation/i), '10');
    expect(screen.getByText(/56 days between donations/i)).toBeInTheDocument();
  });

  test('FAQ search filters the questions', async () => {
    const user = userEvent.setup();
    renderApp('/faq');
    await screen.findByRole('heading', { name: /frequently asked/i });
    expect(document.querySelectorAll('.acc-trigger')).toHaveLength(6);
    await user.type(screen.getByLabelText('Search questions'), 'interval');
    await waitFor(() => expect(document.querySelectorAll('.acc-trigger')).toHaveLength(1));
    await user.clear(screen.getByLabelText('Search questions'));
    await user.type(screen.getByLabelText('Search questions'), 'zzzz');
    expect(await screen.findByText('No matching questions')).toBeInTheDocument();
  });

  test('gallery tabs filter tiles by category', async () => {
    const user = userEvent.setup();
    renderApp('/gallery');
    await screen.findByRole('tablist');
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    await user.click(screen.getByRole('tab', { name: 'Hospital' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  test('blood banks: filters narrow the directory in memory', async () => {
    const user = userEvent.setup();
    renderApp('/blood-banks');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(4));
    expect(screen.getByText(/made-up sample listings/i)).toBeInTheDocument();
    await user.click(screen.getByLabelText('24/7 only'));
    expect(screen.getAllByRole('article')).toHaveLength(2);
    await user.selectOptions(screen.getByLabelText('Group listed'), 'AB-');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.selectOptions(screen.getByLabelText('Group listed'), 'B-');
    expect(await screen.findByText('No blood banks match')).toBeInTheDocument();
  });
});

describe('theme (Context API)', () => {
  test('dark mode toggle updates the page and is remembered', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/about');
    const toggle = await screen.findByRole('button', { name: /toggle dark mode/i });
    expect(document.body).not.toHaveClass('dark');
    await user.click(toggle);
    expect(document.body).toHaveClass('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(local.read(KEYS.prefs).dark).toBe(true);
    unmount();
    document.body.className = '';
    renderApp('/about'); // a fresh visit reads the saved preference
    await screen.findByRole('button', { name: /toggle dark mode/i });
    expect(document.body).toHaveClass('dark');
  });
});
