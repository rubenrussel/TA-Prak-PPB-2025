let currentDetailData = {};
let resultsCache = {}; 
let currentBrandName = "";

async function loadCategory(categoryName, displayTitle) {
    showPage('page-list');
    document.getElementById('list-title').innerText = displayTitle;
    currentBrandName = displayTitle;
    
    const container = document.getElementById('list-container');
    container.innerHTML = "";
    document.getElementById('loading').style.display = 'block';

    resultsCache = {};

    try {
        const url = `https://en.wikipedia.org/w/api.php?origin=*&action=query&format=json&generator=categorymembers&gcmtitle=${categoryName}&gcmtype=page&gcmlimit=60&prop=pageimages|extracts&pithumbsize=600&pilimit=max&exintro&explaintext&exsentences=5`;
        
        const response = await fetch(url);
        const data = await response.json();
        document.getElementById('loading').style.display = 'none';

        if(!data.query || !data.query.pages) {
            container.innerHTML = "<p class='text-center w-100 text-muted'>Data tidak ditemukan.</p>"; return;
        }

        Object.values(data.query.pages).forEach(page => {
            const title = page.title.toLowerCase();
            if(title.includes('list of') || title.includes('timeline') || title.includes('category') || title.includes('template')) return;

            if(!page.thumbnail) return;

            if(!page.extract || page.extract.trim().length < 50) return;

            resultsCache[page.pageid] = page;

            const html = `
                <div class="col-4"> 
                    <div class="motor-card" onclick="openDetail(${page.pageid})">
                        <div class="motor-img-wrapper">
                            <img src="${page.thumbnail.source}" class="motor-img" loading="lazy">
                        </div>
                        <div class="motor-info">
                            <div class="motor-title">${page.title}</div>
                        </div>
                    </div>
                </div>`;
            container.innerHTML += html;
        });

        if(container.innerHTML === "") container.innerHTML = "<p class='text-center w-100 text-muted'>Tidak ada data lengkap (Gambar+Teks).</p>";

    } catch (error) {
        document.getElementById('loading').innerHTML = "<p class='text-danger'>Gagal koneksi.</p>";
    }
}

function openDetail(pageId) {
    const data = resultsCache[pageId] || JSON.parse(localStorage.getItem('favMotors')).find(p => p.pageid === pageId);
    
    if (!data) return;

    currentDetailData = data;
    document.getElementById('det-title').innerText = data.title;
    document.getElementById('det-img').src = data.thumbnail.source;
    
    let desc = data.extract;
    if (!desc || desc === "undefined" || desc.trim().length < 50) {
        desc = `<strong>${data.title}</strong> adalah salah satu model sepeda motor yang diproduksi oleh <strong>${currentBrandName}</strong>. Model ini dikenal dalam kategori otomotif sebagai kendaraan yang memiliki desain dan spesifikasi tersendiri.`;
    }
    document.getElementById('det-desc').innerHTML = desc;
    
    checkFavoriteStatus();
    showPage('page-detail');
}

function toggleFavorite() {
    let favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    const isExist = favs.some(item => item.pageid === currentDetailData.pageid);
    if (isExist) {
        favs = favs.filter(item => item.pageid !== currentDetailData.pageid);
    } else {
        favs.push(currentDetailData);
        alert("Tersimpan! ❤");
    }
    localStorage.setItem('favMotors', JSON.stringify(favs));
    checkFavoriteStatus();
}

function checkFavoriteStatus() {
    let favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    const isExist = favs.some(item => item.pageid === currentDetailData.pageid);
    const btn = document.getElementById('btn-fav');
    
    if (isExist) {
        btn.innerHTML = "💔 Hapus Favorit";
        btn.classList.add('active');
    } else {
        btn.innerHTML = "❤ Simpan ke Favorit";
        btn.classList.remove('active');
    }
}

function loadSavedPage(el) {
    navTo('page-saved', el);
    const container = document.getElementById('saved-container');
    const favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    container.innerHTML = "";
    if (favs.length === 0) {
        container.innerHTML = "<div class='col-12 text-center mt-5 text-muted'><small>Belum ada koleksi.</small></div>";
        return;
    }
    favs.forEach(page => {
        const html = `
            <div class="col-4"> 
                <div class="motor-card" onclick="openDetail(${page.pageid})">
                    <div class="motor-img-wrapper">
                        <img src="${page.thumbnail.source}" class="motor-img" loading="lazy">
                    </div>
                    <div class="motor-info">
                        <div class="motor-title">${page.title}</div>
                    </div>
                </div>
            </div>`;
        container.innerHTML += html;
    });
}

function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}
function navTo(id, el) {
    showPage(id);
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('act'));
    el.classList.add('act');
}