/**
 * Kestrel — contact page.
 *
 * Progressive enhancement for the static contact form: validation, hCaptcha,
 * delivery through Web3Forms and a mailto fallback when no access key is
 * configured or JavaScript is off. Same delivery contract as the reference
 * implementation in the Daily Milk and DeepWork sites.
 */

const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '').trim();
const ENDPOINT = 'https://api.web3forms.com/submit';
const CAPTCHA_SITE_KEY = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';
const CONTACT_EMAIL = 'contact@rajatmalik.dev';
const MAX_MESSAGE = 5000;
const SCRIPT_URL =
  'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=__kestrelHcaptchaLoaded';

interface HCaptchaRenderOptions {
  sitekey: string;
  theme?: 'light' | 'dark';
  size?: 'normal' | 'compact';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface HCaptchaApi {
  render(container: HTMLElement, options: HCaptchaRenderOptions): string;
  reset(widgetId?: string): void;
  remove(widgetId: string): void;
}

interface Web3FormsResponse {
  success: boolean;
  message?: string;
}

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi;
    __kestrelHcaptchaLoaded?: () => void;
  }
}

type FieldName = 'name' | 'email' | 'phone' | 'message';
type StatusKind = '' | 'ok' | 'error';

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  initContactForm(form);
}

function initContactForm(contactForm: HTMLFormElement): void {
  const inputs: Record<FieldName, HTMLInputElement | HTMLTextAreaElement> = {
    name: contactForm.querySelector<HTMLInputElement>('#contact-name')!,
    email: contactForm.querySelector<HTMLInputElement>('#contact-email')!,
    phone: contactForm.querySelector<HTMLInputElement>('#contact-phone')!,
    message: contactForm.querySelector<HTMLTextAreaElement>('#contact-message')!,
  };
  const statusLine = contactForm.querySelector<HTMLElement>('[data-form-status]');
  const submitButton = contactForm.querySelector<HTMLButtonElement>('[data-submit]');
  const submitLabel = contactForm.querySelector<HTMLElement>('[data-submit-label]');
  const deliveryNote = contactForm.querySelector<HTMLElement>('[data-delivery-note]');
  const messageCounter = contactForm.querySelector<HTMLElement>('[data-message-count]');
  const captchaHost = contactForm.querySelector<HTMLElement>('[data-captcha-host]');
  const captchaFallback = contactForm.querySelector<HTMLElement>('[data-captcha-fallback]');
  const honeypot = contactForm.querySelector<HTMLInputElement>('input[name="botcheck"]');

  if (!statusLine || !submitButton || !submitLabel || !deliveryNote) return;

  // From here on the script owns validation and delivery; before it loads the
  // form posts to its mailto action and uses the browser's own validation.
  contactForm.noValidate = true;
  contactForm.dataset.delivery = ACCESS_KEY ? 'service' : 'mail';

  const touched = new Set<FieldName>();
  let busy = false;
  let captchaToken: string | null = null;
  let captchaApi: HCaptchaApi | null = null;
  let captchaWidgetId: string | null = null;

  const fieldOrder: FieldName[] = ['name', 'email', 'phone', 'message'];

  /* ----- Delivery note ---------------------------------------------------- */

  if (ACCESS_KEY) {
    deliveryNote.innerHTML =
      `Delivered to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> through Web3Forms. ` +
      'Nothing is posted publicly. Your message is kept only to answer it — no mailing list, no marketing. ' +
      '<a href="/privacy/#contact-form">How this site handles your message</a>.';
  }

  /* ----- Validation ------------------------------------------------------- */

  const validators: Record<FieldName, (value: string) => string> = {
    name: (value) => {
      const text = value.trim();
      if (!text) return 'Please tell me your name.';
      if (text.length < 2) return 'Name must be at least 2 characters.';
      if (text.length > 100) return 'Keep your name under 100 characters.';
      return '';
    },
    email: (value) => {
      const text = value.trim();
      if (!text) return 'Email is required.';
      if (text.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        return 'Enter a valid email address.';
      }
      return '';
    },
    phone: (value) => {
      const text = value.trim();
      if (!text) return '';
      if (!/^\+?[\d\s().-]{7,18}$/.test(text)) {
        return 'Enter a phone number, or leave this field empty.';
      }
      return '';
    },
    message: (value) => {
      const text = value.trim();
      if (!text) return 'Please write a message.';
      if (text.length < 10) return 'Please add a little more detail (at least 10 characters).';
      if (text.length > MAX_MESSAGE) {
        return `Messages can be up to ${MAX_MESSAGE.toLocaleString('en-US')} characters.`;
      }
      return '';
    },
  };

  function setFieldError(field: FieldName, message: string): void {
    const input = inputs[field];
    const error = contactForm.querySelector<HTMLElement>(`#contact-${field}-error`);
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validateField(field: FieldName): boolean {
    const message = validators[field](inputs[field].value);
    setFieldError(field, message);
    return !message;
  }

  function clearErrors(): void {
    for (const field of fieldOrder) setFieldError(field, '');
    touched.clear();
  }

  for (const field of fieldOrder) {
    const input = inputs[field];
    input.addEventListener('blur', () => {
      if (input.value.trim() || touched.has(field)) {
        touched.add(field);
        validateField(field);
      }
    });
    input.addEventListener('input', () => {
      if (touched.has(field)) validateField(field);
    });
  }

  function setStatus(kind: StatusKind, message: string): void {
    statusLine!.textContent = message;
    statusLine!.classList.toggle('is-ok', kind === 'ok');
    statusLine!.classList.toggle('is-error', kind === 'error');
  }

  function setBusy(next: boolean): void {
    busy = next;
    contactForm.classList.toggle('is-busy', next);
    submitButton!.disabled = next;
    submitLabel!.textContent = next ? 'Sending…' : 'Send message';
  }

  function updateCounter(): void {
    if (!messageCounter) return;
    const length = inputs.message.value.length;
    messageCounter.textContent = `${length.toLocaleString('en-US')} / ${MAX_MESSAGE.toLocaleString('en-US')}`;
    messageCounter.classList.toggle('is-near', length > MAX_MESSAGE * 0.9);
  }
  inputs.message.addEventListener('input', updateCounter);
  updateCounter();

  /* ----- Mailto fallback -------------------------------------------------- */

  function openMailApp(values: { name: string; email: string; phone: string; message: string }): void {
    const subject = encodeURIComponent(`Kestrel — message from ${values.name}`);
    const bodyLines = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      ...(values.phone ? [`Phone: ${values.phone}`] : []),
      '',
      values.message,
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.assign(`mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`);
    setStatus('', 'Opening your email app…');
  }

  /* ----- hCaptcha --------------------------------------------------------- */

  let hcaptchaPromise: Promise<HCaptchaApi> | null = null;

  /** Inserts hCaptcha's explicit API once; a failed load can be retried. */
  function loadHCaptcha(): Promise<HCaptchaApi> {
    if (window.hcaptcha) return Promise.resolve(window.hcaptcha);
    if (hcaptchaPromise) return hcaptchaPromise;

    hcaptchaPromise = new Promise<HCaptchaApi>((resolve, reject) => {
      const script = document.createElement('script');
      window.__kestrelHcaptchaLoaded = () => {
        delete window.__kestrelHcaptchaLoaded;
        if (window.hcaptcha) resolve(window.hcaptcha);
        else reject(new Error('hCaptcha did not expose its API'));
      };
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.addEventListener('error', () => {
        delete window.__kestrelHcaptchaLoaded;
        script.remove();
        reject(new Error('The hCaptcha script could not be loaded'));
      });
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      hcaptchaPromise = null;
      throw error;
    });
    return hcaptchaPromise;
  }

  const prefersCompactCaptcha = window.matchMedia('(max-width: 419px)');

  function currentCaptchaTheme(): 'light' | 'dark' {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function mountCaptcha(): void {
    if (!captchaHost || !ACCESS_KEY) return;
    const host = captchaHost;
    loadHCaptcha()
      .then((api) => {
        captchaApi = api;
        host.replaceChildren();
        captchaWidgetId = api.render(host, {
          sitekey: CAPTCHA_SITE_KEY,
          theme: currentCaptchaTheme(),
          size: prefersCompactCaptcha.matches ? 'compact' : 'normal',
          callback: (token: string) => {
            captchaToken = token;
          },
          'expired-callback': () => {
            captchaToken = null;
          },
          'error-callback': () => {
            captchaToken = null;
          },
        });
        host.dataset.captchaReady = 'true';
        if (captchaFallback) captchaFallback.hidden = true;
      })
      .catch(() => {
        host.dataset.captchaReady = 'false';
        if (captchaFallback) captchaFallback.hidden = false;
      });
  }

  function resetCaptcha(): void {
    captchaToken = null;
    if (captchaApi && captchaWidgetId !== null) {
      captchaApi.reset(captchaWidgetId);
    }
  }

  // Match the widget's theme when the visitor flips the page theme. The token
  // belongs to the old render, so it is cleared and the widget is remounted.
  document.addEventListener('kestrel-theme-change', () => {
    if (!captchaHost || !ACCESS_KEY) return;
    if (captchaApi && captchaWidgetId !== null) {
      captchaToken = null;
      captchaApi.remove(captchaWidgetId);
      captchaWidgetId = null;
      mountCaptcha();
    }
  });

  mountCaptcha();

  /* ----- Submit ----------------------------------------------------------- */

  function readValues(): { name: string; email: string; phone: string; message: string } {
    return {
      name: inputs.name.value.trim(),
      email: inputs.email.value.trim(),
      phone: inputs.phone.value.trim(),
      message: inputs.message.value.trim(),
    };
  }

  function resetAfterSuccess(): void {
    contactForm.reset();
    clearErrors();
    updateCounter();
    resetCaptcha();
  }

  function describeFailure(error: unknown): string {
    const reason = error instanceof Error ? error.message : '';
    if (/captcha/i.test(reason)) {
      return `The spam check was not completed. Tick the box under the form and send again, or email ${CONTACT_EMAIL} directly.`;
    }
    return reason || `The message could not be sent. Please try again, or email ${CONTACT_EMAIL} directly.`;
  }

  async function sendToWeb3Forms(values: {
    name: string;
    email: string;
    phone: string;
    message: string;
  }): Promise<void> {
    const body = new FormData();
    body.set('access_key', ACCESS_KEY);
    body.set('subject', 'New message from Kestrel');
    body.set('from_name', values.name);
    body.set('email', values.email);
    body.set('message', values.message);
    if (values.phone) body.set('phone', values.phone);
    if (captchaToken) body.set('h-captcha-response', captchaToken);

    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      });
    } catch {
      throw new Error(
        `Could not reach the mail service. Check your connection and try again, or email ${CONTACT_EMAIL} directly.`,
      );
    }

    // Web3Forms answers JSON on the good path and on most refusals, but its
    // hCaptcha failures can come back as HTML with the reason in a paragraph.
    const text = await response.text();
    let result: Web3FormsResponse | null = null;
    try {
      result = JSON.parse(text) as Web3FormsResponse;
    } catch {
      result = null;
    }

    if (!response.ok || result?.success !== true) {
      const htmlMessage =
        /<p class="message">([^<]+)<\/p>/i.exec(text)?.[1]?.trim() ??
        /<h1>([^<]+)<\/h1>/i.exec(text)?.[1]?.trim();
      throw new Error(
        result?.message ??
          htmlMessage ??
          `The mail service refused the message (${response.status}).`,
      );
    }
  }

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;

    const values = readValues();

    // The honeypot is invisible to people but a bot fills it. Pretend success
    // and send nothing, so the bot learns nothing from the response.
    if (honeypot?.value) {
      resetAfterSuccess();
      setStatus('ok', 'Message sent. Thank you — I will read it.');
      return;
    }

    for (const field of fieldOrder) touched.add(field);
    let firstInvalid: FieldName | undefined;
    for (const field of fieldOrder) {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) {
      inputs[firstInvalid].focus();
      setStatus('error', 'Please fix the highlighted fields.');
      return;
    }

    if (!ACCESS_KEY) {
      openMailApp(values);
      return;
    }

    setBusy(true);
    setStatus('', 'Sending…');

    try {
      await sendToWeb3Forms(values);
      resetAfterSuccess();
      setStatus(
        'ok',
        `Message sent. Thank you — I will reply${values.email ? ` to ${values.email}` : ''} by email.`,
      );
    } catch (error: unknown) {
      // A captcha token is single-use, so a failed attempt leaves it spent.
      resetCaptcha();
      setStatus('error', describeFailure(error));
    } finally {
      setBusy(false);
    }
  });
}
