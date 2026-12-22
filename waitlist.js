(() => {
  const root = document.getElementById('waitlist');
  const form = root.querySelector('form');
  const fields = form.querySelector('fieldset');
  const email = form.elements.email;
  const submit = form.querySelector('button');
  const error = form.querySelector('[role="alert"]');
  const success = root.querySelector('.waitlist-success');

  function clearError() {
    error.textContent = '';
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function fail(message, field) {
    error.textContent = message;
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
      field.focus();
    } else {
      submit.focus();
    }
  }

  form.addEventListener('input', clearError);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled) return;
    clearError();
    const data = new FormData(form);
    const platforms = data.getAll('platforms');
    if (!platforms.length) {
      return fail('Choose iPhone, Android or both.', form.elements.platforms[0]);
    }
    const address = email.value.trim();
    if (!email.validity.valid || !address.includes('.', address.indexOf('@'))) {
      return fail('Enter a valid email address.', email);
    }

    fields.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submit.textContent = 'Joining…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let response;
    let joined = false;
    try {
      response = await fetch(form.action, {
        method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        headers: {'Content-Type': 'application/json'}, signal: controller.signal,
        body: JSON.stringify({email: address, platforms, website: data.get('website')})
      });
      joined = response.ok && (await response.json()).joined === true;
    } catch {
      // Keep the form intact so a retry can safely finish an interrupted signup.
    } finally {
      clearTimeout(timer);
      fields.disabled = false;
      form.removeAttribute('aria-busy');
      submit.textContent = 'Join the waitlist';
    }

    if (!joined) {
      if (response?.status === 429) return fail('The waitlist is busy. Try again in a minute.');
      if (response?.status === 400) return fail('Check your email address and try again.', email);
      return fail('We couldn’t confirm your signup. Please try again.');
    }
    const store = platforms[0] === 'ios' ? 'the App Store' : 'Google Play';
    success.querySelector('p').textContent = platforms.length === 2
      ? 'We’ll email you as Vitalie launches on the App Store and Google Play.'
      : 'We’ll email you when Vitalie launches on ' + store + '.';
    form.reset();
    form.hidden = true;
    success.hidden = false;
    success.querySelector('h2').focus();
  });

  success.querySelector('button').addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    form.elements.platforms[0].focus();
  });
  form.hidden = false;
  root.querySelector('.waitlist-fallback').hidden = true;
})();
