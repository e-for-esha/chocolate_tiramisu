// Inline field errors shared by the auth, checkout and other forms.
// Each field shows its message in a sibling <p id="<field-id>-error">.

export function getFieldError(field) {
  if (field.validity.valueMissing) return 'This field is required.';
  if (field.validity.customError) return field.validationMessage;
  if (field.validity.typeMismatch) return 'Enter a valid email address.';
  if (field.validity.tooShort) return `Use at least ${field.minLength} characters.`;
  if (field.validity.patternMismatch) return field.dataset.patternMessage || 'Please match the requested format.';
  if (field.validity.rangeUnderflow || field.validity.rangeOverflow) {
    return field.dataset.rangeMessage || 'Please choose a value in the allowed range.';
  }
  return field.validationMessage || 'Please check this field.';
}

export function setFieldError(field, message) {
  const errorEl = document.getElementById(`${field.id}-error`);
  field.classList.toggle('is-invalid', !!message);
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.toggle('hidden', !message);
  }
}

// refresh a field's label only after it has already failed once
export function syncFieldError(field) {
  field.classList.remove('field-shake');
  if (!field.classList.contains('is-invalid')) return;
  setFieldError(field, field.checkValidity() ? '' : getFieldError(field));
}

export function shakeField(field) {
  field.classList.remove('field-shake');
  void field.offsetWidth; // restart the animation
  field.classList.add('field-shake');
}

// Marks every invalid field, focuses the first one, and returns true when all pass.
export function validateFields(fields) {
  const invalid = fields.filter(field => !field.checkValidity());
  fields.forEach(field => {
    if (invalid.includes(field)) {
      shakeField(field);
      setFieldError(field, getFieldError(field));
    } else if (field.classList.contains('is-invalid')) {
      setFieldError(field, '');
    }
  });
  invalid[0]?.focus();
  return invalid.length === 0;
}
