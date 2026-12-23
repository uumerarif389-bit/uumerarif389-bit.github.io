(function () {
  var d = document;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. FIREBASE CONFIG (Your live Spark Plan project)
  // =========================================================================
  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBZHO-rNL8auwnpB345sn1MBzEHQzw0UZg',
    authDomain: 'umer-portfolio-21ae0.firebaseapp.com',
    projectId: 'umer-portfolio-21ae0',
    storageBucket: 'umer-portfolio-21ae0.firebasestorage.app',
    messagingSenderId: '1002028596742',
    appId: '1:1002028596742:web:2da826a960f1f4ce160d87',
    measurementId: 'G-097JTGWSRS'
  };

  var firebaseReady = false;
  var auth = null;
  var db = null;
  var ADMIN_DOC = null;
  var currentUser = null;

  var isFirebaseConfigured =
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.apiKey !== 'YOUR_FIREBASE_API_KEY' &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.projectId !== 'YOUR_PROJECT_ID';

  // =========================================================================
  // 2. DEFAULT PORTFOLIO DATA
  // =========================================================================
  var DEFAULT_DATA = {
    name: 'Muhammad Umer',
    brand: 'umer.dev',
    age: 17,
    roleTitle: 'Freelance Full-Stack Developer',
    statusText: 'Available for freelance projects',
    yearsCoding: 3,
    yearsSuffix: '+',
    educationVal: '12th',
    educationLabel: 'Intermediate Pass',
    heroSub: '17-year-old full-stack developer with 3+ years of hands-on experience designing and shipping complete web applications from UI to database.',
    aboutP1: 'I’m Muhammad Umer, a 17-year-old freelance full-stack web developer (12th pass) with 3 years of experience crafting end-to-end web products—covering responsive interfaces, backend APIs, databases, and cloud deployment.',
    aboutP2: 'Right now, I’m building a full-scale e-commerce platform with clean architecture, smooth interactions, and fast performance ahead of its public launch.',
    email: 'uumerarif913@gmail.com',
    phone: '',
    githubUser: 'uumerarif389-bit',
    githubUrl: 'https://github.com/uumerarif389-bit',
    linkedinUrl: '',
    updatedAt: '',
    typingWords: [
      'end-to-end web apps',
      'responsive frontends',
      'scalable backends & APIs',
      'modern full-stack products'
    ],
    skills: [
      { name: 'React', cat: 'frontend' },
      { name: 'Vite', cat: 'frontend' },
      { name: 'Tailwind CSS', cat: 'frontend' },
      { name: 'JavaScript (ES6+)', cat: 'frontend' },
      { name: 'HTML5 & CSS3', cat: 'frontend' },
      { name: 'Bootstrap', cat: 'frontend' },
      { name: 'Node.js', cat: 'backend' },
      { name: 'Express.js', cat: 'backend' },
      { name: 'MongoDB', cat: 'backend' },
      { name: 'Mongoose', cat: 'backend' },
      { name: 'REST APIs', cat: 'backend' },
      { name: 'Git & GitHub', cat: 'tools' },
      { name: 'Postman', cat: 'tools' },
      { name: 'Vercel / Render', cat: 'tools' }
    ],
    timeline: [
      {
        year: '2026 — Present',
        title: 'Freelance Full-Stack Developer',
        desc: 'Architecting and building a full-stack e-commerce platform end to end—covering storefront UI, authentication, cart workflows, REST APIs, and database design.'
      },
      {
        year: '2025',
        title: '12th Pass (Intermediate) & Full-Stack Apps',
        desc: 'Completed Intermediate education while delivering modular CRUD dashboards, API integrations, and responsive web applications.'
      },
      {
        year: '2023',
        title: 'Started Web Development',
        desc: 'Began coding with HTML5, CSS3, and JavaScript, expanding quickly into modern frontend frameworks, backend servers, and databases.'
      }
    ],
    projects: [
      {
        cat: 'In Progress',
        wip: true,
        previewType: 'shop',
        title: 'E-Commerce Platform',
        short: 'Full-stack e-commerce platform in active development—featuring responsive storefront, cart, wishlist, and admin panel.',
        details: 'Built end to end with React, Vite, and Tailwind CSS on the frontend and Node.js, Express, and MongoDB on the backend. Live preview link will be connected once deployment goes live.',
        tags: ['React', 'Tailwind CSS', 'Node.js', 'MongoDB'],
        liveUrl: '',
        repoUrl: 'https://github.com/uumerarif389-bit'
      },
      {
        cat: 'Web App',
        wip: false,
        previewType: 'bars',
        title: 'Management Dashboard',
        short: 'Full CRUD management application for students and products with modular dashboards and REST API integration.',
        details: 'Developed with React, React Router, Axios, and Bootstrap connected to an Express REST API for creating, reading, and updating records seamlessly.',
        tags: ['React', 'Axios', 'Bootstrap', 'REST API'],
        liveUrl: '',
        repoUrl: 'https://github.com/uumerarif389-bit'
      }
    ]
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  var siteData = clone(DEFAULT_DATA);
  var draftData = clone(DEFAULT_DATA);
  var isDirty = false;
  var activeSkillAdminFilter = 'all';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    return 'https://' + s;
  }

  function markDirty(state) {
    isDirty = state !== false;
    var badge = d.getElementById('admDirtyBadge');
    if (badge) badge.style.display = isDirty ? 'inline-flex' : 'none';
  }

  // =========================================================================
  // 3. PRELOADER, TOAST & COPY HELPERS
  // =========================================================================
  window.addEventListener('load', function () {
    setTimeout(function () {
      var loader = d.getElementById('loader');
      if (loader) loader.classList.add('done');
      d.body.classList.add('ready');
    }, reduceMotion ? 0 : 720);
  });

  setTimeout(function () {
    var loader = d.getElementById('loader');
    if (loader) loader.classList.add('done');
    d.body.classList.add('ready');
  }, 1500);

  var toastEl = d.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () { fallbackCopy(text, successMsg); });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = d.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    d.body.appendChild(ta);
    ta.select();
    try { d.execCommand('copy'); showToast(successMsg); } catch (e) {}
    d.body.removeChild(ta);
  }

  // =========================================================================
  // 4. CUSTOM CURSOR & MAGNETIC BUTTONS
  // =========================================================================
  var cDot = d.getElementById('cDot');
  var cRing = d.getElementById('cRing');
  var mx = -100, my = -100, rx = -100, ry = -100;
  var hasMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hasMouse && !reduceMotion) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      cDot.style.opacity = '1';
      cRing.style.opacity = '1';
      cDot.style.left = mx + 'px';
      cDot.style.top = my + 'px';
    });

    (function follow() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cRing.style.left = rx + 'px';
      cRing.style.top = ry + 'px';
      requestAnimationFrame(follow);
    })();

    d.addEventListener('pointerover', function (e) {
      if (e.target.closest('a, button, .card, .skill-pill')) cRing.classList.add('active');
      else cRing.classList.remove('active');
    });

    d.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - (r.left + r.width / 2)) * 0.18) + 'px,' + ((e.clientY - (r.top + r.height / 2)) * 0.18) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  // =========================================================================
  // 5. PARTICLE CONSTELLATION CANVAS
  // =========================================================================
  var canvas = d.getElementById('particles');
  var ctx = canvas.getContext('2d');
  var W, H, pts = [];

  function initCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var count = Math.min(58, Math.floor((W * H) / 24000));
    pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.4 + 0.6
      });
    }
  }
  initCanvas();
  window.addEventListener('resize', initCanvas);

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fill();

      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j];
        var dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 115) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - dist / 115) * 0.08) + ')';
          ctx.stroke();
        }
      }

      if (hasMouse) {
        var md = Math.hypot(p.x - mx, p.y - my);
        if (md < 145) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
          ctx.strokeStyle = 'rgba(56,189,248,' + ((1 - md / 145) * 0.22) + ')';
          ctx.stroke();
        }
      }
    }
    if (!reduceMotion) requestAnimationFrame(drawParticles);
  }
  drawParticles();

  // =========================================================================
  // 6. MOBILE MENU
  // =========================================================================
  var menuBtn = d.getElementById('menuBtn');
  var mobileMenu = d.getElementById('mobileMenu');
  menuBtn.addEventListener('click', function () {
    var open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? '✕' : '☰';
  });
  mobileMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
    });
  });

  // =========================================================================
  // 7. DYNAMIC PORTFOLIO RENDERER
  // =========================================================================
  var roleWords = siteData.typingWords.slice();
  var rw = 0, rc = 0, rdel = false;
  var typedEl = d.getElementById('typed');

  function typeRole() {
    if (!roleWords.length) return;
    if (rw >= roleWords.length) rw = 0;
    var full = roleWords[rw];
    rc += rdel ? -1 : 1;
    typedEl.textContent = full.slice(0, rc);
    var delay = rdel ? 34 : 78;
    if (!rdel && rc >= full.length) { rdel = true; delay = 1550; }
    else if (rdel && rc <= 0) { rdel = false; rw = (rw + 1) % roleWords.length; delay = 250; }
    setTimeout(typeRole, delay);
  }

  var codeData = { dev: { lines: 9, plain: '', html: '' }, stack: { lines: 8, plain: '', html: '' } };
  var activeTab = 'dev';
  var codeEl = d.getElementById('code');
  var lineNumsEl = d.getElementById('lineNums');
  var typeTimer = null;

  function rebuildCodeData() {
    var nameEsc = escapeHtml(siteData.name);
    var ageNum = Number(siteData.age) || 17;
    var yrs = (siteData.yearsCoding || 3) + (siteData.yearsSuffix || '+');
    var roleShort = escapeHtml(siteData.roleTitle);
    var ghEsc = escapeHtml(siteData.githubUser);
    var eduEsc = escapeHtml(siteData.educationVal + ' ' + (siteData.educationLabel || '')).trim();

    var fe = (siteData.skills || []).filter(function (s) { return s.cat === 'frontend'; }).slice(0, 3).map(function (s) { return s.name; });
    var be = (siteData.skills || []).filter(function (s) { return s.cat === 'backend'; }).slice(0, 3).map(function (s) { return s.name; });
    var tl = (siteData.skills || []).filter(function (s) { return s.cat === 'tools'; }).slice(0, 3).map(function (s) { return s.name; });

    codeData.dev = {
      lines: 9,
      plain: 'const developer = {\n  name: "' + siteData.name + '",\n  age: ' + ageNum + ',\n  role: "' + siteData.roleTitle + '",\n  experience: "' + yrs + ' years",\n  focus: ["Frontend", "Backend", "APIs"],\n  github: "' + siteData.githubUser + '",\n  available: true\n};',
      html: '<span class="k">const</span> <span class="f">developer</span> = {\n' +
        '  name: <span class="s">"' + nameEsc + '"</span>,\n' +
        '  age: <span class="n">' + ageNum + '</span>,\n' +
        '  role: <span class="s">"' + roleShort + '"</span>,\n' +
        '  experience: <span class="s">"' + escapeHtml(yrs) + ' years"</span>,\n' +
        '  focus: [<span class="s">"Frontend"</span>, <span class="s">"Backend"</span>, <span class="s">"APIs"</span>],\n' +
        '  github: <span class="s">"' + ghEsc + '"</span>,\n' +
        '  available: <span class="n">true</span>\n' +
        '};'
    };

    var fmtArr = function (arr) {
      return '[' + arr.map(function (x) { return '<span class="s">"' + escapeHtml(x) + '"</span>'; }).join(', ') + ']';
    };

    codeData.stack = {
      lines: 8,
      plain: '{\n  "frontend": ' + JSON.stringify(fe) + ',\n  "backend": ' + JSON.stringify(be) + ',\n  "tools": ' + JSON.stringify(tl) + ',\n  "education": "' + siteData.educationVal + ' ' + siteData.educationLabel + '",\n  "email": "' + siteData.email + '",\n  "mode": "Freelance"\n}',
      html: '{\n' +
        '  <span class="k">"frontend"</span>: ' + fmtArr(fe) + ',\n' +
        '  <span class="k">"backend"</span>: ' + fmtArr(be) + ',\n' +
        '  <span class="k">"tools"</span>: ' + fmtArr(tl) + ',\n' +
        '  <span class="k">"education"</span>: <span class="s">"' + eduEsc + '"</span>,\n' +
        '  <span class="k">"email"</span>: <span class="s">"' + escapeHtml(siteData.email) + '"</span>,\n' +
        '  <span class="k">"mode"</span>: <span class="n">"Freelance"</span>\n' +
        '}'
    };
  }

  function renderCodeTab(tabKey) {
    activeTab = tabKey;
    clearTimeout(typeTimer);
    var item = codeData[tabKey];
    lineNumsEl.innerHTML = Array.from({ length: item.lines }, function (_, idx) { return idx + 1; }).join('<br>');
    var src = item.html, i = 0, inTag = false, out = '';
    function step() {
      if (activeTab !== tabKey) return;
      var ch = src[i];
      if (ch === '<') inTag = true;
      out += ch;
      if (ch === '>') inTag = false;
      i++;
      codeEl.innerHTML = out + '<span class="caret"></span>';
      if (i < src.length) typeTimer = setTimeout(step, inTag ? 0 : 14);
    }
    step();
  }

  function bindSpotlight() {
    d.querySelectorAll('.spot-card').forEach(function (card) {
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = '1';
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--x', (e.clientX - r.left) + 'px');
        card.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });
  }

  var currentSkillFilter = 'all';
  function applySkillFilter(cat) {
    currentSkillFilter = cat;
    var skEl = d.getElementById('sk');
    var vis = 0;
    skEl.querySelectorAll('.skill-pill').forEach(function (pill) {
      pill.classList.remove('pop');
      if (cat === 'all' || pill.dataset.cat === cat) {
        pill.classList.remove('hidden');
        pill.style.animationDelay = (vis * 35) + 'ms';
        void pill.offsetWidth;
        pill.classList.add('pop');
        vis++;
      } else {
        pill.classList.add('hidden');
      }
    });
  }

  var projModal = d.getElementById('projModal');
  var currentProj = null;

  function openProjectModal(idx) {
    currentProj = siteData.projects[idx];
    if (!currentProj) return;
    var pmCat = d.getElementById('pmCat');
    pmCat.className = 'card-badge ' + (currentProj.wip ? 'wip' : '');
    pmCat.innerHTML = '<i></i>' + escapeHtml(currentProj.cat || 'Project');
    d.getElementById('pmTitle').textContent = currentProj.title || '';
    d.getElementById('pmDesc').textContent = currentProj.details || currentProj.short || '';
    d.getElementById('pmTags').innerHTML = (currentProj.tags || []).map(function (t) {
      return '<span>' + escapeHtml(t) + '</span>';
    }).join('');
    projModal.classList.add('open');
    projModal.setAttribute('aria-hidden', 'false');
  }

  function renderPortfolio(retypeCode) {
    d.title = siteData.name + ' — ' + siteData.roleTitle;
    var initial = (siteData.name || 'U').trim().charAt(0).toUpperCase();
    d.getElementById('brandMark').textContent = initial;
    d.getElementById('brandText').textContent = siteData.brand || 'umer.dev';
    d.getElementById('loaderBrandText').textContent = (siteData.name || 'MUHAMMAD UMER').toUpperCase();

    d.getElementById('statusPill').innerHTML = '<span></span>' + escapeHtml(siteData.statusText);
    d.getElementById('heroRoleTitle').textContent = '// ' + siteData.roleTitle;
    d.getElementById('heroName').textContent = siteData.name;
    d.getElementById('heroSub').textContent = siteData.heroSub;
    d.getElementById('heroExp').textContent = (siteData.yearsCoding || 3) + (siteData.yearsSuffix || '+') + ' Years Coding';

    var heroGh = d.getElementById('heroGithub');
    heroGh.href = safeUrl(siteData.githubUrl) || '#';
    heroGh.textContent = 'github.com/' + siteData.githubUser + ' ↗';

    var heroPhone = d.getElementById('heroPhone');
    var heroPhoneSep = d.getElementById('heroPhoneSep');
    if (siteData.phone && siteData.phone.trim()) {
      heroPhone.textContent = siteData.phone.trim();
      heroPhone.href = 'tel:' + siteData.phone.replace(/[^\d+]/g, '');
      heroPhone.style.display = 'inline';
      heroPhoneSep.style.display = 'inline';
    } else {
      heroPhone.style.display = 'none';
      heroPhoneSep.style.display = 'none';
    }

    roleWords = (siteData.typingWords && siteData.typingWords.length) ? siteData.typingWords.slice() : DEFAULT_DATA.typingWords.slice();

    d.getElementById('aboutP1').textContent = siteData.aboutP1;
    d.getElementById('aboutP2').textContent = siteData.aboutP2;

    var sExp = d.getElementById('statExp');
    sExp.dataset.n = siteData.yearsCoding || 3;
    sExp.dataset.suffix = siteData.yearsSuffix || '+';
    sExp.textContent = (siteData.yearsCoding || 3) + (siteData.yearsSuffix || '+');

    var sAge = d.getElementById('statAge');
    sAge.dataset.n = siteData.age || 17;
    sAge.textContent = siteData.age || 17;

    d.getElementById('statEduVal').textContent = siteData.educationVal || '12th';
    d.getElementById('statEduLabel').textContent = siteData.educationLabel || 'Intermediate Pass';

    var skEl = d.getElementById('sk');
    skEl.innerHTML = (siteData.skills || []).map(function (s) {
      return '<span class="skill-pill" data-cat="' + escapeHtml(s.cat || 'frontend') + '">' + escapeHtml(s.name) + '</span>';
    }).join('');
    applySkillFilter(currentSkillFilter);

    var row1Items = ['FULL-STACK ARCHITECTURE', 'RESPONSIVE UI', 'RESTful APIs', 'DATABASE DESIGN', 'CLEAN CODE', 'FAST PERFORMANCE'];
    var mq1 = '', mq2 = '';
    for (var k = 0; k < 2; k++) {
      row1Items.forEach(function (t) { mq1 += '<span><i></i>' + t + '</span>'; });
      (siteData.skills || []).forEach(function (s) { mq2 += '<span><i></i>' + escapeHtml(s.name) + '</span>'; });
    }
    d.getElementById('mq1').innerHTML = mq1;
    d.getElementById('mq2').innerHTML = mq2;

    var grid = d.getElementById('projectGrid');
    grid.innerHTML = (siteData.projects || []).map(function (p, idx) {
      var previewHtml = p.previewType === 'bars'
        ? '<div class="mini-bars"><span></span><span></span><span></span><span></span><span></span><span></span></div>'
        : '<div class="mini-shop"><div></div><div></div><div></div></div>';
      var tagsHtml = (p.tags || []).map(function (t) { return '<span>' + escapeHtml(t) + '</span>'; }).join('');
      var liveIndicator = p.liveUrl ? '<span style="color:#4ade80;margin-right:8px;">● Live</span>' : '';
      return '<article class="spot-card card rv on" data-idx="' + idx + '" tabindex="0">' +
        '<div>' +
          '<div class="card-preview">' +
            '<div class="preview-bar">' +
              '<div class="preview-dots"><span></span><span></span><span></span></div>' +
              '<span class="card-badge ' + (p.wip ? 'wip' : '') + '"><i></i>' + escapeHtml(p.cat || 'Project') + '</span>' +
            '</div>' +
            previewHtml +
          '</div>' +
          '<h3>' + escapeHtml(p.title) + '</h3>' +
          '<p>' + escapeHtml(p.short) + '</p>' +
        '</div>' +
        '<div>' +
          '<div class="tags">' + tagsHtml + '</div>' +
          '<div class="card-foot"><span>' + liveIndicator + 'Explore case study</span><span>↗</span></div>' +
        '</div>' +
      '</article>';
    }).join('');

    grid.querySelectorAll('.card').forEach(function (card) {
      if (hasMouse && !reduceMotion) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'perspective(900px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg) translateY(-6px)';
        });
        card.addEventListener('pointerleave', function () { card.style.transform = ''; });
      }
      card.addEventListener('click', function () { openProjectModal(+card.dataset.idx); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProjectModal(+card.dataset.idx);
        }
      });
    });

    var tlList = d.getElementById('timelineList');
    if (tlList) {
      var items = (Array.isArray(siteData.timeline) && siteData.timeline.length) ? siteData.timeline : DEFAULT_DATA.timeline;
      tlList.innerHTML = items.map(function (t) {
        return '<div class="spot-card tl-item rv on">' +
          '<span class="tl-node"></span>' +
          '<small>' + escapeHtml(t.year) + '</small>' +
          '<div><h3>' + escapeHtml(t.title) + '</h3><p>' + escapeHtml(t.desc) + '</p></div>' +
        '</div>';
      }).join('');
    }

    var mailEl = d.getElementById('contactMail');
    mailEl.textContent = siteData.email;
    mailEl.href = 'mailto:' + siteData.email;
    d.getElementById('cmEmailHint').textContent = siteData.email;

    var ghBtn = d.getElementById('contactGithub');
    ghBtn.href = safeUrl(siteData.githubUrl) || '#';
    ghBtn.textContent = 'GitHub (@' + siteData.githubUser + ') ↗';

    var liBtn = d.getElementById('contactLinkedin');
    if (liBtn) {
      if (siteData.linkedinUrl && siteData.linkedinUrl.trim()) {
        liBtn.href = safeUrl(siteData.linkedinUrl);
        liBtn.style.display = 'inline-block';
      } else {
        liBtn.style.display = 'none';
      }
    }

    var phoneBtn = d.getElementById('contactPhone');
    if (siteData.phone && siteData.phone.trim()) {
      phoneBtn.href = 'tel:' + siteData.phone.replace(/[^\d+]/g, '');
      phoneBtn.textContent = 'Call ' + siteData.phone.trim();
      phoneBtn.style.display = 'inline-block';
    } else {
      phoneBtn.style.display = 'none';
    }

    d.getElementById('footerCopy').textContent = '© 2026 ' + siteData.name;
    d.getElementById('footerRole').textContent = siteData.roleTitle;

    rebuildCodeData();
    if (retypeCode !== false) renderCodeTab(activeTab);
    bindSpotlight();
    onScroll();
  }

  d.querySelectorAll('.win-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      d.querySelectorAll('.win-tab').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderCodeTab(btn.dataset.tab);
    });
  });
  d.getElementById('copyCodeBtn').addEventListener('click', function () {
    copyText(codeData[activeTab].plain, 'Snippet copied to clipboard!');
  });

  var codeWin = d.getElementById('codeWin');
  if (hasMouse && !reduceMotion) {
    codeWin.addEventListener('pointermove', function (e) {
      var r = codeWin.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      codeWin.style.transform = 'rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 10) + 'deg)';
    });
    codeWin.addEventListener('pointerleave', function () { codeWin.style.transform = ''; });
  }

  d.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      d.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applySkillFilter(btn.dataset.cat);
    });
  });

  d.getElementById('pmClose').addEventListener('click', function () {
    projModal.classList.remove('open');
    projModal.setAttribute('aria-hidden', 'true');
  });
  projModal.addEventListener('click', function (e) {
    if (e.target === projModal) {
      projModal.classList.remove('open');
      projModal.setAttribute('aria-hidden', 'true');
    }
  });
  d.getElementById('pmLiveBtn').addEventListener('click', function () {
    if (currentProj && currentProj.liveUrl) {
      window.open(safeUrl(currentProj.liveUrl), '_blank', 'noopener,noreferrer');
    } else {
      showToast('Live link will be added once the project goes live!');
    }
  });
  d.getElementById('pmCodeBtn').addEventListener('click', function () {
    var url = (currentProj && currentProj.repoUrl) ? safeUrl(currentProj.repoUrl) : safeUrl(siteData.githubUrl);
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  // =========================================================================
  // 8. CONTACT MODAL & FORMSUBMIT.CO AJAX
  // =========================================================================
  var contactModal = d.getElementById('contactModal');
  function openContact() {
    contactModal.classList.add('open');
    contactModal.setAttribute('aria-hidden', 'false');
  }
  d.getElementById('openContactBtn').addEventListener('click', openContact);
  d.getElementById('openContactBtn2').addEventListener('click', openContact);
  d.getElementById('cmClose').addEventListener('click', function () {
    contactModal.classList.remove('open');
    contactModal.setAttribute('aria-hidden', 'true');
  });
  contactModal.addEventListener('click', function (e) {
    if (e.target === contactModal) {
      contactModal.classList.remove('open');
      contactModal.setAttribute('aria-hidden', 'true');
    }
  });

  var cStatus = d.getElementById('cStatus');
  var cSubmitBtn = d.getElementById('cSubmitBtn');

  d.getElementById('contactForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var form = e.target;
    var nameVal = d.getElementById('cName').value.trim();
    var emailVal = d.getElementById('cEmail').value.trim();
    var msgVal = d.getElementById('cMsg').value.trim();

    cSubmitBtn.disabled = true;
    cSubmitBtn.textContent = 'Sending...';
    cStatus.style.display = 'none';

    try {
      var res = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(siteData.email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          message: msgVal,
          _subject: 'New Portfolio Message from ' + nameVal,
          _captcha: 'false'
        })
      });
      var data = await res.json();
      if (res.ok && (data.success === 'true' || data.success === true)) {
        form.reset();
        contactModal.classList.remove('open');
        contactModal.setAttribute('aria-hidden', 'true');
        showToast('Message sent to ' + siteData.email + '!');
      } else {
        cStatus.style.display = 'block';
        cStatus.style.color = '#fbbf24';
        cStatus.textContent = data.message || 'Please check your Gmail to activate FormSubmit on the first submission.';
      }
    } catch (err) {
      cStatus.style.display = 'block';
      cStatus.style.color = '#f87171';
      cStatus.textContent = 'Network error. Email ' + siteData.email + ' directly (note: FormSubmit works on live HTTPS sites).';
    } finally {
      cSubmitBtn.disabled = false;
      cSubmitBtn.textContent = 'Send Message →';
    }
  });

  d.getElementById('copyEmailBtn').addEventListener('click', function () {
    copyText(siteData.email, 'Email copied to clipboard!');
  });

  // =========================================================================
  // 9. SCROLL PROGRESS, TIMELINE, SCROLL-SPY & BACK TO TOP
  // =========================================================================
  var navbar = d.getElementById('navbar');
  var bar = d.getElementById('bar');
  var toTop = d.getElementById('toTop');
  var ringProg = d.getElementById('ringProg');
  var tlWrap = d.getElementById('tlWrap');
  var tlFill = d.getElementById('tlFill');
  var navAnchors = d.querySelectorAll('#navLinks a[href^="#"]');
  var sections = ['about', 'skills', 'work', 'path', 'contact'].map(function (id) { return d.getElementById(id); });

  function onScroll() {
    var y = window.scrollY;
    var max = d.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    bar.style.width = (pct * 100) + '%';
    navbar.classList.toggle('scrolled', y > 60);
    toTop.classList.toggle('show', y > 360);
    ringProg.style.strokeDashoffset = 138 - 138 * pct;

    if (tlWrap) {
      var tr = tlWrap.getBoundingClientRect();
      var vh = window.innerHeight;
      var prog = Math.min(1, Math.max(0, (vh * 0.72 - tr.top) / (tr.height || 1)));
      tlFill.style.height = (prog * 100) + '%';
      tlWrap.querySelectorAll('.tl-item').forEach(function (item) {
        item.classList.toggle('lit', item.getBoundingClientRect().top < vh * 0.74);
      });
    }

    var current = '';
    sections.forEach(function (sec) {
      if (sec && y >= sec.offsetTop - 220) current = sec.id;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function countUp(el) {
    var target = +el.dataset.n;
    if (isNaN(target)) return;
    var suffix = el.dataset.suffix || '';
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1150, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('on');
        entry.target.querySelectorAll('[data-n]').forEach(countUp);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  d.querySelectorAll('.rv').forEach(function (el, idx) {
    el.style.transitionDelay = ((idx % 3) * 75) + 'ms';
    io.observe(el);
  });

  renderPortfolio(true);
  typeRole();

  // =========================================================================
  // 10. FIREBASE INIT + FULL-SCREEN ADMIN DASHBOARD (#admin)
  // =========================================================================
  if (isFirebaseConfigured && typeof firebase !== 'undefined') {
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      db = firebase.firestore();
      ADMIN_DOC = db.collection('portfolio').doc('main');
      firebaseReady = true;

      ADMIN_DOC.get().then(function (doc) {
        if (doc.exists) {
          var remote = doc.data() || {};
          siteData = Object.assign(clone(DEFAULT_DATA), remote);
          if (!Array.isArray(siteData.projects)) siteData.projects = clone(DEFAULT_DATA.projects);
          if (!Array.isArray(siteData.skills)) siteData.skills = clone(DEFAULT_DATA.skills);
          if (!Array.isArray(siteData.timeline)) siteData.timeline = clone(DEFAULT_DATA.timeline);
          if (!Array.isArray(siteData.typingWords)) siteData.typingWords = clone(DEFAULT_DATA.typingWords);
          renderPortfolio(true);
          if (currentUser) populateAdminForm();
        }
      }).catch(function (err) {
        console.warn('Firestore read skipped:', err.message);
      });

      auth.onAuthStateChanged(function (user) {
        currentUser = user;
        updateAdminView();
      });
    } catch (err) {
      console.error('Firebase init error:', err);
    }
  }

  var adminOverlay = d.getElementById('adminOverlay');
  var adminLoginScreen = d.getElementById('adminLoginScreen');
  var adminStudio = d.getElementById('adminStudio');
  var adminSetupNotice = d.getElementById('adminSetupNotice');
  var adminLoginErr = d.getElementById('adminLoginErr');
  var adminUserEmail = d.getElementById('adminUserEmail');
  var adminSaveStatus = d.getElementById('adminSaveStatus');
  var admPageTitle = d.getElementById('admPageTitle');
  var admPageSub = d.getElementById('admPageSub');

  var paneMeta = {
    overview: ['Overview', 'Live summary of your portfolio data and quick shortcuts.'],
    profile: ['Profile & Hero', 'Edit your identity, hero section, typing headline, and availability.'],
    about: ['About & Stats', 'Update your bio paragraphs and key numbers.'],
    projects: ['Projects Manager', 'Add new projects, set live/GitHub URLs, reorder, or remove items.'],
    skills: ['Skills & Tech Stack', 'Manage technologies shown in your filterable stack & marquee.'],
    timeline: ['Journey & Timeline', 'Add, edit, or reorder your education & experience milestones.'],
    contact: ['Contact & Social', 'Update your email (syncs with FormSubmit), phone, and links.']
  };

  function switchAdminPane(paneName) {
    d.querySelectorAll('.adm-nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.pane === paneName);
    });
    d.querySelectorAll('.adm-pane').forEach(function (p) {
      p.classList.toggle('active', p.id === 'pane-' + paneName);
    });
    var meta = paneMeta[paneName] || ['Dashboard', ''];
    admPageTitle.textContent = meta[0];
    admPageSub.textContent = meta[1];
    var mainEl = d.getElementById('admMainScroll');
    if (mainEl) mainEl.scrollTop = 0;
  }

  function updateAdminView() {
    if (!firebaseReady) {
      adminSetupNotice.style.display = 'block';
      adminLoginScreen.style.display = 'flex';
      adminStudio.style.display = 'none';
      return;
    }
    adminSetupNotice.style.display = 'none';
    if (currentUser) {
      adminLoginScreen.style.display = 'none';
      adminStudio.style.display = 'grid';
      adminUserEmail.textContent = currentUser.email || 'Admin';
      populateAdminForm();
    } else {
      adminLoginScreen.style.display = 'flex';
      adminStudio.style.display = 'none';
    }
  }

  function openAdmin() {
    draftData = clone(siteData);
    adminOverlay.classList.add('open');
    adminOverlay.setAttribute('aria-hidden', 'false');
    d.body.style.overflow = 'hidden';
    updateAdminView();
  }

  function closeAdmin() {
    adminOverlay.classList.remove('open');
    adminOverlay.setAttribute('aria-hidden', 'true');
    d.body.style.overflow = '';
    if (location.hash === '#admin') {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function checkHash() { if (location.hash === '#admin') openAdmin(); }
  window.addEventListener('hashchange', checkHash);
  checkHash();

  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      if (adminOverlay.classList.contains('open')) closeAdmin();
      else openAdmin();
    } else if (e.key === 'Escape' && adminOverlay.classList.contains('open')) {
      closeAdmin();
    }
  });

  d.getElementById('adminCloseLoginBtn').addEventListener('click', closeAdmin);
  d.getElementById('adminExitBtn').addEventListener('click', closeAdmin);
  var footerAdminLink = d.getElementById('footerAdminLink');
  if (footerAdminLink) {
    footerAdminLink.addEventListener('click', function (e) { e.preventDefault(); openAdmin(); });
  }

  d.querySelectorAll('.adm-nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { switchAdminPane(btn.dataset.pane); });
  });

  d.getElementById('qaAddProject').addEventListener('click', function () {
    switchAdminPane('projects');
    d.getElementById('addProjectBtn').click();
  });
  d.getElementById('qaEditProfile').addEventListener('click', function () { switchAdminPane('profile'); });
  d.getElementById('qaEditContact').addEventListener('click', function () { switchAdminPane('contact'); });
  d.getElementById('qaAddSkill').addEventListener('click', function () { switchAdminPane('skills'); });

  d.getElementById('adminLoginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    adminLoginErr.style.display = 'none';
    if (!firebaseReady) {
      adminLoginErr.textContent = 'Add your Firebase config in script.js first.';
      adminLoginErr.style.display = 'block';
      return;
    }
    var email = d.getElementById('admEmail').value.trim();
    var pass = d.getElementById('admPass').value;
    var btn = d.getElementById('admLoginBtn');
    btn.disabled = true;
    btn.textContent = 'Signing in...';
    try {
      await auth.signInWithEmailAndPassword(email, pass);
      d.getElementById('admPass').value = '';
      showToast('Welcome to Admin Studio!');
    } catch (err) {
      adminLoginErr.textContent = err.message || 'Invalid email or password.';
      adminLoginErr.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In →';
    }
  });

  d.getElementById('adminLogoutBtn').addEventListener('click', async function () {
    if (auth) await auth.signOut();
    showToast('Signed out.');
  });

  function updateOverviewStats() {
    var totalProj = draftData.projects.length;
    var liveProj = draftData.projects.filter(function (p) { return p.liveUrl && p.liveUrl.trim(); }).length;
    var wipProj = draftData.projects.filter(function (p) { return p.wip; }).length;
    var totalSkills = draftData.skills.length;
    var totalTl = (draftData.timeline || []).length;

    d.getElementById('ovTotalProj').textContent = totalProj;
    d.getElementById('ovLiveProj').textContent = liveProj;
    d.getElementById('ovWipProj').textContent = wipProj;
    d.getElementById('ovTotalSkills').textContent = totalSkills;
    d.getElementById('ovTotalTl').textContent = totalTl;

    d.getElementById('navCountProj').textContent = totalProj;
    d.getElementById('navCountSkills').textContent = totalSkills;
    d.getElementById('navCountTl').textContent = totalTl;

    var lu = siteData.updatedAt ? new Date(siteData.updatedAt).toLocaleString() : 'Not saved yet';
    d.getElementById('ovLastUpdated').textContent = lu;
  }

  function populateAdminForm() {
    draftData = clone(siteData);
    if (!Array.isArray(draftData.timeline)) draftData.timeline = clone(DEFAULT_DATA.timeline);

    d.getElementById('fName').value = draftData.name || '';
    d.getElementById('fBrand').value = draftData.brand || '';
    d.getElementById('fAge').value = draftData.age != null ? draftData.age : '';
    d.getElementById('fRole').value = draftData.roleTitle || '';
    d.getElementById('fStatus').value = draftData.statusText || '';
    d.getElementById('fYears').value = draftData.yearsCoding != null ? draftData.yearsCoding : '';
    d.getElementById('fYearsSuffix').value = draftData.yearsSuffix || '';
    d.getElementById('fEduVal').value = draftData.educationVal || '';
    d.getElementById('fEduLabel').value = draftData.educationLabel || '';
    d.getElementById('fHeroSub').value = draftData.heroSub || '';
    d.getElementById('fAbout1').value = draftData.aboutP1 || '';
    d.getElementById('fAbout2').value = draftData.aboutP2 || '';
    d.getElementById('fTyping').value = (draftData.typingWords || []).join(', ');
    d.getElementById('fEmail').value = draftData.email || '';
    d.getElementById('fPhone').value = draftData.phone || '';
    d.getElementById('fGhUser').value = draftData.githubUser || '';
    d.getElementById('fGhUrl').value = draftData.githubUrl || '';
    d.getElementById('fLinkedinUrl').value = draftData.linkedinUrl || '';

    renderAdminProjects();
    renderAdminSkills();
    renderAdminTimeline();
    updateOverviewStats();
    markDirty(false);
    adminSaveStatus.textContent = '';
  }

  ['fName', 'fBrand', 'fAge', 'fRole', 'fStatus', 'fYears', 'fYearsSuffix', 'fEduVal', 'fEduLabel', 'fHeroSub', 'fAbout1', 'fAbout2', 'fTyping', 'fEmail', 'fPhone', 'fGhUser', 'fGhUrl', 'fLinkedinUrl'].forEach(function (id) {
    var el = d.getElementById(id);
    if (el) el.addEventListener('input', function () { markDirty(true); });
  });

  function renderAdminProjects() {
    var list = d.getElementById('adminProjectsList');
    if (!draftData.projects.length) {
      list.innerHTML = '<div class="adm-empty">No projects yet. Click <strong>+ Add New Project</strong> above to create your first one.</div>';
      updateOverviewStats();
      return;
    }

    list.innerHTML = draftData.projects.map(function (p, i) {
      var statusPill = p.wip
        ? '<span class="adm-pill wip">In Progress</span>'
        : (p.liveUrl ? '<span class="adm-pill live">Live</span>' : '<span class="adm-pill">Draft / No Live URL</span>');

      return '<div class="adm-item-card" data-pidx="' + i + '">' +
        '<div class="adm-item-head">' +
          '<div class="adm-item-title-row">' +
            '<span class="adm-idx">#' + (i + 1) + '</span>' +
            '<strong>' + escapeHtml(p.title || 'Untitled Project') + '</strong>' +
            statusPill +
          '</div>' +
          '<div class="adm-item-actions">' +
            '<button type="button" class="adm-icon-btn" data-move-proj="-1" data-idx="' + i + '" title="Move Up"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" class="adm-icon-btn" data-move-proj="1" data-idx="' + i + '" title="Move Down"' + (i === draftData.projects.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button type="button" class="adm-icon-btn" data-dup-proj="' + i + '" title="Duplicate">⧉</button>' +
            '<button type="button" class="adm-del-btn" data-del-proj="' + i + '">Delete</button>' +
          '</div>' +
        '</div>' +
        '<div class="adm-grid">' +
          '<div class="form-field"><label>Project Title</label><input data-pf="title" value="' + escapeHtml(p.title) + '" placeholder="e.g. Wellfitters E-Commerce"></div>' +
          '<div class="form-field"><label>Badge Label</label><input data-pf="cat" value="' + escapeHtml(p.cat) + '" placeholder="e.g. Live, Web App, In Progress"></div>' +
          '<div class="form-field"><label>Live Project URL (shown on Live Preview ↗)</label><input data-pf="liveUrl" type="url" placeholder="https://your-project.vercel.app" value="' + escapeHtml(p.liveUrl) + '"></div>' +
          '<div class="form-field"><label>GitHub / Source Code URL</label><input data-pf="repoUrl" type="url" placeholder="https://github.com/..." value="' + escapeHtml(p.repoUrl) + '"></div>' +
          '<div class="form-field"><label>Animated Card Preview</label>' +
            '<select data-pf="previewType">' +
              '<option value="shop"' + (p.previewType !== 'bars' ? ' selected' : '') + '>Storefront Cards (Shimmer)</option>' +
              '<option value="bars"' + (p.previewType === 'bars' ? ' selected' : '') + '>Analytics Bars (Wave)</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-field adm-check-wrap">' +
            '<label class="adm-check"><input type="checkbox" data-pf="wip"' + (p.wip ? ' checked' : '') + '> Show as In Progress (amber pulse badge)</label>' +
          '</div>' +
        '</div>' +
        '<div class="form-field"><label>Tech Stack Tags (comma-separated)</label><input data-pf="tags" value="' + escapeHtml((p.tags || []).join(', ')) + '" placeholder="React, Tailwind CSS, Node.js, MongoDB"></div>' +
        '<div class="form-field"><label>Short Description (visible on card)</label><textarea rows="2" data-pf="short">' + escapeHtml(p.short) + '</textarea></div>' +
        '<div class="form-field"><label>Full Case Study Details (visible in popup modal)</label><textarea rows="3" data-pf="details">' + escapeHtml(p.details) + '</textarea></div>' +
      '</div>';
    }).join('');

    list.querySelectorAll('[data-pf]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var card = inp.closest('[data-pidx]');
        var idx = +card.dataset.pidx;
        var field = inp.dataset.pf;
        if (field === 'wip') draftData.projects[idx].wip = inp.checked;
        else if (field === 'tags') draftData.projects[idx].tags = inp.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        else draftData.projects[idx][field] = inp.value;

        if (field === 'title') {
          var strong = card.querySelector('.adm-item-title-row strong');
          if (strong) strong.textContent = inp.value || 'Untitled Project';
        }
        markDirty(true);
        updateOverviewStats();
      });
    });

    list.querySelectorAll('[data-move-proj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = +btn.dataset.idx;
        var dir = +btn.dataset.moveProj;
        var target = idx + dir;
        if (target < 0 || target >= draftData.projects.length) return;
        var temp = draftData.projects[idx];
        draftData.projects[idx] = draftData.projects[target];
        draftData.projects[target] = temp;
        markDirty(true);
        renderAdminProjects();
      });
    });

    list.querySelectorAll('[data-dup-proj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = +btn.dataset.dupProj;
        var copy = clone(draftData.projects[idx]);
        copy.title = (copy.title || 'Project') + ' (Copy)';
        draftData.projects.splice(idx + 1, 0, copy);
        markDirty(true);
        renderAdminProjects();
      });
    });

    list.querySelectorAll('[data-del-proj]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        draftData.projects.splice(+btn.dataset.delProj, 1);
        markDirty(true);
        renderAdminProjects();
      });
    });

    updateOverviewStats();
  }

  d.getElementById('addProjectBtn').addEventListener('click', function () {
    draftData.projects.unshift({
      cat: 'Web App',
      wip: false,
      previewType: 'shop',
      title: 'New Project',
      short: 'Short summary of your project.',
      details: 'Full technical details, features, and architecture.',
      tags: ['React', 'Node.js', 'MongoDB'],
      liveUrl: '',
      repoUrl: draftData.githubUrl || 'https://github.com/uumerarif389-bit'
    });
    markDirty(true);
    renderAdminProjects();
    var mainEl = d.getElementById('admMainScroll');
    if (mainEl) mainEl.scrollTop = 0;
  });

  function renderAdminSkills() {
    var list = d.getElementById('adminSkillsList');
    var filtered = draftData.skills.map(function (s, i) { return { s: s, i: i }; }).filter(function (row) {
      return activeSkillAdminFilter === 'all' || row.s.cat === activeSkillAdminFilter;
    });
    if (!filtered.length) {
      list.innerHTML = '<p style="color:var(--mute);font-size:13px;">No skills in this category yet.</p>';
      updateOverviewStats();
      return;
    }
    list.innerHTML = filtered.map(function (row) {
      return '<div class="adm-skill-chip">' +
        '<span>' + escapeHtml(row.s.name) + ' <em>(' + escapeHtml(row.s.cat) + ')</em></span>' +
        '<button type="button" data-del-skill="' + row.i + '" aria-label="Remove skill">✕</button>' +
      '</div>';
    }).join('');

    list.querySelectorAll('[data-del-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        draftData.skills.splice(+btn.dataset.delSkill, 1);
        markDirty(true);
        renderAdminSkills();
      });
    });
    updateOverviewStats();
  }

  d.querySelectorAll('.adm-skill-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      d.querySelectorAll('.adm-skill-filter').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeSkillAdminFilter = btn.dataset.scat;
      renderAdminSkills();
    });
  });

  d.getElementById('addSkillBtn').addEventListener('click', function () {
    var nameInp = d.getElementById('newSkillName');
    var catSel = d.getElementById('newSkillCat');
    var name = nameInp.value.trim();
    if (!name) return;
    draftData.skills.push({ name: name, cat: catSel.value });
    nameInp.value = '';
    markDirty(true);
    renderAdminSkills();
  });

  d.getElementById('newSkillName').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      d.getElementById('addSkillBtn').click();
    }
  });

  function renderAdminTimeline() {
    var list = d.getElementById('adminTimelineList');
    if (!Array.isArray(draftData.timeline)) draftData.timeline = [];
    if (!draftData.timeline.length) {
      list.innerHTML = '<div class="adm-empty">No timeline entries yet. Click <strong>+ Add Milestone</strong> to add one.</div>';
      updateOverviewStats();
      return;
    }

    list.innerHTML = draftData.timeline.map(function (t, i) {
      return '<div class="adm-item-card" data-tidx="' + i + '">' +
        '<div class="adm-item-head">' +
          '<div class="adm-item-title-row"><span class="adm-idx">#' + (i + 1) + '</span><strong>' + escapeHtml(t.title || 'Milestone') + '</strong></div>' +
          '<button type="button" class="adm-del-btn" data-del-tl="' + i + '">Delete</button>' +
        '</div>' +
        '<div class="adm-grid">' +
          '<div class="form-field"><label>Year / Period</label><input data-tf="year" value="' + escapeHtml(t.year) + '" placeholder="e.g. 2026 — Present"></div>' +
          '<div class="form-field"><label>Title</label><input data-tf="title" value="' + escapeHtml(t.title) + '"></div>' +
        '</div>' +
        '<div class="form-field"><label>Description</label><textarea rows="2" data-tf="desc">' + escapeHtml(t.desc) + '</textarea></div>' +
      '</div>';
    }).join('');

    list.querySelectorAll('[data-tf]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var card = inp.closest('[data-tidx]');
        var idx = +card.dataset.tidx;
        var field = inp.dataset.tf;
        draftData.timeline[idx][field] = inp.value;
        if (field === 'title') {
          var strong = card.querySelector('.adm-item-title-row strong');
          if (strong) strong.textContent = inp.value || 'Milestone';
        }
        markDirty(true);
      });
    });

    list.querySelectorAll('[data-del-tl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        draftData.timeline.splice(+btn.dataset.delTl, 1);
        markDirty(true);
        renderAdminTimeline();
      });
    });

    updateOverviewStats();
  }

  d.getElementById('addTimelineBtn').addEventListener('click', function () {
    if (!Array.isArray(draftData.timeline)) draftData.timeline = [];
    draftData.timeline.unshift({
      year: '2026',
      title: 'New Milestone',
      desc: 'Describe your achievement or project.'
    });
    markDirty(true);
    renderAdminTimeline();
  });

  async function saveAllChanges() {
    if (!firebaseReady || !currentUser) {
      showToast('Please sign in first!');
      return;
    }

    var saveBtn = d.getElementById('adminSaveAllBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
    adminSaveStatus.textContent = '';

    var payload = {
      name: d.getElementById('fName').value.trim() || DEFAULT_DATA.name,
      brand: d.getElementById('fBrand').value.trim() || DEFAULT_DATA.brand,
      age: Number(d.getElementById('fAge').value) || 17,
      roleTitle: d.getElementById('fRole').value.trim() || DEFAULT_DATA.roleTitle,
      statusText: d.getElementById('fStatus').value.trim() || DEFAULT_DATA.statusText,
      yearsCoding: Number(d.getElementById('fYears').value) || 3,
      yearsSuffix: d.getElementById('fYearsSuffix').value.trim(),
      educationVal: d.getElementById('fEduVal').value.trim() || '12th',
      educationLabel: d.getElementById('fEduLabel').value.trim() || 'Intermediate Pass',
      heroSub: d.getElementById('fHeroSub').value.trim(),
      aboutP1: d.getElementById('fAbout1').value.trim(),
      aboutP2: d.getElementById('fAbout2').value.trim(),
      typingWords: d.getElementById('fTyping').value.split(',').map(function (t) { return t.trim(); }).filter(Boolean),
      email: d.getElementById('fEmail').value.trim() || DEFAULT_DATA.email,
      phone: d.getElementById('fPhone').value.trim(),
      githubUser: d.getElementById('fGhUser').value.trim() || DEFAULT_DATA.githubUser,
      githubUrl: d.getElementById('fGhUrl').value.trim() || DEFAULT_DATA.githubUrl,
      linkedinUrl: d.getElementById('fLinkedinUrl').value.trim(),
      skills: draftData.skills,
      projects: draftData.projects,
      timeline: draftData.timeline,
      updatedAt: new Date().toISOString()
    };

    try {
      await ADMIN_DOC.set(payload);
      siteData = clone(payload);
      renderPortfolio(true);
      updateOverviewStats();
      markDirty(false);
      adminSaveStatus.style.color = '#4ade80';
      adminSaveStatus.textContent = '✓ Saved live to Firestore';
      showToast('All changes published live!');
    } catch (err) {
      adminSaveStatus.style.color = '#f87171';
      adminSaveStatus.textContent = 'Save failed: ' + (err.message || 'Check Firestore rules.');
      showToast('Error saving changes.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save & Publish';
    }
  }

  d.getElementById('adminSaveAllBtn').addEventListener('click', saveAllChanges);
})();