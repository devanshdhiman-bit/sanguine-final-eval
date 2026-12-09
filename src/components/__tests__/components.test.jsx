import { useState } from 'react';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../Modal';
import Tabs from '../Tabs';
import Dropdown from '../Dropdown';
import FormField from '../FormField';
import ConfirmDialog from '../ConfirmDialog';
import Accordion from '../Accordion';
import SearchBar from '../SearchBar';
import RadioPills from '../RadioPills';
import EmptyState from '../EmptyState';
import ErrorState from '../ErrorState';

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open it</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Demo modal"><input aria-label="inside" /><button>Inner button</button></Modal>
    </>
  );
}

describe('Modal', () => {
  test('opens as a labelled dialog, focuses the first field, closes on Escape and restores focus', async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const opener = screen.getByRole('button', { name: 'Open it' });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Demo modal' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText('inside')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  test('keeps Tab focus inside the dialog (focus trap)', async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    await user.click(screen.getByRole('button', { name: 'Open it' }));
    const dialog = screen.getByRole('dialog');
    for (let i = 0; i < 6; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement);
    }
  });

  test('closes when the close button is clicked', async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);
    await user.click(screen.getByRole('button', { name: 'Open it' }));
    await user.click(screen.getByRole('button', { name: /close dialog/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('ConfirmDialog', () => {
  test('confirm and cancel call the right handlers', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(<ConfirmDialog open title="Delete?" message="Sure?" onConfirm={onConfirm} onCancel={onCancel} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('Tabs', () => {
  const tabs = [
    { id: 'a', label: 'Alpha', content: <p>Alpha content</p> },
    { id: 'b', label: 'Beta', badge: 3, content: <p>Beta content</p> },
    { id: 'c', label: 'Gamma', content: <p>Gamma content</p> },
  ];
  test('shows one panel at a time and switches on click', async () => {
    const user = userEvent.setup();
    render(<Tabs tabs={tabs} />);
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Alpha content')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: /Beta/ }));
    expect(screen.getByText('Beta content')).toBeVisible();
    expect(screen.queryByText('Alpha content')).not.toBeInTheDocument();
  });
  test('arrow keys move between tabs (roving tabindex)', async () => {
    const user = userEvent.setup();
    render(<Tabs tabs={tabs} />);
    screen.getByRole('tab', { name: 'Alpha' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Beta/ })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus(); // wraps around
  });
});

describe('Dropdown', () => {
  test('opens, selects an item, closes', async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    render(<Dropdown label="Sort" items={[{ key: '1', label: 'One', onSelect }, { key: '2', label: 'Two', onSelect: jest.fn() }]} />);
    const button = screen.getByRole('button', { name: /Sort/ });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'One' }));
    expect(onSelect).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
  test('Escape closes; clicking outside closes', async () => {
    const user = userEvent.setup();
    render(<div><p>outside</p><Dropdown label="Menu" items={[{ key: '1', label: 'One', onSelect: jest.fn() }]} /></div>);
    await user.click(screen.getByRole('button', { name: /Menu/ }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Menu/ }));
    await user.click(screen.getByText('outside'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
  test('marks the active option with menuitemradio + aria-checked', async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Sort" items={[{ key: '1', label: 'One', active: true, onSelect: jest.fn() }, { key: '2', label: 'Two', active: false, onSelect: jest.fn() }]} />);
    await user.click(screen.getByRole('button', { name: /Sort/ }));
    expect(screen.getByRole('menuitemradio', { name: 'One' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('FormField', () => {
  test('connects label, input and error message accessibly', () => {
    render(<FormField label="Email" name="email" error="Enter a valid email address." />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email address.');
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/);
  });
  test('no error -> not marked invalid', () => {
    render(<FormField label="Name" name="name" />);
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid');
  });
  test('renders select options via children', () => {
    render(<FormField label="Gender" name="g" as="select"><option>Female</option><option>Male</option></FormField>);
    expect(screen.getByRole('combobox', { name: 'Gender' })).toBeInTheDocument();
  });
});

describe('Accordion', () => {
  test('expands one item at a time', async () => {
    const user = userEvent.setup();
    render(<Accordion items={[{ q: 'Q1', a: 'Answer one' }, { q: 'Q2', a: 'Answer two' }]} />);
    const q1 = screen.getByRole('button', { name: /Q1/ });
    expect(q1).toHaveAttribute('aria-expanded', 'false');
    await user.click(q1);
    expect(q1).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Answer one')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Q2/ }));
    expect(q1).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('SearchBar', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  test('debounces: reports the text once, after the user pauses', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onSearch = jest.fn();
    render(<SearchBar label="City" onSearch={onSearch} delay={300} />);
    onSearch.mockClear(); // ignore the initial '' report
    await user.type(screen.getByLabelText('City'), 'moh');
    expect(onSearch).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(300); });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('moh');
  });
});

describe('RadioPills', () => {
  test('is a labelled radio group and reports changes', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<RadioPills legend="Blood group" name="bg" options={['O+', 'A+']} value="O+" onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Blood group' });
    expect(within(group).getByRole('radio', { name: 'O+' })).toBeChecked();
    await user.click(within(group).getByRole('radio', { name: 'A+' }));
    expect(onChange).toHaveBeenCalled();
  });
});

describe('state components', () => {
  test('EmptyState and ErrorState (with retry)', async () => {
    const user = userEvent.setup();
    const retry = jest.fn();
    render(<><EmptyState title="Nothing here">Add something</EmptyState><ErrorState message="Boom" onRetry={retry} /></>);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalled();
  });
});
