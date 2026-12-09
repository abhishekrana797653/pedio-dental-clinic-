import { isValidEmail, isValidPhone, qs, qsa, showToast } from './utils.js';

function setFieldError(input                    , errorEl                    , message        )       {
  if (!input || !errorEl) return;
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }
}

function attachLiveClearing(form                 )       {
  qsa                                                            ('input, select, textarea', form).forEach(
    (field) => {
      field.addEventListener('input', () => {
        field.removeAttribute('aria-invalid');
        const err = qs             (`#${field.id}-error`, form);
        if (err) err.textContent = '';
      });
    }
  );
}

function initNewsletterForms()       {
  const forms = qsa                 ('.js-newsletter-form');
  forms.forEach((form) => {
    form.addEventListener('submit', (e             ) => {
      e.preventDefault();
      const input = qs                  ('input[type="email"]', form);
      const status = qs             ('.newsletter-status', form.parentElement ?? form);
      const submitBtn = qs                   ('button[type="submit"]', form);
      if (!input || !status) return;

      const email = input.value.trim();
      if (!isValidEmail(email)) {
        status.textContent = 'Please enter a valid email address.';
        status.style.color = '#FF8A8A';
        input.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Joining...';
      }

      window.setTimeout(() => {
        try {
          const existing = JSON.parse(localStorage.getItem('pediodent_newsletter_emails') ?? '[]')            ;
          if (!existing.includes(email)) {
            existing.push(email);
            localStorage.setItem('pediodent_newsletter_emails', JSON.stringify(existing));
          }
        } catch {
          // Ignore storage error
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Subscribe';
        }
        input.value = '';
        status.textContent = 'Subscribed! Checkup reminders & dental care guides enabled.';
        status.style.color = '#7CE8AE';
        showToast('Subscribed to PedioDent Dental Care updates');
      }, 450);
    });
  });
}

function initContactTabs()       {
  const tabBtns = qsa                   ('.js-contact-tab');
  const panels = qsa             ('.js-contact-panel');
  if (tabBtns.length === 0 || panels.length === 0) return;

  const activateTab = (tabName        )       => {
    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    panels.forEach((panel) => {
      const match = panel.id === `panel-${tabName}`;
      panel.hidden = !match;
    });
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab) activateTab(btn.dataset.tab);
    });
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'inquiry') {
    activateTab('inquiry');
  } else if (params.get('mode') === 'booking') {
    activateTab('booking');
  }
}

function createIcsDownload(
  patientName        ,
  treatment        ,
  doctor        ,
  dateStr        ,
  slot        
)         {
  const [hourStr, minStr] = slot.split(':');
  const cleanDate = dateStr.replace(/-/g, '');
  const start = `${cleanDate}T${hourStr}${minStr}00`;
  const endHourNum = (Number(hourStr) + (Number(minStr) + 30 >= 60 ? 1 : 0)) % 24;
  const endMinNum = (Number(minStr) + 30) % 60;
  const end = `${cleanDate}T${String(endHourNum).padStart(2, '0')}${String(endMinNum).padStart(2, '0')}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PedioDent Dental Clinic//Appointment//EN',
    'BEGIN:VEVENT',
    `UID:visit-${Date.now()}@pediodent.in`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:PedioDent Dental Visit — ${treatment} (${doctor})`,
    `DESCRIPTION:Patient: ${patientName} | Treatment: ${treatment} | Specialist: ${doctor} | Phone: +91 7815004848`,
    'LOCATION:PedioDent Dental Clinic, 100 Feet Road, Indiranagar, Bengaluru 560038',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  return URL.createObjectURL(blob);
}

