import api from '../../core/api.js';
import { icon, escapeHtml, field, toast } from '../../core/ui.js';
import { getMe } from '../../core/store.js';
import { buildPerformerProfilePdf as buildTemplatePerformerProfilePdf } from './performer-profile-pdf.js';

const PERFORMANCE_TYPES = ['Music', 'Dance', 'Theater', 'Visual Arts', 'Literary Arts'];
const SEMESTERS = ['First Semester', 'Second Semester'];
const LEVELS = ['Local', 'Regional', 'National', 'International'];
const MAX_ACHIEVEMENTS = 8;
const MAX_AFFILIATIONS = 5;
const DRAFT_PREFIX = 'artifile.performerProfile.';

let photoCache = { email: null, dataUrl: null };

function storageKey() {
  const me = getMe();
  const email = (me && me.user && me.user.email) || 'guest';
  return `${DRAFT_PREFIX}${email}`;
}

function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey()) || 'null') || {};
  } catch (error) {
    return {};
  }
}

function saveDraft(data) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(data));
  } catch (error) {
    // Draft saving is best-effort only.
  }
}

function todayLocal() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function attr(value) {
  return escapeHtml(value);
}

function defaultPhoto(data) {
  const me = getMe();
  const email = (me && me.user && me.user.email) || null;
  return photoCache.email === email ? photoCache.dataUrl : (data.photo || null);
}

