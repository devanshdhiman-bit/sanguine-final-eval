import { useState } from 'react';
import PageHero from '../components/PageHero';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { messagesApi } from '../services/api';
import { required, email, minLen } from '../utils/validation';
import { firstName } from '../utils/formatters';

const rules = { name: [required(), minLen(2)], email: [required(), email], message: [required(), minLen(10)] };
const initialValues = { name: '', email: '', message: '' };

export default function ContactPage() {
  useDocumentTitle('Contact');
  const { showToast } = useToast();
  const [sent, setSent] = useState(false);

  const form = useForm({
    initialValues,
    rules,
    onSubmit: async (values) => {
      await messagesApi.create({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() }); // POST
      showToast(`Thanks ${firstName(values.name)}! Your message was saved in this demo.`, 'success');
      setSent(true);
      form.reset(initialValues);
    },
  });
  const bind = (name) => ({ name, value: form.values[name], onChange: form.handleChange, onBlur: form.handleBlur, error: form.errors[name] });

  return (
    <>
      <PageHero eyebrow="Contact" title="We're here to help" lead="Questions, partnership ideas or feedback on the project? Send a message." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container grid grid-2">
          <form className="form-card" onSubmit={form.handleSubmit} noValidate>
            <FormField label="Name" placeholder="Your name" autoComplete="name" {...bind('name')} />
            <FormField label="Email" type="email" placeholder="you@example.com" autoComplete="email" {...bind('email')} />
            <FormField label="Message" as="textarea" rows={5} placeholder="How can we help?" {...bind('message')} />
            {form.submitError && <p className="form-error" role="alert">{form.submitError}</p>}
            {sent && <p className="form-success" role="status">Message saved. This is a demo, so nobody will read it.</p>}
            <Button type="submit" block loading={form.submitting}>Send Message</Button>
          </form>

          <div>
            <div className="card" style={{ marginBottom: '1.2rem' }}>
              <h3>Emergency numbers (India)</h3>
              <p className="mb-0">National emergency number: <strong>112</strong></p>
              <p className="mb-0">Ambulance: <strong>108</strong></p>
              <p className="muted" style={{ marginTop: '0.6rem' }}>For real blood availability, use <a href="https://www.eraktkosh.in" target="_blank" rel="noopener noreferrer">e-RaktKosh</a> or contact the hospital’s blood bank.</p>
            </div>
            <div className="card">
              <h3>About this project</h3>
              <p className="mb-0">Sanguine is a student project. There is no real office or support team behind this form.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
