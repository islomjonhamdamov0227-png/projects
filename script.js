const projectsGrid = document.getElementById('projectsGrid');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const projectCount = document.getElementById('projectCount');

let allZipFiles = [];

// ZIP fayl nomidan chiroyli sarlavha yasash (masalan: "3d-racing-game.zip" -> "3d Racing Game")
function formatZipTitle(filename) {
    const withoutExt = filename.replace(/\.zip$/i, '');
    return withoutExt
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
}

// Fayl hajmini o'qishga qulay formatga o'tkazish
function formatBytes(bytes) {
    if (!bytes || bytes === 0) return 'ZIP';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
}

// Kartochkalarni ekranga chiqarish
function renderProjects(list) {
    projectsGrid.innerHTML = '';
    projectCount.textContent = `${list.length} ta loyiha`;

    if (list.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    list.forEach(file => {
        const title = formatZipTitle(file.name);
        const sizeText = file.size ? `• ${formatBytes(file.size)}` : '';
        const href = file.path || `assets/${encodeURIComponent(file.name)}`;

        const card = document.createElement('article');
        card.className = 'project-card';
        card.innerHTML = `
            <div class="card-top">
                <div class="zip-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 8v13H3V3h13l5 5z"></path>
                        <path d="M10 3v18"></path>
                        <path d="M10 7h2"></path>
                        <path d="M10 11h2"></path>
                        <path d="M10 15h2"></path>
                    </svg>
                </div>
                <div class="project-info">
                    <h3 title="${file.name}">${title}</h3>
                    <div class="file-meta">
                        <span>${file.name}</span>
                        <span>${sizeText}</span>
                    </div>
                </div>
            </div>
            <a href="${href}" download="${file.name}" class="btn-download">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Yuklab olish
            </a>
        `;
        projectsGrid.appendChild(card);
    });
}

// assets/ papkasidagi barcha .zip fayllarni avtomatik aniqlash
async function loadZipProjects() {
    let files = [];

    // 1. Vercel Serverless API (/api/projects) orqali assets/ papkasini o'qish
    try {
        const res = await fetch('/api/projects');
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data)) {
                files = data;
            }
        }
    } catch (e) {
        // Lokal muhitda (Vercel'siz) ochilganda keyingi usulga o'tadi
    }

    // 2. Lokal server (VS Code Live Server / Python http.server) uchun papka ro'yxatini tekshirish
    if (files.length === 0) {
        try {
            const res = await fetch('assets/');
            if (res.ok) {
                const html = await res.text();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const links = Array.from(doc.querySelectorAll('a'));
                files = links
                    .map(a => decodeURIComponent(a.getAttribute('href') || '').split('/').pop())
                    .filter(name => name && name.toLowerCase().endsWith('.zip'))
                    .map(name => ({ name, path: `assets/${encodeURIComponent(name)}` }));
            }
        } catch (e) {
            // Lokal ro'yxat o'qilmasa
        }
    }

    allZipFiles = files;
    renderProjects(allZipFiles);
}

searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = allZipFiles.filter(f =>
        f.name.toLowerCase().includes(q) ||
        formatZipTitle(f.name).toLowerCase().includes(q)
    );
    renderProjects(filtered);
});

document.addEventListener('DOMContentLoaded', loadZipProjects);