export function renderPerformerProfileSection({ requirement } = {}) {
  const me = getMe() || {};
  const profile = me.profile || {};
  const draft = loadDraft();

  const prefill = {
    name: profile.fullName || (me.user && me.user.fullName) || '',
    email: (me.user && me.user.email) || '',
    contact: profile.phone || '',
    campus: profile.campus || '',
    srCode: profile.srCode || '',
    program: profile.program || '',
    college: '',
    address: '',
    presentAddress: '',
    dob: '',
    age: '',
    placeOfBirth: '',
    father: '',
    mother: '',
    guardian: '',
    guardianContact: '',
    units: '',
    semester: '',
    performanceTypes: {},
    achievements: [],
    affiliations: [],
    signature: '',
    date: todayLocal()
  };

  const data = { ...prefill, ...draft };
  data.performanceTypes = draft.performanceTypes || {};
  data.achievements = Array.isArray(draft.achievements) ? draft.achievements : [];
  data.affiliations = Array.isArray(draft.affiliations) ? draft.affiliations : [];
  data.signature = draft.signature || data.name || '';
  const photo = defaultPhoto(data);
  data.photo = photo;

  const achievementRows = data.achievements.length ? data.achievements : [{}];
  const affiliationRows = data.affiliations.length ? data.affiliations : [{}];

  return `
  <section class="card performer-form" id="performer-profile-section" data-performer-form>
    <div class="card__header">
      <div>
        <h2>${icon('user', 18)} Performer's Profile</h2>
        <p>Fill in the information from the Performer's Profile Form. When you click <strong>Done</strong>, a filled PDF is generated and submitted as your post-audition requirement.</p>
      </div>
      <span class="badge badge--neutral">${icon('file', 14)} PDF</span>
    </div>

    <form id="performer-profile-form" novalidate>
      <div class="performer-form__body">
        <div class="performer-top">
          <div class="performer-types-wrap">
            <h3 class="performer-form__section-title">Type of Performance</h3>
            <p class="performer-form__hint">Check all that apply and include the name of the cultural group you are interested in joining.</p>
            <div class="performer-types">
              ${PERFORMANCE_TYPES.map((type) => {
                const entry = data.performanceTypes[type] || {};
                return `
                <label class="performer-type">
                  <input type="checkbox" data-performance-type="${attr(type)}" ${entry.checked ? 'checked' : ''} />
                  <span class="performer-type__name">${escapeHtml(type)}</span>
                  <input type="text" data-performance-group="${attr(type)}" value="${attr(entry.group || '')}" placeholder="Name of cultural group" aria-label="${attr(type)} cultural group" />
                </label>`;
              }).join('')}
            </div>
          </div>

          <div class="performer-photo">
            <input type="file" id="pp-photo" accept="image/png,image/jpeg" hidden />
            <label class="performer-photo__box" for="pp-photo">
              <img id="pp-photo-preview" alt="2x2 picture preview" ${photo ? `src="${attr(photo)}"` : 'hidden'} />
              <span id="pp-photo-placeholder" ${photo ? 'hidden' : ''}>${icon('user', 20)}<small>2x2 picture</small></span>
            </label>
            <small class="field__hint">Optional. JPG or PNG.</small>
          </div>
        </div>

        <section class="performer-form__section">
          <h3 class="performer-form__section-title">I. Personal Information</h3>
          <div class="performer-grid">
            ${field('Name *', `<input type="text" id="pp-name" value="${attr(data.name)}" placeholder="Full name" />`)}
            ${field('Date of Birth', `<input type="date" id="pp-dob" value="${attr(data.dob)}" />`)}
            ${field('Address', `<input type="text" id="pp-address" value="${attr(data.address)}" placeholder="Home address" />`)}
            ${field('Present Address', `<input type="text" id="pp-present-address" value="${attr(data.presentAddress)}" placeholder="Present address" />`)}
            ${field('Place of Birth', `<input type="text" id="pp-place-of-birth" value="${attr(data.placeOfBirth)}" />`)}
            ${field('Age', `<input type="number" id="pp-age" min="1" max="120" value="${attr(data.age)}" />`)}
            ${field('Email Address', `<input type="email" id="pp-email" value="${attr(data.email)}" />`)}
            ${field('Contact Number', `<input type="tel" id="pp-contact" value="${attr(data.contact)}" />`)}
            ${field("Father's Name", `<input type="text" id="pp-father" value="${attr(data.father)}" />`)}
            ${field("Mother's Name", `<input type="text" id="pp-mother" value="${attr(data.mother)}" />`)}
            ${field('Guardian (if not living with parents)', `<input type="text" id="pp-guardian" value="${attr(data.guardian)}" />`)}
            ${field('Contact Number (Parent/Guardian)', `<input type="tel" id="pp-guardian-contact" value="${attr(data.guardianContact)}" />`)}
          </div>
        </section>

        <section class="performer-form__section">
          <h3 class="performer-form__section-title">II. Educational Information</h3>
          <div class="performer-grid">
            ${field('Campus', `<input type="text" id="pp-campus" value="${attr(data.campus)}" />`)}
            ${field('SR Code', `<input type="text" id="pp-srcode" value="${attr(data.srCode)}" />`)}
            ${field('College', `<input type="text" id="pp-college" value="${attr(data.college)}" />`)}
            ${field('Program', `<input type="text" id="pp-program" value="${attr(data.program)}" />`)}
            ${field('Number of Units', `<input type="text" id="pp-units" value="${attr(data.units)}" placeholder="e.g. 21" />`)}
            ${field('Semester', `<select id="pp-semester">
              <option value="">Select semester</option>
              ${SEMESTERS.map((semester) => `<option value="${semester}" ${data.semester === semester ? 'selected' : ''}>${semester}</option>`).join('')}
            </select>`)}
          </div>
        </section>

        <section class="performer-form__section">
          <div class="performer-form__section-head">
            <div>
              <h3 class="performer-form__section-title">III. Participation in the Field of Interest / Achievements</h3>
              <p class="performer-form__hint">Up to 8 entries fit on the first page.</p>
            </div>
            <button class="btn btn--ghost btn--sm" type="button" data-add-achievement ${achievementRows.length >= MAX_ACHIEVEMENTS ? 'disabled' : ''}>${icon('plus', 14)} Add row</button>
          </div>
          <div class="performer-rows" data-achievements>
            ${achievementRows.map((row) => achievementRowHtml(row)).join('')}
          </div>
        </section>

        <section class="performer-form__section">
          <div class="performer-form__section-head">
            <div>
              <h3 class="performer-form__section-title">IV. Affiliation to Organizations</h3>
              <p class="performer-form__hint">Up to 5 entries fit on the first page.</p>
            </div>
            <button class="btn btn--ghost btn--sm" type="button" data-add-affiliation ${affiliationRows.length >= MAX_AFFILIATIONS ? 'disabled' : ''}>${icon('plus', 14)} Add row</button>
          </div>
          <div class="performer-rows" data-affiliations>
            ${affiliationRows.map((row) => affiliationRowHtml(row)).join('')}
          </div>
        </section>

        <section class="performer-form__section performer-form__certification">
          <h3 class="performer-form__section-title">Certification</h3>
          <p>I hereby certify that all information in this form is true and correct. Any misrepresentation of facts will render this invalid and immediately disqualifies my membership to the cultural group.</p>
          <div class="performer-grid performer-grid--signature">
            ${field('Signature over Printed Name of Performer/Member *', `<input type="text" id="pp-signature" value="${attr(data.signature)}" placeholder="Type your full name" />`)}
            ${field('Date', `<input type="date" id="pp-date" value="${attr(data.date)}" />`)}
          </div>
        </section>
      </div>

      <div class="form-error performer-form__error" id="performer-form-error" hidden></div>
      <div class="performer-form__actions">
        <button class="btn btn--ghost" type="button" id="pp-save-draft">${icon('check', 16)} Save draft</button>
        <button class="btn btn--primary" type="submit" id="pp-done">${icon('file', 16)} Done · Generate PDF</button>
      </div>
    </form>
  </section>`;
}

