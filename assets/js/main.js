/**
 * Butterfly Journeys: motion layer ("Metamorphosis").
 * Progressive enhancement: the page is complete without this file.
 * Signature move: images open through a butterfly-shaped aperture (FOLDED → WINGS → FULL).
 */
(function () {
	'use strict';

	var root = document.documentElement;
	var gsap = window.gsap;
	var ScrollTrigger = window.ScrollTrigger;

	// Behaviour that must work regardless of motion.
	setupInterestLinks();
	focusFormStatus();

	if (!gsap || !ScrollTrigger) {
		root.classList.remove('js');
		return;
	}
	gsap.registerPlugin(ScrollTrigger);
	ScrollTrigger.config({ ignoreMobileResize: true });
	root.classList.add('motion-ready');

	var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
	var motionOK = function () { return !reduceQuery.matches; };

	// 8-point polygons that share a vertex order so GSAP can morph between them.
	var FOLDED = 'polygon(50% 20%, 50% 0%, 50% 20%, 50% 50%, 50% 80%, 50% 100%, 50% 80%, 50% 50%)';
	var WINGS = 'polygon(6% 4%, 50% 26%, 94% 4%, 82% 50%, 94% 96%, 50% 74%, 6% 96%, 18% 50%)';
	var FULL = 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)';
	var SMALL_WINGS = scalePolygon(WINGS, 0.3);

	function scalePolygon(poly, s) {
		return poly.replace(/([\d.]+)% ([\d.]+)%/g, function (_, x, y) {
			return (50 + (x - 50) * s).toFixed(2) + '% ' + (50 + (y - 50) * s).toFixed(2) + '%';
		});
	}

	/** Timeline that opens an element through the butterfly aperture. */
	function butterfly(el, opts) {
		var tl = gsap.timeline(opts || {});
		tl.fromTo(el, { clipPath: FOLDED }, { clipPath: WINGS, duration: 0.45, ease: 'power2.in' })
			.to(el, { clipPath: FULL, duration: 0.55, ease: 'power3.out' });
		return tl;
	}

	var header = document.querySelector('[data-header]');
	var menuState = { open: false };

	setupMenu();
	setupHeader();

	var mm = gsap.matchMedia();

	// The intro plays once, outside the revertible context, so a breakpoint change never re-hides the hero.
	if (motionOK()) heroIntro();

	// Scroll choreography is built after load, when the browser is idle, so it never competes with first paint.
	// One context, created in document order, so every pin measures the pins above it.
	whenIdle(function () { mm.add({
		desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
		mobile: '(max-width: 899.98px) and (prefers-reduced-motion: no-preference)'
	}, function (ctx) {
		var desktop = ctx.conditions.desktop;
		heroScroll();
		manifesto();
		var undo = desktop ? chaptersHorizontal() : chaptersVertical();
		metamorph();
		if (desktop) journeysFloat();
		journalParallax(desktop);
		enquire();
		footerWord();
		logoFlutter();
		return undo;
	}); });

	function whenIdle(fn) {
		var run = function () { ('requestIdleCallback' in window) ? window.requestIdleCallback(fn, { timeout: 700 }) : setTimeout(fn, 120); };
		if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
	}


	/* ------------------------------------------------------------------ Hero */

	function heroIntro() {
				var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
		// Ink shutters open outward from the spine. The photo is painted underneath from the first frame (good LCP).
		tl.to('.hero__shutter > span', { scaleX: 0, duration: 1.5, ease: 'expo.inOut' }, 0.05)
			.set('.hero__shutter', { display: 'none' })
			.fromTo('.hero__wing img', { scale: 1.18 }, { scale: 1, duration: 2.2 }, 0)
			.fromTo('.hero__wing-shade', { opacity: 0.55 }, { opacity: 0, duration: 1.6 }, 0.1)
			.fromTo('.hero__title .line > span', { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.45)
			.fromTo(['.hero__eyebrow', '.hero__meta', '.hero__credit'], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
	}

	function heroScroll() {
		var hero = document.querySelector('[data-hero]');
		if (!hero) return;
		var wings = hero.querySelectorAll('.hero__wing');
		var tl = gsap.timeline({
			scrollTrigger: { trigger: hero, start: 'top top', end: '+=120%', pin: true, scrub: 0.6, anticipatePin: 1 }
		});
		// The wings fold back on the spine, like a butterfly closing.
		tl.to(wings[0], { rotationY: -90, ease: 'power2.in', duration: 1 }, 0)
			.to(wings[1], { rotationY: 90, ease: 'power2.in', duration: 1 }, 0)
			.to('.hero__wing-shade', { opacity: 0.85, ease: 'power1.in', duration: 1 }, 0)
			.to('[data-hero-content]', { yPercent: -18, opacity: 0, ease: 'power1.in', duration: 0.55 }, 0)
			.to('.hero__veil', { opacity: 0, duration: 0.5 }, 0.2)
			.fromTo('.hero__beneath', { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.55)
			.fromTo('.hero__mark .mark__wing--l', { rotationY: 70 }, { rotationY: 0, duration: 0.45 }, 0.55)
			.fromTo('.hero__mark .mark__wing--r', { rotationY: -70 }, { rotationY: 0, duration: 0.45 }, 0.55);
	}

	/* ------------------------------------------------------------- Manifesto */

	function manifesto() {
		var el = document.querySelector('[data-words]');
		if (!el) return;
		if (!el.dataset.split) { splitWords(el); el.dataset.split = '1'; }
		gsap.fromTo(el.querySelectorAll('.w'), { opacity: function (i, w) { return w.closest('em') ? 0.6 : 0.38; } }, {
			opacity: 1, ease: 'none', stagger: 0.08,
			scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true }
		});
	}

	/** Wrap each word in a span, preserving inline elements like <em>. */
	function splitWords(node) {
		Array.prototype.slice.call(node.childNodes).forEach(function (child) {
			if (child.nodeType === 3) {
				var frag = document.createDocumentFragment();
				child.textContent.split(/(\s+)/).forEach(function (part) {
					if (!part) return;
					if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
					var s = document.createElement('span');
					s.className = 'w';
					s.textContent = part;
					frag.appendChild(s);
				});
				child.replaceWith(frag);
			} else if (child.nodeType === 1) {
				splitWords(child);
			}
		});
	}

	/* -------------------------------------------------------------- Chapters */

	function chaptersHorizontal() {
		var section = document.querySelector('[data-chapters]');
		if (!section) return;
		var pin = section.querySelector('[data-chapters-pin]');
		var track = section.querySelector('[data-chapters-track]');
		var bar = section.querySelector('[data-chapters-bar]');
		var chapters = gsap.utils.toArray('[data-chapter]', section);
		section.classList.add('is-horizontal');

		var distance = function () { return (chapters.length - 1) * window.innerWidth; };
		var voyage = gsap.to(track, {
			x: function () { return -distance(); },
			ease: 'none',
			scrollTrigger: {
				trigger: pin, start: 'top top', end: function () { return '+=' + distance(); },
				pin: true, scrub: 0.7, invalidateOnRefresh: true,
				onUpdate: function (self) { gsap.set(bar, { scaleX: self.progress }); }
			}
		});

		chapters.forEach(function (ch, i) {
			var mask = ch.querySelector('[data-butterfly]');
			var img = ch.querySelector('img');
			var parts = ch.querySelectorAll('.chapter__name > span');
			var meta = ch.querySelectorAll('.chapter__num, .chapter__region, .chapter__body, .credit');

			if (i === 0) {
				butterfly(mask, { scrollTrigger: { trigger: pin, start: 'top 85%', end: 'top 10%', scrub: true } });
				gsap.from(parts, { xPercent: 30, opacity: 0, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: pin, start: 'top 70%', end: 'top 5%', scrub: true } });
			} else {
				butterfly(mask, { scrollTrigger: { trigger: ch, containerAnimation: voyage, start: 'left 88%', end: 'left 18%', scrub: true } });
				gsap.from(parts, {
					xPercent: function (k) { return k % 2 ? 45 : 25; }, opacity: 0, ease: 'none', stagger: 0.1,
					scrollTrigger: { trigger: ch, containerAnimation: voyage, start: 'left 75%', end: 'left 10%', scrub: true }
				});
			}
			gsap.from(meta, {
				opacity: 0, y: 24, stagger: 0.06, duration: 0.8, ease: 'power3.out',
				scrollTrigger: i === 0
					? { trigger: pin, start: 'top 40%', toggleActions: 'play none none reverse' }
					: { trigger: ch, containerAnimation: voyage, start: 'left 45%', toggleActions: 'play none none reverse' }
			});
			// Drift the photograph inside its frame against the voyage.
			gsap.fromTo(img, { xPercent: -5 }, {
				xPercent: 5, ease: 'none',
				scrollTrigger: { trigger: ch, containerAnimation: voyage, start: 'left right', end: 'right left', scrub: true }
			});
		});

		return function () { section.classList.remove('is-horizontal'); };
	}

	function chaptersVertical() {
		gsap.utils.toArray('[data-chapter]').forEach(function (ch) {
			var mask = ch.querySelector('[data-butterfly]');
			butterfly(mask, { scrollTrigger: { trigger: ch, start: 'top 88%', end: 'top 30%', scrub: true } });
			gsap.from(ch.querySelectorAll('.chapter__name > span'), {
				xPercent: function (k) { return k % 2 ? 20 : -12; }, opacity: 0, ease: 'none',
				scrollTrigger: { trigger: ch.querySelector('.chapter__name'), start: 'top 95%', end: 'top 60%', scrub: true }
			});
		});
	}

	/* ---------------------------------------------------------- Metamorphosis */

	function metamorph() {
		var section = document.querySelector('[data-metamorph]');
		if (!section) return;
		var media = section.querySelector('[data-metamorph-media]');
		var img = media.querySelector('img');
		var tl = gsap.timeline({
			scrollTrigger: { trigger: section, start: 'top top', end: '+=170%', pin: true, scrub: 0.6, anticipatePin: 1 }
		});
		gsap.set(media, { clipPath: SMALL_WINGS });
		// A slow wing-beat while the aperture is small, so it reads as a living butterfly.
		var beat = gsap.to(media, { scaleX: 0.86, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 50%', paused: true });
		ScrollTrigger.create({
			trigger: section, start: 'top 90%', end: 'top top',
			onToggle: function (self) { if (self.isActive) beat.play(); else { beat.pause(); gsap.to(media, { scaleX: 1, duration: 0.4 }); } }
		});

		tl.to(media, { clipPath: WINGS, duration: 0.35, ease: 'power1.inOut' }, 0)
			.to(media, { clipPath: FULL, duration: 0.45, ease: 'power2.inOut' }, 0.35)
			.fromTo(img, { scale: 1.5 }, { scale: 1, duration: 0.8, ease: 'power2.out' }, 0)
			.to('[data-wl]', { xPercent: -70, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.05)
			.to('[data-wr]', { xPercent: 70, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.05)
			.fromTo('[data-metamorph-after] > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.25, ease: 'power2.out' }, 0.7);
	}

	/* --------------------------------------------------------------- Journeys */

	function journeysFloat() {
		if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
		var section = document.querySelector('[data-journeys]');
		var float = section && section.querySelector('[data-float]');
		if (!float) return;
		var pics = gsap.utils.toArray('.journeys__pic', float);
		var links = gsap.utils.toArray('.journey a', section);
		var xTo = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3' });
		var yTo = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3' });
		var rTo = gsap.quickTo(float, 'rotation', { duration: 0.9, ease: 'power3' });
		var current = null;
		var lastX = 0;

		function show(key) {
			if (key === current) return;
			current = key;
			gsap.to(float, { autoAlpha: 1, duration: 0.3, overwrite: 'auto' });
			pics.forEach(function (p) {
				gsap.killTweensOf(p);
				if (p.dataset.key === key) {
					gsap.set(p, { zIndex: 2 });
					butterfly(p).duration(0.75);
				} else {
					gsap.set(p, { zIndex: 1 });
					gsap.to(p, { clipPath: FOLDED, duration: 0.5, ease: 'power2.in' });
				}
			});
		}
		function hide() {
			current = null;
			gsap.to(float, { autoAlpha: 0, duration: 0.35 });
			pics.forEach(function (p) { gsap.to(p, { clipPath: FOLDED, duration: 0.4 }); });
		}
		function move(x, y) {
			xTo(x + 28);
			yTo(y - float.offsetHeight / 2);
			rTo(gsap.utils.clamp(-8, 8, (x - lastX) * 0.4));
			lastX = x;
		}

		links.forEach(function (a) {
			a.addEventListener('pointerenter', function () { show(a.dataset.preview); });
			a.addEventListener('focus', function () {
				var r = a.getBoundingClientRect();
				move(r.right - float.offsetWidth - 180, r.top + r.height / 2);
				show(a.dataset.preview);
			});
			a.addEventListener('blur', hide);
		});
		section.querySelector('.journeys__list').addEventListener('pointerleave', hide);
		section.addEventListener('pointermove', function (e) { move(e.clientX, e.clientY); });
		window.addEventListener('scroll', function () { if (current) hide(); }, { passive: true });
	}

	/* ---------------------------------------------------------------- Journal */

	function journalParallax(desktop) {
		var section = document.querySelector('[data-journal]');
		if (!section) return;
		gsap.utils.toArray('.journal__fig', section).forEach(function (fig) {
			var frame = fig.querySelector('[data-butterfly]');
			butterfly(frame, { scrollTrigger: { trigger: fig, start: 'top 92%', end: 'top 40%', scrub: true } });
			if (desktop) {
				var speed = parseFloat(fig.dataset.speed) || 0;
				gsap.fromTo(fig, { yPercent: speed * 12 }, {
					yPercent: -speed * 12, ease: 'none',
					scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true }
				});
			}
		});
		gsap.from(section.querySelectorAll('.journal__title > span'), {
			yPercent: 60, opacity: 0, stagger: 0.12, ease: 'none',
			scrollTrigger: { trigger: section.querySelector('.journal__title'), start: 'top 90%', end: 'center 55%', scrub: true }
		});
	}

	/* ---------------------------------------------------------------- Enquire */

	function enquire() {
		var section = document.querySelector('[data-enquire]');
		if (!section) return;
		gsap.fromTo('[data-enquire-media]', { clipPath: 'inset(16% 24% 16% 24%)' }, {
			clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
			scrollTrigger: { trigger: section, start: 'top 95%', end: 'top 5%', scrub: true }
		});
		gsap.fromTo('[data-enquire-media] img', { scale: 1.3 }, {
			scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: true }
		});
		gsap.from('.enquire__title .line > span', {
			yPercent: 105, duration: 1.2, stagger: 0.12, ease: 'expo.out',
			scrollTrigger: { trigger: '.enquire__title', start: 'top 82%', toggleActions: 'play none none reverse' }
		});
		gsap.from('.enquire__form', {
			y: 60, opacity: 0, duration: 1.1, ease: 'expo.out',
			scrollTrigger: { trigger: '.enquire__form', start: 'top 88%', toggleActions: 'play none none reverse' }
		});
	}

	function footerWord() {
		gsap.from('.site-footer__word > span', {
			yPercent: 70, opacity: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out',
			scrollTrigger: { trigger: '.site-footer', start: 'top 85%', toggleActions: 'play none none reverse' }
		});
	}

	/** Logo wings beat with scroll velocity. */
	function logoFlutter() {
		var l = document.querySelector('.brand__mark .mark__wing--l');
		var r = document.querySelector('.brand__mark .mark__wing--r');
		if (!l || !r) return;
		var lTo = gsap.quickTo(l, 'scaleX', { duration: 0.35, ease: 'power3' });
		var rTo = gsap.quickTo(r, 'scaleX', { duration: 0.35, ease: 'power3' });
		var settle;
		ScrollTrigger.create({
			start: 0, end: 'max',
			onUpdate: function (self) {
				var v = Math.min(Math.abs(self.getVelocity()) / 2600, 1);
				lTo(1 - v * 0.6); rTo(1 - v * 0.6);
				clearTimeout(settle);
				settle = setTimeout(function () { lTo(1); rTo(1); }, 140);
			}
		});
	}

	/* ------------------------------------------------- Header & menu (always) */

	function setupHeader() {
		if (!header) return;
		ScrollTrigger.create({
			start: 0, end: 'max',
			onUpdate: function (self) {
				var hide = self.direction === 1 && self.scroll() > window.innerHeight * 0.6 && !menuState.open;
				header.classList.toggle('is-hidden', hide);
			}
		});
		header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
	}

	function setupMenu() {
		var btn = document.querySelector('[data-menu-toggle]');
		var menu = document.querySelector('[data-menu]');
		if (!btn || !menu) return;
		var label = btn.querySelector('[data-menu-label]');
		var links = Array.prototype.slice.call(menu.querySelectorAll('.site-menu__list a'));
		var wings = menu.querySelectorAll('.site-menu__wing');
		var texts = menu.querySelectorAll('.site-menu__text > span');
		var pics = gsap.utils.toArray('.site-menu__pic', menu);
		var inertEls = [document.getElementById('main'), document.querySelector('.site-footer'), document.querySelector('.proto-flag')];
		var tl = null;
		var currentPic = null;

		function setInert(on) { inertEls.forEach(function (el) { if (el) el.inert = on; }); }

		function preview(key) {
			if (!motionOK() || key === currentPic) return;
			currentPic = key;
			pics.forEach(function (p) {
				gsap.killTweensOf(p);
				if (p.dataset.key === key) { gsap.set(p, { zIndex: 2 }); butterfly(p).duration(0.8); }
				else { gsap.set(p, { zIndex: 1 }); gsap.to(p, { clipPath: FOLDED, duration: 0.5, ease: 'power2.in' }); }
			});
		}

		function open() {
			menuState.open = true;
			menu.hidden = false;
			btn.setAttribute('aria-expanded', 'true');
			label.textContent = 'Close';
			header.classList.remove('is-hidden');
			root.style.overflow = 'hidden';
			setInert(true);
			if (motionOK()) {
				tl = gsap.timeline();
				tl.fromTo(wings, { scaleX: 0 }, { scaleX: 1, duration: 0.75, ease: 'expo.inOut' })
					.fromTo(texts, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, 0.38)
					.fromTo('.site-menu__idx, .site-menu__foot', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.6);
				preview(links[0].dataset.preview);
			}
			links[0].focus({ preventScroll: true });
		}

		function close(returnFocus, after) {
			var finish = function () {
				menu.hidden = true;
				menuState.open = false;
				currentPic = null;
				root.style.overflow = '';
				setInert(false);
				if (returnFocus) btn.focus({ preventScroll: true });
				if (after) after();
			};
			btn.setAttribute('aria-expanded', 'false');
			label.textContent = 'Menu';
			if (motionOK() && tl) {
				gsap.timeline({ onComplete: finish })
					.to(texts, { yPercent: -110, duration: 0.45, stagger: 0.03, ease: 'power2.in' })
					.to('.site-menu__idx, .site-menu__foot, .site-menu__pic', { opacity: 0, duration: 0.3 }, 0)
					.to(wings, { scaleX: 0, duration: 0.6, ease: 'expo.inOut' }, 0.2)
					.set('.site-menu__pic', { opacity: 1 });
			} else {
				finish();
			}
		}

		btn.addEventListener('click', function () { menuState.open ? close(true) : open(); });

		links.forEach(function (a) {
			a.addEventListener('pointerenter', function () { preview(a.dataset.preview); });
			a.addEventListener('focus', function () { preview(a.dataset.preview); });
			a.addEventListener('click', function (e) {
				var target = document.querySelector(a.getAttribute('href'));
				if (!target) return;
				e.preventDefault();
				close(false, function () {
					target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto' });
					target.setAttribute('tabindex', '-1');
					target.focus({ preventScroll: true });
				});
			});
		});

		document.addEventListener('keydown', function (e) {
			if (!menuState.open) return;
			if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
			if (e.key !== 'Tab') return;
			var focusables = [btn].concat(links);
			var idx = focusables.indexOf(document.activeElement);
			var next = e.shiftKey ? idx - 1 : idx + 1;
			if (next < 0) next = focusables.length - 1;
			if (next >= focusables.length || idx === -1) next = idx === -1 ? 0 : 0;
			e.preventDefault();
			focusables[next].focus();
		});
	}

	/* ----------------------------------------------- Form helpers (no motion) */

	function setupInterestLinks() {
		var select = document.getElementById('bj-interest');
		if (!select) return;
		document.querySelectorAll('[data-interest]').forEach(function (a) {
			a.addEventListener('click', function () { select.value = a.dataset.interest; });
		});
	}

	function focusFormStatus() {
		var status = document.querySelector('[data-form-status]');
		if (status) setTimeout(function () { status.focus({ preventScroll: true }); }, 400);
	}
})();
