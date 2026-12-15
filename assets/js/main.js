/* Masar Academy — page behaviour. No dependencies. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: add a border once the page has scrolled ----------------------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile navigation ---------------------------------------------------- */
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        navToggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  /* Course filter and search --------------------------------------------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var search = document.getElementById('course-search');
  var list = document.getElementById('course-list');
  var courses = list ? Array.prototype.slice.call(list.querySelectorAll('.course')) : [];
  var results = document.getElementById('results');
  var empty = document.getElementById('empty');
  var clearSearch = document.getElementById('clear-search');
  var activeFilter = 'all';

  function applyFilters() {
    var term = (search && search.value ? search.value : '').trim().toLowerCase();
    var shown = 0;

    courses.forEach(function (course) {
      var matchesCat = activeFilter === 'all' || course.dataset.cat === activeFilter;
      var haystack = (course.dataset.title || '') + ' ' + course.textContent.toLowerCase();
      var matchesTerm = !term || haystack.indexOf(term) !== -1;
      var visible = matchesCat && matchesTerm;
      course.hidden = !visible;
      if (visible) shown++;
    });

    if (results) {
      results.textContent = shown + (shown === 1 ? ' course' : ' courses');
    }
    if (empty) empty.hidden = shown !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeFilter = chip.dataset.filter;
      chips.forEach(function (other) {
        var active = other === chip;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
    });
  });

  if (search) {
    search.addEventListener('input', applyFilters);
  }
  if (clearSearch) {
    clearSearch.addEventListener('click', function () {
      if (search) search.value = '';
      activeFilter = 'all';
      chips.forEach(function (chip) {
        var active = chip.dataset.filter === 'all';
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
      if (search) search.focus();
    });
  }
  applyFilters();

  /* "Enrol" on a course card pre-selects it in the form ------------------- */
  var courseSelect = document.getElementById('f-course');
  var enrolSection = document.getElementById('enrol');
  var nameField = document.getElementById('f-name');
  Array.prototype.forEach.call(document.querySelectorAll('.course__cta'), function (button) {
    button.addEventListener('click', function () {
      var name = button.dataset.course;
      if (courseSelect && name) {
        Array.prototype.forEach.call(courseSelect.options, function (option) {
          if (option.textContent.trim() === name) courseSelect.value = option.value || option.textContent;
        });
      }
      if (enrolSection) enrolSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (nameField) window.setTimeout(function () { nameField.focus({ preventScroll: true }); }, reduceMotion ? 0 : 420);
    });
  });

  /* Accordions ----------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.acc__button'), function (button) {
    button.addEventListener('click', function () {
      var expanded = button.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* Pricing period toggle ------------------------------------------------ */
  var periodButtons = Array.prototype.slice.call(document.querySelectorAll('.toggle__btn'));
  periodButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var period = button.dataset.period;
      periodButtons.forEach(function (other) {
        var active = other === button;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-monthly][data-annual]'), function (node) {
        node.textContent = node.dataset[period];
      });
    });
  });

  /* Counters ------------------------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('.count'));
  function runCounter(node) {
    var target = parseInt(node.dataset.count, 10);
    if (!target || reduceMotion) {
      node.textContent = target ? target.toLocaleString('en-US') : node.textContent;
      return;
    }
    var started = null;
    var duration = 1100;
    function step(timestamp) {
      if (started === null) started = timestamp;
      var progress = Math.min((timestamp - started) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (node) { counterObserver.observe(node); });
  } else {
    counters.forEach(runCounter);
  }

  /* Reveal on scroll ----------------------------------------------------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll('.section__head, .course, .mentor, .quote, .plan, .acc');
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(revealTargets, function (node, index) {
      node.setAttribute('data-reveal', '');
      node.style.transitionDelay = Math.min(index % 4, 3) * 60 + 'ms';
      revealObserver.observe(node);
    });
  }

  /* Enrolment form ------------------------------------------------------- */
  var form = document.getElementById('enrol-form');
  if (form) {
    var fields = {
      name: { input: document.getElementById('f-name'), error: document.getElementById('e-name') },
      email: { input: document.getElementById('f-email'), error: document.getElementById('e-email') },
      course: { input: document.getElementById('f-course'), error: document.getElementById('e-course') }
    };
    var success = document.getElementById('form-success');

    function setError(field, invalid) {
      if (!field.input || !field.error) return;
      field.input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      field.error.hidden = !invalid;
    }

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      if (!field.input) return;
      field.input.addEventListener('input', function () { setError(field, false); });
      field.input.addEventListener('change', function () { setError(field, false); });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var nameOk = fields.name.input.value.trim().length > 1;
      var emailValue = fields.email.input.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue);
      var courseOk = fields.course.input.value !== '';

      setError(fields.name, !nameOk);
      setError(fields.email, !emailOk);
      setError(fields.course, !courseOk);

      if (!nameOk || !emailOk || !courseOk) {
        var firstBad = !nameOk ? fields.name.input : (!emailOk ? fields.email.input : fields.course.input);
        if (firstBad) firstBad.focus();
        return;
      }

      form.querySelector('button[type="submit"]').disabled = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }
})();