function achievementRowHtml(row = {}) {
  return `
  <div class="performer-row performer-row--achievement" data-achievement-row>
    ${field('Date', `<input type="date" data-field="date" value="${attr(row.date || '')}" />`)}
    ${field('Event', `<input type="text" data-field="event" value="${attr(row.event || '')}" placeholder="Event / competition" />`)}
    ${field('Level', `<select data-field="level">
      <option value="">Select level</option>
      ${LEVELS.map((level) => `<option value="${level}" ${row.level === level ? 'selected' : ''}>${level}</option>`).join('')}
    </select>`)}
    ${field('Rank (Place)', `<input type="text" data-field="rank" value="${attr(row.rank || '')}" placeholder="e.g. 1st" />`)}
    <button class="icon-btn performer-row__remove" type="button" data-remove-row title="Remove row" aria-label="Remove achievement row">${icon('trash', 15)}</button>
  </div>`;
}

function affiliationRowHtml(row = {}) {
  return `
  <div class="performer-row performer-row--affiliation" data-affiliation-row>
    ${field('Position', `<input type="text" data-field="position" value="${attr(row.position || '')}" />`)}
    ${field('Name of Organization', `<input type="text" data-field="organization" value="${attr(row.organization || '')}" />`)}
    ${field('Inclusive Years', `<input type="text" data-field="years" value="${attr(row.years || '')}" placeholder="e.g. 2023–2025" />`)}
    <button class="icon-btn performer-row__remove" type="button" data-remove-row title="Remove row" aria-label="Remove affiliation row">${icon('trash', 15)}</button>
  </div>`;
}

function collectForm(form) {
  const value = (id) => {
    const control = form.querySelector(`#${id}`);
    return control ? control.value.trim() : '';
  };

  const performanceTypes = {};
  form.querySelectorAll('[data-performance-type]').forEach((checkbox) => {
    const type = checkbox.dataset.performanceType;
    const groupInput = form.querySelector(`[data-performance-group="${type}"]`);
    performanceTypes[type] = {
      checked: checkbox.checked,
      group: groupInput ? groupInput.value.trim() : ''
    };
  });

  const achievements = [...form.querySelectorAll('[data-achievement-row]')].map((row) => {
    const read = (name) => {
      const control = row.querySelector(`[data-field="${name}"]`);
      return control ? control.value.trim() : '';
    };
    return { date: read('date'), event: read('event'), level: read('level'), rank: read('rank') };
  }).filter((row) => row.date || row.event || row.level || row.rank);

  const affiliations = [...form.querySelectorAll('[data-affiliation-row]')].map((row) => {
    const read = (name) => {
      const control = row.querySelector(`[data-field="${name}"]`);
      return control ? control.value.trim() : '';
    };
    return { position: read('position'), organization: read('organization'), years: read('years') };
  }).filter((row) => row.position || row.organization || row.years);

  const me = getMe();
  const photoPreview = form.querySelector('#pp-photo-preview');
  const displayedPhoto = photoPreview && !photoPreview.hidden
    ? photoPreview.getAttribute('src')
    : null;

  return {
    performanceTypes,
    name: value('pp-name'),
    dob: value('pp-dob'),
    age: value('pp-age'),
    address: value('pp-address'),
    presentAddress: value('pp-present-address'),
    placeOfBirth: value('pp-place-of-birth'),
    email: value('pp-email'),
    contact: value('pp-contact'),
    father: value('pp-father'),
    mother: value('pp-mother'),
    guardian: value('pp-guardian'),
    guardianContact: value('pp-guardian-contact'),
    campus: value('pp-campus'),
    srCode: value('pp-srcode'),
    college: value('pp-college'),
    program: value('pp-program'),
    units: value('pp-units'),
    semester: value('pp-semester'),
    signature: value('pp-signature'),
    date: value('pp-date'),
    achievements,
    affiliations,
    photo: displayedPhoto || ((me && me.user && me.user.email && photoCache.email === me.user.email) ? photoCache.dataUrl : null)
  };
}