function initBookingForm()       {
  const form = qs                 ('#booking-form');
  if (!form) return;

  attachLiveClearing(form);

  const params = new URLSearchParams(window.location.search);
  const treatmentParam = params.get('treatment') ?? params.get('service');
  const packageParam = params.get('package');

  const treatmentSelect = qs                   ('#booking-treatment', form);
  if (treatmentSelect && (treatmentParam || packageParam)) {
    const candidate = treatmentParam ?? packageParam ?? '';
    const opt = Array.from(treatmentSelect.options).find((o) => o.value === candidate);
    if (opt) treatmentSelect.value = candidate;
  }

  const dateInput = qs                  ('#booking-date', form);
  const slotInput = qs                  ('#booking-slot', form);
  const slotBtns = qsa                   ('.slot-btn', form);
  const alertBox = qs             ('#booking-alert', form);
  const submitBtn = qs                   ('#booking-submit', form);

  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minStr = tomorrow.toISOString().split('T')[0];
    dateInput.min = minStr;
    if (!dateInput.value) {
      dateInput.value = minStr;
    }
  }

  slotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      slotBtns.forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', 'true');
      if (slotInput) slotInput.value = btn.dataset.slot ?? '';
      const slotErr = qs             ('#booking-slot-error', form);
      if (slotErr) slotErr.textContent = '';
    });
  });

  form.addEventListener('submit', (e             ) => {
    e.preventDefault();

    const nameEl = qs                  ('#booking-name', form);
    const phoneEl = qs                  ('#booking-phone', form);
    const emailEl = qs                  ('#booking-email', form);
    const doctorEl = qs                   ('#booking-doctor', form);
    if (!nameEl || !phoneEl || !emailEl || !dateInput || !slotInput || !alertBox || !submitBtn) return;

    let valid = true;

    if (nameEl.value.trim().length < 2) {
      setFieldError(nameEl, qs('#booking-name-error', form), 'Please enter patient full name.');
      valid = false;
    } else {
      setFieldError(nameEl, qs('#booking-name-error', form), '');
    }

    if (!isValidPhone(phoneEl.value)) {
      setFieldError(phoneEl, qs('#booking-phone-error', form), 'Please enter a valid 10-digit mobile number.');
      valid = false;
    } else {
      setFieldError(phoneEl, qs('#booking-phone-error', form), '');
    }

    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, qs('#booking-email-error', form), 'Enter a valid email for your visit confirmation.');
      valid = false;
    } else {
      setFieldError(emailEl, qs('#booking-email-error', form), '');
    }

    if (!dateInput.value) {
      setFieldError(dateInput, qs('#booking-date-error', form), 'Choose a preferred appointment date.');
      valid = false;
    } else {
      setFieldError(dateInput, qs('#booking-date-error', form), '');
    }

    if (!slotInput.value) {
      const slotErr = qs             ('#booking-slot-error', form);
      if (slotErr) slotErr.textContent = 'Please choose an available clinic time slot.';
      valid = false;
    }

    if (!valid) {
      alertBox.className = 'form-alert form-alert--error is-visible';
      alertBox.textContent = 'Please complete all highlighted patient & slot fields before confirming.';
      return;
    }

    const originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Booking Appointment...';

    const patientName = nameEl.value.trim();
    const chosenDate = dateInput.value;
    const chosenSlot = slotInput.value;
    const chosenTreatment =
      treatmentSelect?.options[treatmentSelect.selectedIndex]?.text ?? 'General Consultation';
    const chosenDoctor = doctorEl?.options[doctorEl.selectedIndex]?.text ?? 'Dr. Aditya Rana';
    const bookingRef = `PD-${Date.now().toString().slice(-6)}`;

    window.setTimeout(() => {
      try {
        const log = JSON.parse(localStorage.getItem('pediodent_bookings') ?? '[]')                            ;
        log.push({
          bookingRef,
          patientName,
          phone: phoneEl.value.trim(),
          email: emailEl.value.trim(),
          treatment: chosenTreatment,
          doctor: chosenDoctor,
          date: chosenDate,
          slot: chosenSlot,
        });
        localStorage.setItem('pediodent_bookings', JSON.stringify(log));
      } catch {
        // Ignore storage error
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;

      const icsUrl = createIcsDownload(patientName, chosenTreatment, chosenDoctor, chosenDate, chosenSlot);
      const waText = encodeURIComponent(
        `Hi PedioDent, I booked appointment ${bookingRef} for ${chosenTreatment} with ${chosenDoctor} on ${chosenDate} at ${chosenSlot} IST.`
      );

      alertBox.className = 'form-alert form-alert--success is-visible';
      alertBox.innerHTML = `
        <strong>Appointment Confirmed (${bookingRef})</strong><br>
        ${patientName}, your <strong>${chosenTreatment}</strong> visit with <strong>${chosenDoctor}</strong> is scheduled for <strong>${chosenDate} at ${chosenSlot} IST</strong>.<br>
        <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;">
          <a href="${icsUrl}" download="pediodent-appointment.ics" style="text-decoration:underline;font-weight:600;">Download Calendar Invite (.ics) ↓</a>
          <a href="https://wa.me/917815004848?text=${waText}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;">Confirm via WhatsApp →</a>
        </div>
      `;

      showToast(`Appointment ${bookingRef} confirmed for ${chosenDate} at ${chosenSlot}`);
    }, 550);
  });
}

