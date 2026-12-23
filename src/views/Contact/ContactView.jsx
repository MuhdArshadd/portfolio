import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Icons } from '../../components/icons/Icons';
import './ContactView.css';

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mpqobeon";

export const ContactView = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    subject: '', 
    message: '' 
  });
  const [modalType, setModalType] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [errors, setErrors] = useState({});
  const dialogRef = useRef(null);
  const sendRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  useLayoutEffect(() => {
    if (modalType && !dialogRef.current.open) dialogRef.current.showModal();
  }, [modalType]);

  function closeResult() {
    setModalType(null);
    const submit = sendRef.current;
    if (submit?.disabled) {
      document.getElementById('contact-name')?.focus();
    } else {
      submit?.focus();
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
  }

  function fieldFeedback(name) {
    return {
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? 'contact-' + name + '-error' : undefined,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (requestRef.current) return;

    const form = event.currentTarget;
    const payload = Object.fromEntries(Object.entries(formData).map(([field, value]) => [field, value.trim()]));
    const errors = {};
    if (!payload.name) errors.name = 'Enter your name.';
    if (!payload.email || !form.elements.email.validity.valid) errors.email = 'Enter a valid email address.';
    if (!payload.message) errors.message = 'Enter a message.';
    setErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }

    const request = new AbortController();
    requestRef.current = request;
    setIsSending(true);
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      request.abort();
    }, 15000);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: request.signal,
      });
      if (!response.ok) throw new Error('Contact submission failed');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setModalType('success');
    } catch {
      if (timedOut || !request.signal.aborted) setModalType('error');
    } finally {
      clearTimeout(timeout);
      requestRef.current = null;
      if (timedOut || !request.signal.aborted) setIsSending(false);
    }
  }

  return (
    <div className="contact-container animate-view">
      
      <div className="contact-header">
        <div className="comment-text green">// contact.css — let&apos;s build and test reliable software</div>
        <h1 className="contact-title">Contact</h1>
        <div className="comment-text gray">// open to quality engineering, test automation, backend, mobile and junior software engineering opportunities</div>
      </div>

      <div className="contact-layout">
        
        <div className="contact-socials">
          <h2 className="section-title">FIND ME ON</h2>
          
          <a href="mailto:arshadmuhd50@gmail.com" className="social-card">
            <div className="social-icon-wrapper green-border">
              <Icons.Mail />
            </div>
            <div className="social-details">
              <div className="social-name green-text">EMAIL</div>
              <div className="social-link">arshadmuhd50@gmail.com</div>
            </div>
          </a>

          <a href="https://www.linkedin.com/in/muhdarshad50/" target="_blank" rel="noreferrer" className="social-card">
            <div className="social-icon-wrapper blue-border">
              <Icons.LinkedIn />
            </div>
            <div className="social-details">
              <div className="social-name blue-text">LINKEDIN</div>
              <div className="social-link">linkedin.com/in/muhdarshad50</div>
            </div>
          </a>

          <a href="https://github.com/MuhdArshadd" target="_blank" rel="noreferrer" className="social-card">
            <div className="social-icon-wrapper gray-border">
              <Icons.GitHub />
            </div>
            <div className="social-details">
              <div className="social-name gray-text">GITHUB</div>
              <div className="social-link">github.com/MuhdArshadd</div>
            </div>
          </a>
        </div>

        <div className="contact-form-section">
          <h2 className="section-title">START A CONVERSATION</h2>
          
          <form onSubmit={handleSubmit} className="code-form" noValidate>
            <div className="form-group">
              <label htmlFor="contact-name" className="comment-text">
                YOUR_NAME <span className="required">*</span>
              </label>
              <input id="contact-name" name="name" autoComplete="name" readOnly={isSending}
                type="text" 
                placeholder="name" 
                required 
                value={formData.name}
                onChange={updateField}
                {...fieldFeedback('name')}
              />
              {errors.name && <p id="contact-name-error" className="contact-field-error" role="alert">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="contact-email" className="comment-text">
                YOUR_EMAIL <span className="required">*</span>
              </label>
              <input id="contact-email" name="email" autoComplete="email" readOnly={isSending}
                type="email" 
                placeholder="email" 
                required 
                value={formData.email}
                onChange={updateField}
                {...fieldFeedback('email')}
              />
              {errors.email && <p id="contact-email-error" className="contact-field-error" role="alert">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject" className="comment-text">SUBJECT</label>
              <input id="contact-subject" name="subject" readOnly={isSending}
                type="text" 
                placeholder="subject" 
                value={formData.subject}
                onChange={updateField}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message" className="comment-text">
                MESSAGE <span className="required">*</span>
              </label>
              <textarea id="contact-message" name="message" readOnly={isSending}
                placeholder="'your message'" 
                rows="5" 
                required 
                value={formData.message}
                onChange={updateField}
                {...fieldFeedback('message')}
              ></textarea>
              {errors.message && <p id="contact-message-error" className="contact-field-error" role="alert">{errors.message}</p>}
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              ref={sendRef}
              aria-disabled={isSending || undefined}
              disabled={!formData.name || !formData.email || !formData.message}
            >
              {isSending ? 'Sending…' : 'Send Message'}
            </button>
            
            <div className="comment-text footer">// Powered by Formspree</div>
          </form>
        </div>
      </div>

      {modalType && (
        <dialog
          ref={dialogRef}
          className={`contact-modal-box ${modalType}`}
          aria-labelledby="contact-result-title"
          aria-describedby="contact-result-description"
          onClose={closeResult}
          onKeyDown={event => event.stopPropagation()}
        >
          <div className="modal-header">
            <div className="modal-category">
              {modalType === 'success' ? 'TRANSMISSION SUCCESS' : 'TRANSMISSION FAILED'}
            </div>
            <button type="button" className="modal-close" aria-label="Close result"
              onClick={() => dialogRef.current.close()}>×</button>
          </div>

          <div className="modal-icon" aria-hidden="true">{modalType === 'success' ? '✓' : '✕'}</div>
          <h2 className="modal-title" id="contact-result-title">{modalType === 'success' ? 'SENT SUCCESSFULLY' : 'ERROR'}</h2>
          <p className="modal-message" id="contact-result-description">
            {modalType === 'success'
              ? "Thanks for reaching out. I'll get back to you shortly."
              : 'Your message is still here. Try again or reach out by email.'}
          </p>
          <button type="button" className="modal-btn" onClick={() => dialogRef.current.close()}>Return to editor</button>
        </dialog>
      )}
    </div>
  );
};

export default ContactView;
