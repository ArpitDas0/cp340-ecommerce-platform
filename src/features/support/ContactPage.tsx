import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import './contact.css';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSubmitted(true);
  }

  return (
    <>
      <PageHeader
        eyebrow="CONTACT / COURSE DEMO"
        title={
          <>
            Contact <em>Moss &amp; Mind.</em>
          </>
        }
        description="Use fictional details to see an instant demo reply. Your submission stays on this page."
      />
      <div className="container contact-content">
        <form
          className="contact-form"
          aria-label="Demo contact form"
          onSubmit={submitDemo}
          onInput={() => setSubmitted(false)}
        >
          <label>
            Name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              maxLength={254}
            />
          </label>
          <label>
            Message
            <textarea name="message" required rows={5} maxLength={1000} />
          </label>
          <button type="submit" className="button">
            Send demo message
          </button>
          <p className="contact-confirmation" role="status">
            {submitted &&
              'Thanks for trying the Moss & Mind contact form! This is your simulated reply.'}
          </p>
        </form>
      </div>
    </>
  );
}
