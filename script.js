/* ===========================
   HABITAT — Interactions
   =========================== */

document.addEventListener('DOMContentLoaded', () => {

  // ─── NAV SCROLL SHADOW ───
  const nav = document.getElementById('nav');
  const scrollThreshold = 60;

  function handleNavScroll() {
    if (window.scrollY > scrollThreshold) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // ─── SCROLL REVEAL (IntersectionObserver) ───
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ─── SMOOTH SCROLL FOR ANCHOR LINKS ───
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = nav.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ─── FEATURE TABS ───
  const tabButtons = document.querySelectorAll('.tabs__tab');
  const tabPanels = document.querySelectorAll('.tabs__panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;

      // Remove active from all tabs
      tabButtons.forEach(b => {
        b.classList.remove('tabs__tab--active');
        b.setAttribute('aria-selected', 'false');
      });

      // Hide all panels
      tabPanels.forEach(p => {
        p.classList.remove('tabs__panel--active');
        p.style.opacity = '0';
      });

      // Activate clicked tab
      btn.classList.add('tabs__tab--active');
      btn.setAttribute('aria-selected', 'true');

      // Show corresponding panel with fade
      const panel = document.getElementById('panel-' + tabId);
      if (panel) {
        panel.classList.add('tabs__panel--active');
        // Trigger reflow for transition
        void panel.offsetWidth;
        panel.style.opacity = '1';
      }
    });
  });

  // ─── FEATURE CHIPS — LIMIT TO 3 ───
  const featureChipsContainer = document.getElementById('featureChips');
  if (featureChipsContainer) {
    const featureCheckboxes = featureChipsContainer.querySelectorAll('input[type="checkbox"]');

    featureCheckboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        const checked = featureChipsContainer.querySelectorAll('input[type="checkbox"]:checked');
        if (checked.length > 3) {
          cb.checked = false;
        }
      });
    });
  }

  // ─── "NONE OF THESE" MUTUAL EXCLUSION ───
  const experienceChips = document.querySelectorAll('input[name="experience"]');
  experienceChips.forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.value === 'None of these' && cb.checked) {
        // Uncheck all others
        experienceChips.forEach(other => {
          if (other !== cb) other.checked = false;
        });
      } else if (cb.value !== 'None of these' && cb.checked) {
        // Uncheck "None of these"
        experienceChips.forEach(other => {
          if (other.value === 'None of these') other.checked = false;
        });
      }
    });
  });

  // ─── FORM SUBMISSION → GOOGLE SHEETS ───
  const form = document.getElementById('surveyForm');
  const submitBtn = document.getElementById('submitBtn');
  const successState = document.getElementById('surveySuccess');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validate required fields
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Collect form data
      const formData = new FormData(form);
      const data = {};

      // Simple fields
      data.name = formData.get('name') || '';
      data.email = formData.get('email') || '';
      data.age = formData.get('age') || '';
      data.city = formData.get('city') || '';
      data.role = formData.get('role') || '';

      // Checkbox fields (multiple values)
      data.experience = formData.getAll('experience').join(', ');
      data.features = formData.getAll('features').join(', ');

      // Other fields
      data.rentPayment = formData.get('rentPayment') || '';
      data.deposit = formData.get('deposit') || '';
      data.likelihood = formData.get('likelihood') || '';
      data.willingness = formData.get('willingness') || '';
      data.feedback = formData.get('feedback') || '';
      data.timestamp = new Date().toISOString();

      // Update button state
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        // ═══════════════════════════════════════════════════════
        // GOOGLE SHEETS INTEGRATION
        // ═══════════════════════════════════════════════════════
        // 
        // To connect this form to Google Sheets, follow these steps:
        //
        // 1. Create a new Google Sheet
        // 2. Go to Extensions → Apps Script
        // 3. Paste the Apps Script code from google-apps-script.js
        // 4. Deploy as Web App (Execute as: Me, Access: Anyone)
        // 5. Copy the deployment URL
        // 6. Replace the GOOGLE_SCRIPT_URL below with your URL
        //
        // ═══════════════════════════════════════════════════════

        const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbywTNi_ccdscsLh4yb4dl9Y41hpiYrUz7jROfd7OOBPUDQWvbx2Oa4bW8sfayq2vBFw/exec';

        if (GOOGLE_SCRIPT_URL) {
          // Send to Google Sheets
          await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
        } else {
          // Demo mode — log to console
          console.log('📋 Survey submission (demo mode — connect Google Sheets to persist):', data);
          // Simulate network delay
          await new Promise(resolve => setTimeout(resolve, 800));
        }

        // Show success state
        form.style.display = 'none';
        successState.classList.add('visible');

      } catch (err) {
        console.error('Submission error:', err);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit & Get Early Access →';
        alert('Something went wrong. Please try again.');
      }
    });
  }

  // ─── SCALE INPUT VISUAL FEEDBACK ───
  document.querySelectorAll('.scale__option').forEach(option => {
    const input = option.querySelector('input');
    const dot = option.querySelector('.scale__dot');

    // Make the dot clickable
    if (dot) {
      dot.addEventListener('click', () => {
        input.checked = true;
        input.dispatchEvent(new Event('change'));
      });
    }
  });

});
