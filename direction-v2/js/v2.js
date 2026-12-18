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
	setupFaq();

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

	// Pin heads are flat HTML, placed over the 3D diagram by projecting an anchor in the plane to the screen.
	var mapEl = document.querySelector('[data-map]');
	var anchors = mapEl ? gsap.utils.toArray(mapEl.querySelectorAll('.map__anchor')) : [];
	var heads = mapEl ? gsap.utils.toArray(mapEl.querySelectorAll('[data-head]')) : [];
	function placeHeads() {
		if (!mapEl) return;
		var m = mapEl.getBoundingClientRect();
		for (var i = 0; i < anchors.length; i++) {
			var r = anchors[i].getBoundingClientRect();
			heads[i].style.setProperty('--hx', (r.left + r.width / 2 - m.left).toFixed(1) + 'px');
			heads[i].style.setProperty('--hy', (r.top + r.height / 2 - m.top).toFixed(1) + 'px');
		}
		mapEl.classList.add('map--placed');
	}
	placeHeads();
	window.addEventListener('resize', placeHeads);
	window.addEventListener('load', placeHeads);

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


	/* A day in Cape Town: the section pins, a tilted diagram of the Peninsula flies from stop to stop,
	   and each stop's photograph opens through the wings behind it. */
	mm.add('(prefers-reduced-motion: no-preference)', function () {
		var sec = document.querySelector('[data-itin]');
		if (!sec) return;
		var stops = gsap.utils.toArray(sec.querySelectorAll('[data-stop]'));
		var plane = sec.querySelector('[data-plane]');
		var pinEls = gsap.utils.toArray(sec.querySelectorAll('[data-pin]'));
		var route = sec.querySelector('[data-route]');
		var dot = sec.querySelector('[data-traveller]');
		var len = route.getTotalLength();

		// Where each pin sits along the route, as a 0 to 1 fraction.
		var frac = pinEls.map(function (pin) {
			var x = +pin.dataset.px, y = +pin.dataset.py, best = 0, bd = 1e9;
			for (var i = 0; i <= 300; i++) {
				var pt = route.getPointAtLength(len * i / 300);
				var d = (pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y);
				if (d < bd) { bd = d; best = i / 300; }
			}
			return best;
		});

		// Camera: tilt, turn, zoom and where on the plane to look. tx/ty are percentages of the plane.
		var V = [
			{ rx: 50, rz: -12, s: 1.2, tx: 6, ty: 3 },
			{ rx: 58, rz: -20, s: 2.4, tx: 9.4, ty: 20.7 },
			{ rx: 60, rz: 12, s: 2.5, tx: 10, ty: 15 },
			{ rx: 58, rz: -16, s: 2.4, tx: 10.6, ty: 1.3 },
			{ rx: 56, rz: 14, s: 2.5, tx: 5.6, ty: -27 }
		];
		// The pins stand 46 units above the plane, which lifts them up the screen. Look slightly lower to compensate,
		// and zoom less on a phone, where the map pane is short.
		sec.classList.add('itin--pinned');
		var H = mapEl.clientHeight || 600, small = window.innerWidth < 768;
		V.forEach(function (v, i) {
			if (i === 0) return;
			v.ty += 0.8 * 100 * 46 * Math.tan(v.rx * Math.PI / 180) / H;
			if (small) v.s *= 0.72;
		});
		var vars = function (v) { return { '--rx': v.rx, '--rz': v.rz, '--s': v.s, '--tx': v.tx, '--ty': v.ty }; };
		var cam = function (tl, from, to, at, dur) {
			tl.fromTo(plane, vars(V[from]), Object.assign(vars(V[to]), { duration: dur, ease: 'power2.inOut', immediateRender: false }), at);
		};

		gsap.set(plane, vars(V[0]));
		gsap.set(stops.slice(1), { clipPath: FOLDED });
		stops.slice(1).forEach(function (st) {
			gsap.set(st.querySelector('.stop__media img, .stop__media svg'), { scale: 1.15 });
			gsap.set(st.querySelectorAll('[data-body] > *'), { opacity: 0, y: 28 });
		});
		gsap.set(route, { strokeDashoffset: 1 });
		var pt0 = route.getPointAtLength(0);
		dot.setAttribute('cx', pt0.x); dot.setAttribute('cy', pt0.y);
		var trav = { v: 0 };
		var place = function () { var p = route.getPointAtLength(trav.v * len); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); };

		var tl = gsap.timeline({
			defaults: { ease: 'none' },
			scrollTrigger: { trigger: sec, start: 'top top', end: '+=460%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
				onToggle: function (self) { if (self.isActive) gsap.ticker.add(placeHeads); else gsap.ticker.remove(placeHeads); } }
		});

		// Stop 1: the camera drops from the overview onto Lion's Head.
		cam(tl, 0, 1, 0.1, 1.2);
		tl.to([pinEls[0], heads[0]], { '--seen': 1, '--cur': 1, duration: 0.5, ease: 'power2.out' }, 0.9)
			.to(sec.querySelector('.stop__media img, .stop__media svg'), { scale: 1.06, duration: 1.8 }, 0);

		// Stops 2 to 4: the route draws, the traveller runs it, the camera follows, the next photo opens.
		for (var i = 1; i < stops.length; i++) {
			(function (i) {
				var t = 1.8 + (i - 1) * 2.5;
				var prev = stops[i - 1], st = stops[i];
				cam(tl, i, i + 1, t, 1.5);
				tl.to(route, { strokeDashoffset: 1 - frac[i], duration: 1.5, ease: 'power2.inOut' }, t)
					.to(trav, { v: frac[i], duration: 1.5, ease: 'power2.inOut', onUpdate: place }, t)
					.to([pinEls[i - 1], heads[i - 1]], { '--cur': 0, duration: 0.4, ease: 'power2.out' }, t)
					.to(prev.querySelectorAll('[data-body] > *'), { opacity: 0, y: -22, duration: 0.5, stagger: 0.05, ease: 'power2.in' }, t)
					.fromTo(st, { clipPath: FOLDED }, { clipPath: WINGS, duration: 0.5, ease: 'power2.in', immediateRender: false }, t + 0.2)
					.to(st, { clipPath: FULL, duration: 0.7, ease: 'power2.out' }, t + 0.7)
					.to(st.querySelector('.stop__media img, .stop__media svg'), { scale: 1, duration: 1.8 }, t + 0.2)
					.to(st.querySelectorAll('[data-body] > *'), { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, t + 1.2)
					.to([pinEls[i], heads[i]], { '--seen': 1, '--cur': 1, duration: 0.5, ease: 'power2.out' }, t + 1.2);
			})(i);
		}
		tl.to({}, { duration: 0.8 });

		// Pointer parallax: a small extra tilt on mice and trackpads.
		var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		var onMove = null;
		if (finePointer) {
			var qx = gsap.quickTo(plane, '--px', { duration: 0.9, ease: 'power3.out' });
			var qy = gsap.quickTo(plane, '--py', { duration: 0.9, ease: 'power3.out' });
			onMove = function (e) {
				var r = sec.getBoundingClientRect();
				qx(((e.clientX - r.left) / r.width - 0.5) * 6);
				qy(((e.clientY - r.top) / r.height - 0.5) * -4);
			};
			sec.addEventListener('pointermove', onMove);
		}

		return function () {
			sec.classList.remove('itin--pinned');
			gsap.ticker.remove(placeHeads);
			if (onMove) sec.removeEventListener('pointermove', onMove);
		};
	});

	/* Choose your pace, wide screens: the section pins and the cards pan sideways, turning toward the centre like a coverflow. */
	mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
		var sec = document.querySelector('[data-exp]');
		var track = sec && sec.querySelector('[data-track]');
		if (!track) return;
		var cards = gsap.utils.toArray(track.querySelectorAll('[data-trip]'));
		var imgs = cards.map(function (c) { return c.querySelector('.trip__media svg'); });
		var dist = 0;
		sec.classList.add('exp--pan');
		gsap.set(cards, { transformPerspective: 1300 });

		function measure() {
			var vw = window.innerWidth;
			cards.forEach(function (c) { c._cx = c.offsetLeft + c.offsetWidth / 2; });
			dist = Math.max(0, track.scrollWidth - vw);
			return dist;
		}
		function tilt() {
			var x = gsap.getProperty(track, 'x') || 0, vw = window.innerWidth;
			cards.forEach(function (c, i) {
				var d = Math.max(-1.3, Math.min(1.3, (c._cx + x - vw / 2) / (vw / 2)));
				var a = Math.abs(d);
				gsap.set(c, { rotationY: d * -20, z: -a * 130, scale: 1 - a * 0.05 });
				gsap.set(imgs[i], { x: d * -34 });
			});
		}
		measure();
		gsap.to(track, {
			x: function () { return -measure(); }, ease: 'none',
			scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + Math.round(measure() * 1.6); }, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: tilt, onRefresh: tilt }
		});
		tilt();

		return function () {
			sec.classList.remove('exp--pan');
			gsap.set(cards, { clearProps: 'all' });
			gsap.set(imgs, { clearProps: 'all' });
			gsap.set(track, { clearProps: 'all' });
		};
	});

	/* Choose your pace, phones: cards stack, each one settling back as the next slides over it. */
	mm.add('(max-width: 899.98px) and (prefers-reduced-motion: no-preference)', function () {
		var cards = gsap.utils.toArray('[data-trip]');
		cards.forEach(function (card, i) {
			var next = cards[i + 1];
			if (!next) return;
			gsap.to(card, {
				scale: 0.94, ease: 'none',
				scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true }
			});
		});
		return function () { gsap.set(cards, { clearProps: 'transform' }); };
	});

	/* Why us, reviews, FAQ: headings rise through their line masks once, as each section arrives. */
	mm.add('(prefers-reduced-motion: no-preference)', function () {
		[['[data-why]', '.why__title .line > span'], ['[data-rev]', '.rev__head .line > span'], ['[data-faq]', '.faq__head .line > span']].forEach(function (p) {
			var sec = document.querySelector(p[0]);
			if (!sec) return;
			var lines = sec.querySelectorAll(p[1]);
			gsap.set(lines, { yPercent: 105 });
			ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: function () {
				gsap.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' });
			} });
		});
		var slots = document.querySelectorAll('.rev__slot');
		var copy = document.querySelector('.why__copy');
		gsap.set(slots, { y: 36, opacity: 0 });
		ScrollTrigger.create({ trigger: '.rev__slots', start: 'top 80%', once: true, onEnter: function () {
			gsap.to(slots, { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out' });
		} });
		if (copy) {
			gsap.set(copy, { y: 24, opacity: 0 });
			ScrollTrigger.create({ trigger: copy, start: 'top 90%', once: true, onEnter: function () {
				gsap.to(copy, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' });
			} });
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

	/* -------------------------------------------------------------- FAQ */

	function setupFaq() {
		var sec = document.querySelector('[data-faq]');
		if (!sec) return;
		sec.classList.add('faq--js');
		sec.querySelectorAll('[data-faq-item]').forEach(function (item) {
			var btn = item.querySelector('[data-faq-btn]');
			btn.addEventListener('click', function () {
				var open = !item.classList.contains('is-open');
				item.classList.toggle('is-open', open);
				btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
		});
	}

	/* ----------------------------------------------------- Draft notice */

	function setupDraftNotice() {
		var note = document.querySelector('[data-draft]');
		var btn = note && note.querySelector('[data-draft-close]');
		if (btn) btn.addEventListener('click', function () { note.hidden = true; });
	}
})();