function initInquiryForm()       {
  const form = qs                 ('#inquiry-form');
  if (!form) return;

  attachLiveClearing(form);

  form.addEventListener('submit', (e             ) => {
    e.preventDefault();

    const nameEl = qs                  ('#inquiry-name', form);
    const emailEl = qs                  ('#inquiry-email', form);
    const phoneEl = qs                  ('#inquiry-phone', form);
    const serviceEl = qs                   ('#inquiry-service', form);
    const messageEl = qs                     ('#inquiry-message', form);
    const alertBox = qs             ('#inquiry-alert', form);
    const submitBtn = qs                   ('#inquiry-submit', form);

    if (!nameEl || !emailEl || !serviceEl || !messageEl || !alertBox || !submitBtn) return;

    let valid = true;

    if (nameEl.value.trim().length < 2) {
      setFieldError(nameEl, qs('#inquiry-name-error', form), 'Please enter your full name.');
      valid = false;
    } else {
      setFieldError(nameEl, qs('#inquiry-name-error', form), '');
    }

    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, qs('#inquiry-email-error', form), 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailEl, qs('#inquiry-email-error', form), '');
    }

    if (phoneEl && phoneEl.value.trim() && !isValidPhone(phoneEl.value)) {
      setFieldError(phoneEl, qs('#inquiry-phone-error', form), 'Enter a valid phone number (7–15 digits).');
      valid = false;
    } else if (phoneEl) {
      setFieldError(phoneEl, qs('#inquiry-phone-error', form), '');
    }

    if (!serviceEl.value) {
      setFieldError(serviceEl, qs('#inquiry-service-error', form), 'Please choose a dental concern or treatment.');
      valid = false;
    } else {
      setFieldError(serviceEl, qs('#inquiry-service-error', form), '');
    }

    if (messageEl.value.trim().length < 15) {
      setFieldError(
        messageEl,
        qs('#inquiry-message-error', form),
        'Please share a short note (at least 15 characters) about your dental concern.'
      );
      valid = false;
    } else {
      setFieldError(messageEl, qs('#inquiry-message-error', form), '');
    }

    if (!valid) {
      alertBox.className = 'form-alert form-alert--error is-visible';
      alertBox.textContent = 'Please review the highlighted fields before sending.';
      return;
    }

    const originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending Message...';

    const refId = `PDQ-${Date.now().toString().slice(-5)}`;
    const patientName = nameEl.value.trim();
    const chosenService = serviceEl.options[serviceEl.selectedIndex]?.text ?? serviceEl.value;

    window.setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;

      const whatsappText = encodeURIComponent(
        `Hi PedioDent, I sent dental inquiry ${refId} regarding ${chosenService}.`
      );

      alertBox.className = 'form-alert form-alert--success is-visible';
      alertBox.innerHTML = `
        <strong>Message Sent (${refId})</strong><br>
        Thank you, ${patientName}. Our care coordinator will reply to you shortly.<br>
        <a href="https://wa.me/917815004848?text=${whatsappText}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;text-decoration:underline;font-weight:600;">Chat immediately on WhatsApp →</a>
      `;

      form.reset();
      showToast(`Inquiry ${refId} received`);
    }, 550);
  });
}

export function initForms()       {
  initNewsletterForms();
  initContactTabs();
  initBookingForm();
  initInquiryForm();
}
