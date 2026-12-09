import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, loginAsDemo } from '../../test/testUtils';

describe('routing', () => {
  test('home page renders with live stats from the data layer', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: /connecting every drop/i })).toBeInTheDocument();
    expect(await screen.findByText('Open blood requests')).toBeInTheDocument();
    // seed data has 2 open requests, 1 of them critical -> banner appears
    expect(await screen.findByText(/1 critical request/i)).toBeInTheDocument();
  });

  test('nav links navigate without a page reload and mark the current page', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { level: 1 });
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    await user.click(within(nav).getByRole('link', { name: 'Compatibility' }));
    expect(await screen.findByRole('heading', { name: /who can donate to whom/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Compatibility' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  test('unknown URLs show the 404 page', async () => {
    renderApp('/definitely/not/here');
    expect(await screen.findByRole('heading', { name: /couldn’t find that page/i })).toBeInTheDocument();
  });

  test('dashboard is protected: signed-out visitors are sent to /login', async () => {
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: /log in to sanguine/i })).toBeInTheDocument();
    expect(screen.getByText(/please log in to open that page/i)).toBeInTheDocument();
  });

  test('after login the user lands back on the page they wanted', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard/profile');
    await screen.findByRole('heading', { name: /log in to sanguine/i });
    await user.click(screen.getByRole('button', { name: /fill in for me/i }));
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByRole('heading', { name: /hi, demo/i })).toBeInTheDocument();
    expect(await screen.findByText(/no donor profile yet/i)).toBeInTheDocument(); // nested route rendered
  });

  test('dynamic route: /donors/:id shows that donor; unknown id shows a friendly message', async () => {
    const { unmount } = renderApp('/donors/seed_donor_1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Isha Verma' })).toBeInTheDocument();
    unmount();
    renderApp('/donors/does-not-exist');
    expect(await screen.findByText(/does not exist/i)).toBeInTheDocument();
  });

  test('edit route is protected; logged-in users can open it', async () => {
    const { unmount } = renderApp('/donors/seed_donor_1/edit');
    expect(await screen.findByRole('heading', { name: /log in to sanguine/i })).toBeInTheDocument();
    unmount();
    loginAsDemo();
    renderApp('/donors/seed_donor_1/edit');
    expect(await screen.findByRole('heading', { name: /update isha verma/i })).toBeInTheDocument();
  });

  test('header shows the user menu when signed in and logging out returns to the public header', async () => {
    const user = userEvent.setup();
    loginAsDemo();
    renderApp('/about');
    await user.click(await screen.findByRole('button', { name: /hi, demo/i }));
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));
    expect((await screen.findAllByRole('link', { name: /log in/i })).length).toBeGreaterThan(0);
  });

  test('mobile menu button toggles aria-expanded', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const toggle = await screen.findByRole('button', { name: /open navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: /close navigation menu/i })).toHaveAttribute('aria-expanded', 'true');
  });
});
