/**
 * Butterfly Journeys: visual direction v2, motion and behaviour.
 * Progressive enhancement: the page is complete and readable without this file.
 *
 * Signature move: photographs open through a butterfly-wing clip-path aperture.
 * Three polygons share one vertex order (8 points), so GSAP can morph between them:
 * FOLDED (a closed spine) -> WINGS (open wings) -> FULL (the whole frame).
 */
(function () {
	'use strict';

	var root = document.documentElement;
	var FOLDED = 'polygon(50% 20%, 50% 0%, 50% 20%, 50% 50%, 50% 80%, 50% 100%, 50% 80%, 50% 50%)';
	var WINGS = 'polygon(6% 4%, 50% 26%, 94% 4%, 82% 50%, 94% 96%, 50% 74%, 6% 96%, 18% 50%)';
	var FULL = 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)';

	// Behaviour that works with or without motion.
	setupMenu();
	setupForm();
	setupDraftNotice();

	var gsap = window.gsap;
	var ScrollTrigger = window.ScrollTrigger;
	if (!gsap || !ScrollTrigger) {
		root.classList.remove('intro-pending');
		return;
	}
	window.bjMotion = true;
	gsap.registerPlugin(ScrollTrigger);

	/** Open an element through the wing aperture: spine, then wings, then the full frame. */
	function aperture(el, vars) {
		var tl = gsap.timeline(vars || {});
		tl.fromTo(el, { clipPath: FOLDED }, { clipPath: WINGS, duration: 0.55, ease: 'power2.in' })
			.to(el, { clipPath: FULL, duration: 0.85, ease: 'expo.out' });
		return tl;
	}

	var mm = gsap.matchMedia();

	mm.add('(prefers-reduced-motion: no-preference)', function () {
		var scene = document.querySelector('[data-scene]');
		var L = {
			hero: scene.querySelector('[data-layer="hero"]'),
			camps: scene.querySelector('[data-layer="camps"]'),
			coast: scene.querySelector('[data-layer="coast"]')
		};
		var img = function (l) { return l.querySelector('[data-media] img'); };
		var lines = function (l) { return gsap.utils.toArray(l.querySelectorAll('.line > span')); };
		var heroLines = lines(L.hero), lede = L.hero.querySelector('[data-lede]');
		var progress = scene.querySelector('[data-progress]');

		// Pinned mode: the three chapters stack and the scroll drives the transitions.
		scene.classList.add('scene--pinned');
		[L.camps, L.coast].forEach(function (l) { gsap.set(l, { clipPath: FOLDED }); gsap.set(lines(l), { yPercent: 110 }); gsap.set(l.querySelectorAll('.chapter-line, .chip'), { opacity: 0, y: 24 }); });
		gsap.set(img(L.camps), { scale: 1.3 });
		gsap.set(img(L.coast), { scale: 1.3 });

		// Load intro: wings open on the hero photo, headline rises from its mask.
		var media = L.hero.querySelector('[data-media]');
		gsap.set(media, { clipPath: FOLDED });
		gsap.set(heroLines, { y: 0, yPercent: 105 });
		gsap.set(lede, { opacity: 0 });
		root.classList.remove('intro-pending');
		var intro = gsap.timeline({ delay: 0.15 });
		intro.add(aperture(media), 0)
			.fromTo(img(L.hero), { scale: 1.14 }, { scale: 1.02, duration: 2, ease: 'expo.out' }, 0)
			.to(heroLines, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0.95)
			.to(lede, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 1.45);

		// Scroll story. Type and photo travel at different depths; each new photo opens through the wings.
		var tl = gsap.timeline({
			defaults: { ease: 'none' },
			scrollTrigger: { trigger: scene, start: 'top top', end: '+=320%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true }
		});
		// 0 to 0.5: hero type lifts away faster than the photo, photo drifts slower.
		tl.to(img(L.hero), { scale: 1.12, yPercent: -3, duration: 1.4 }, 0)
			.to(L.hero.querySelector('[data-text]'), { yPercent: -22, opacity: 0, duration: 0.9 }, 0.05)
		// 0.4 to 1.3: camps opens (spine, wings, full) while its photo settles.
			.fromTo(L.camps, { clipPath: FOLDED }, { clipPath: WINGS, duration: 0.5, ease: 'power2.in' }, 0.45)
			.to(L.camps, { clipPath: FULL, duration: 0.7, ease: 'power2.out' }, 0.95)
			.to(img(L.camps), { scale: 1, duration: 1.6 }, 0.45)
			.to(lines(L.camps), { yPercent: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 1.4)
			.to(L.camps.querySelectorAll('.chapter-line, .chip'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 1.4)
		// hold, then type leaves upward as the coast opens.
			.to(L.camps.querySelector('[data-text]'), { yPercent: -16, opacity: 0, duration: 0.6 }, 2.55)
			.fromTo(L.coast, { clipPath: FOLDED }, { clipPath: WINGS, duration: 0.5, ease: 'power2.in' }, 2.5)
			.to(L.coast, { clipPath: FULL, duration: 0.7, ease: 'power2.out' }, 3.0)
			.to(img(L.coast), { scale: 1, duration: 1.6 }, 2.5)
			.to(lines(L.coast), { yPercent: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 3.45)
			.to(L.coast.querySelectorAll('.chapter-line, .chip'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 3.45)
			.to({}, { duration: 0.6 }, 4.1)
			.to(progress, { scaleX: 1, duration: tl_total(), ease: 'none' }, 0);
		function tl_total() { return 4.7; }

		return function () { scene.classList.remove('scene--pinned'); };
	});


	mm.add('(prefers-reduced-motion: no-preference)', function () {
		// Itinerary: the route line draws as you scroll, each stop lights up as it is reached.
		var stops = document.querySelector('[data-stops]');
		if (stops) {
			stops.classList.add('stops--motion');
			gsap.fromTo(document.querySelector('[data-fill]'), { scaleY: 0 }, {
				scaleY: 1, ease: 'none',
				scrollTrigger: { trigger: stops, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 }
			});
			gsap.utils.toArray(stops.querySelectorAll('.stop')).forEach(function (stop) {
				var node = stop.querySelector('.stop__node');
				ScrollTrigger.create({ trigger: stop, start: 'top 65%', toggleClass: { targets: node, className: 'is-on' } });
				gsap.from(stop.querySelectorAll('.stop__time, .stop__name, .stop__text'), {
					y: 36, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out',
					scrollTrigger: { trigger: stop, start: 'top 82%', once: true }
				});
			});
		}
		// Experiences: rows rise in one after another.
		var rows = gsap.utils.toArray('[data-exp] .exp-row');
		if (rows.length) {
			gsap.from(rows, { y: 48, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'expo.out', clearProps: 'transform,opacity',
				scrollTrigger: { trigger: '[data-exp]', start: 'top 82%', once: true } });
		}
	});

	/* ------------------------------------------------------------- Menu */

	function setupMenu() {
		var btn = document.querySelector('[data-menu-toggle]');
		var menu = document.querySelector('[data-menu]');
		if (!btn || !menu) return;
		var label = btn.querySelector('[data-menu-label]');
		var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
		var outside = [document.getElementById('main'), document.querySelector('.site-footer'),
			document.querySelector('[data-draft]'), document.querySelector('.wordmark'),
			document.querySelector('.site-header__cta'), document.querySelector('.skip-link')];
		var isOpen = false;

		function setInert(on) { outside.forEach(function (el) { if (el) el.inert = on; }); }

		function open() {
			isOpen = true;
			menu.hidden = false;
			btn.setAttribute('aria-expanded', 'true');
			label.textContent = 'Close';
			root.classList.add('menu-open');
			root.style.overflow = 'hidden';
			setInert(true);
			links[0].focus({ preventScroll: true });
		}

		function close(returnFocus) {
			isOpen = false;
			menu.hidden = true;
			btn.setAttribute('aria-expanded', 'false');
			label.textContent = 'Menu';
			root.classList.remove('menu-open');
			root.style.overflow = '';
			setInert(false);
			if (returnFocus) btn.focus({ preventScroll: true });
		}

		btn.addEventListener('click', function () { if (isOpen) close(true); else open(); });
		window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) { if (e.matches && isOpen) close(false); });
		links.forEach(function (a) { a.addEventListener('click', function () { close(false); }); });

		document.addEventListener('keydown', function (e) {
			if (!isOpen) return;
			if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
			if (e.key !== 'Tab') return;
			// Keep focus between the Close button and the menu links.
			var ring = [btn].concat(links);
			var i = ring.indexOf(document.activeElement);
			var next = e.shiftKey ? (i <= 0 ? ring.length - 1 : i - 1) : (i === ring.length - 1 ? 0 : i + 1);
			e.preventDefault();
			ring[next].focus();
		});
	}

	/* ------------------------------------------------------------- Form */

	function setupForm() {
		var form = document.querySelector('[data-form]');
		if (!form) return;
		var status = form.querySelector('[data-form-status]');
		var checks = [
			{ el: form.elements.name, test: function (v) { return v.trim().length > 1; }, msg: 'Please enter your name.' },
			{ el: form.elements.email, test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: 'Please enter an email address like name@example.com.' },
			{ el: form.elements.consent, test: function (v, el) { return el.checked; }, msg: 'Please tick the box so we can reply to you.' }
		];

		function show(check, ok) {
			var err = document.getElementById(check.el.id + '-error');
			check.el.setAttribute('aria-invalid', ok ? 'false' : 'true');
			err.textContent = ok ? '' : check.msg;
			err.hidden = ok;
		}

		checks.forEach(function (c) {
			var evt = c.el.type === 'checkbox' ? 'change' : 'blur';
			c.el.addEventListener(evt, function () {
				if (c.el.getAttribute('aria-invalid') === 'true' || c.el.value) show(c, c.test(c.el.value, c.el));
			});
		});

		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var firstBad = null;
			checks.forEach(function (c) {
				var ok = c.test(c.el.value, c.el);
				show(c, ok);
				if (!ok && !firstBad) firstBad = c.el;
			});
			if (firstBad) {
				status.textContent = '';
				firstBad.focus();
				return;
			}
			var first = form.elements.name.value.trim().split(/\s+/)[0];
			status.textContent = 'Thanks, ' + first + '. Your enquiry is ready. We will reply by email or WhatsApp. (Draft page: nothing was sent.)';
			status.focus();
			form.reset();
			checks.forEach(function (c) { c.el.removeAttribute('aria-invalid'); });
		});
	}

	/* ----------------------------------------------------- Draft notice */

	function setupDraftNotice() {
		var note = document.querySelector('[data-draft]');
		var btn = note && note.querySelector('[data-draft-close]');
		if (btn) btn.addEventListener('click', function () { note.hidden = true; });
	}
})();