function bindRowButtons(form) {
  const syncRowLimits = () => {
    form.querySelector('[data-add-achievement]').disabled =
      form.querySelectorAll('[data-achievement-row]').length >= MAX_ACHIEVEMENTS;
    form.querySelector('[data-add-affiliation]').disabled =
      form.querySelectorAll('[data-affiliation-row]').length >= MAX_AFFILIATIONS;
  };

  form.querySelectorAll('[data-add-achievement]').forEach((button) => {
    button.addEventListener('click', () => {
      if (form.querySelectorAll('[data-achievement-row]').length >= MAX_ACHIEVEMENTS) return;
      form.querySelector('[data-achievements]').insertAdjacentHTML('beforeend', achievementRowHtml({}));
      syncRowLimits();
    });
  });

  form.querySelectorAll('[data-add-affiliation]').forEach((button) => {
    button.addEventListener('click', () => {
      if (form.querySelectorAll('[data-affiliation-row]').length >= MAX_AFFILIATIONS) return;
      form.querySelector('[data-affiliations]').insertAdjacentHTML('beforeend', affiliationRowHtml({}));
      syncRowLimits();
    });
  });

  form.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove-row]');
    if (!remove) return;
    const row = remove.closest('.performer-row');
    if (row) row.remove();
    syncRowLimits();
  });

  syncRowLimits();
}

function bindPhoto(form, data) {
  const input = form.querySelector('#pp-photo');
  const preview = form.querySelector('#pp-photo-preview');
  const placeholder = form.querySelector('#pp-photo-placeholder');
  const me = getMe();
  const email = (me && me.user && me.user.email) || null;

  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast('Please choose a JPG or PNG image.', 'error');
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast('The 2x2 picture must be 2 MB or smaller.', 'error');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      photoCache = { email, dataUrl: reader.result };
      data.photo = reader.result;
      preview.src = reader.result;
      preview.hidden = false;
      placeholder.hidden = true;
    });
    reader.readAsDataURL(file);
  });
}

function bindAutoAge(form) {
  const dob = form.querySelector('#pp-dob');
  const age = form.querySelector('#pp-age');
  if (!dob || !age) return;
  dob.addEventListener('change', () => {
    if (!dob.value) return;
    const birth = new Date(`${dob.value}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return;
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) years -= 1;
    if (years > 0 && years < 130) age.value = String(years);
  });
}

export function mountPerformerProfile(container, { requirement, onSubmitted } = {}) {
  const form = container.querySelector('#performer-profile-form');
  if (!form) return;

  const errorBox = form.querySelector('#performer-form-error');
  const done = form.querySelector('#pp-done');
  const draftButton = form.querySelector('#pp-save-draft');
  const state = { photo: null };

  const currentData = () => collectForm(form);

  const persistDraft = () => {
    saveDraft(currentData());
  };

  let draftTimer = null;
  form.addEventListener('input', () => {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(persistDraft, 500);
  });

  bindRowButtons(form);
  bindPhoto(form, state);
  bindAutoAge(form);

  draftButton.addEventListener('click', () => {
    persistDraft();
    toast('Draft saved on this device.');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const data = currentData();
    const selectedTypes = Object.entries(data.performanceTypes)
      .filter(([, entry]) => entry.checked && entry.group)
      .map(([type]) => type);

    if (!data.name) {
      showError('Please enter the performer\'s name.');
      return;
    }
    if (selectedTypes.length === 0) {
      showError('Please check at least one type of performance and enter the cultural group.');
      return;
    }
    if (!data.signature) {
      showError('Please enter the signature over printed name.');
      return;
    }
    if (!data.date) {
      showError('Please select the date.');
      return;
    }

    done.disabled = true;
    done.innerHTML = `${icon('refresh', 16)} Generating PDF…`;

    try {
      const pdf = await buildTemplatePerformerProfilePdf(data);
      const fileName = `Performer-Profile-${slugify(data.name)}.pdf`;
      downloadPdf(pdf, fileName);
      saveDraft(data);
      photoCache = { email: (getMe() && getMe().user && getMe().user.email) || null, dataUrl: data.photo };

      if (requirement && requirement.key) {
        try {
          const formData = new FormData();
          formData.append('requirementKey', requirement.key);
          formData.append('file', pdf, fileName);
          if (requirement.document && requirement.document.id) {
            await api.uploadPut(`/documents/${requirement.document.id}/replace`, formData);
          } else {
            await api.upload('/documents/post/upload', formData);
          }
          toast('Performer\'s Profile PDF generated and submitted.');
          if (typeof onSubmitted === 'function') await onSubmitted();
        } catch (uploadError) {
          toast(`PDF generated, but the upload failed: ${uploadError.message}`, 'error');
        }
      } else {
        toast('Performer\'s Profile PDF generated.');
      }
    } catch (error) {
      showError(error.message || 'Unable to generate the PDF.');
    } finally {
      done.disabled = false;
      done.innerHTML = `${icon('file', 16)} Done · Generate PDF`;
    }

    function showError(message) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

function slugify(value) {
  return String(value || 'performer')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'performer';
}

function downloadPdf(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { buildTemplatePerformerProfilePdf as buildPerformerProfilePdf };
