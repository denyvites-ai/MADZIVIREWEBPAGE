(function () {
    // Mapping of page => image list. Adjust lists as desired.
    const imagesByPage = {
        'index.html': [
            'images/20260622_105708.jpg',
            'images/20260622_110432.jpg',
            'images/20260622_110441.jpg'
        ],
        'about.html': [
            'images/20260622_105846.jpg',
            'images/20260622_105851.jpg',
            'images/20260622_110439.jpg'
        ],
        'academics.html': [
            'images/20260622_105851.jpg',
            'images/20260622_110644.jpg'
        ],
        'admissions.html': [
            'images/20260622_110432.jpg',
            'images/20260622_110457.jpg'
        ],
        'sports.html': [
            'images/20260622_110501.jpg',
            'images/20260622_110504.jpg'
        ],
        'contact.html': [
            'images/20260622_110505.jpg',
            'images/20260622_110509.jpg'
        ],
        'news.html': [
            'images/20260622_110644.jpg',
            'images/20260622_110649.jpg'
        ],
        'portal-login.html': [
            'images/20260622_110709.jpg',
            'images/20260622_110715.jpg'
        ],
        'post-news.html': [
            'images/20260622_110723.jpg',
            'images/20260622_110709.jpg'
        ],
        'student-dashboard.html': [
            'images/20260622_110649.jpg',
            'images/20260622_110715.jpg'
        ],
        'teacher-dashboard.html': [
            'images/20260622_105708.jpg',
            'images/20260622_110432.jpg'
        ],
        'bulk-import.html': [
            'images/20260622_110457.jpg',
            'images/20260622_110501.jpg'
        ],
        'default': [
            'images/20260622_105708.jpg',
            'images/20260622_105846.jpg',
            'images/20260622_105851.jpg'
        ]
    };

    function getPageName() {
        const path = location.pathname.split('/').pop();
        return path || 'index.html';
    }

    const page = getPageName();
    const list = imagesByPage[page] || imagesByPage['default'];
    if (!list || list.length === 0) return;

    const body = document.body;
    let i = Math.floor(Math.random() * list.length);

    function setBg(idx) {
        const orig = list[idx];
        // prefer WebP version if present (same name with .webp)
        const webp = orig.replace(/\.(jpg|jpeg|png)$/i, '.webp');
        // set background-image using multiple formats for browser to pick
        body.style.backgroundImage = `linear-gradient(180deg, var(--overlay-start, rgba(7,36,74,0.35)), var(--overlay-end, rgba(7,36,74,0.25))) , url('${webp}'), url('${orig}')`;
        body.style.backgroundSize = 'cover';
        body.style.backgroundPosition = 'center';
        body.style.backgroundAttachment = 'fixed';
    }

    setBg(i);

    // Rotate every 8 seconds
    const INTERVAL = 8000;
    setInterval(function () {
        i = (i + 1) % list.length;
        setBg(i);
    }, INTERVAL);
})();
