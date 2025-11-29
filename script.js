const SUPABASE_URL = 'https://jfllocrpzqukbmldnpwy.supabase.co'; 
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmbGxvY3JwenF1a2JtbGRucHd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MTQxNTQsImV4cCI6MjA3OTk5MDE1NH0.Bw-bxYbaLeBC3XGeNUHHwVLo8wMGaAE1sYFY4ceJDsQ';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentDetailData = {};
let currentBrandName = "";

async function loadCategory(brandName, displayTitle) {
    showPage('page-list');
    document.getElementById('list-title').innerText = displayTitle;
    currentBrandName = displayTitle;
    
    const container = document.getElementById('list-container');
    container.innerHTML = "";
    document.getElementById('loading').style.display = 'block';

    try {
        const { data, error } = await supabase
            .from('motors')
            .select('*')
            .ilike('merk', brandName);

        document.getElementById('loading').style.display = 'none';

        if (error) { console.error(error); return; }
        if (!data || data.length === 0) { container.innerHTML = "<p class='text-muted text-center w-100'>Kosong.</p>"; return; }

        data.forEach(motor => {
            const motorData = encodeURIComponent(JSON.stringify(motor));
            const html = `
                <div class="col-4"> 
                    <div class="motor-card" onclick="openDetail('${motorData}')">
                        <div class="motor-img-wrapper">
                            <img src="${motor.image_url}" class="motor-img" loading="lazy" onerror="this.src='https://placehold.co/400x400?text=No+Image'">
                        </div>
                        <div class="motor-info">
                            <div class="motor-title">${motor.model}</div>
                        </div>
                    </div>
                </div>`;
            container.innerHTML += html;
        });

    } catch (err) { console.error(err); }
}

function openDetail(jsonStr) {
    const data = JSON.parse(decodeURIComponent(jsonStr));
    currentDetailData = data;
    
    document.getElementById('det-title').innerText = data.model;
    document.getElementById('det-img').src = data.image_url;
    
    let rawDesc = data.desc || "Deskripsi belum tersedia.";
    let formattedDesc = rawDesc.split('•').map(item => {
        return `<li style="margin-bottom: 10px;">${item.trim()}</li>`; 
    }).join('');

    document.getElementById('det-desc').innerHTML = `<ul style="padding-left: 20px; margin: 0;">${formattedDesc}</ul>`;
    
    checkFavoriteStatus();
    showPage('page-detail');
}

function toggleFavorite() {
    let favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    const isExist = favs.some(item => item.id === currentDetailData.id);
    if (isExist) { favs = favs.filter(item => item.id !== currentDetailData.id); alert("Dihapus"); } 
    else { favs.push(currentDetailData); alert("Disimpan ❤"); }
    localStorage.setItem('favMotors', JSON.stringify(favs));
    checkFavoriteStatus();
}

function checkFavoriteStatus() {
    let favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    const isExist = favs.some(item => item.id === currentDetailData.id);
    const btn = document.getElementById('btn-fav');
    if (isExist) { btn.innerHTML = "💔 Hapus Favorit"; btn.classList.add('active'); }
    else { btn.innerHTML = "❤ Simpan ke Favorit"; btn.classList.remove('active'); }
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

    favs.forEach(motor => {
        const motorData = encodeURIComponent(JSON.stringify(motor));
        const html = `
            <div class="col-4"> 
                <div class="motor-card" onclick="openDetail('${motorData}')">
                    <button class="btn-delete-card" onclick="deleteFromList(${motor.id}, event)">🗑️</button>
                    <div class="motor-img-wrapper">
                        <img src="${motor.image_url}" class="motor-img" loading="lazy">
                    </div>
                    <div class="motor-info">
                        <div class="motor-title">${motor.model}</div>
                    </div>
                </div>
            </div>`;
        container.innerHTML += html;
    });
}

function deleteFromList(id, event) {
    event.stopPropagation(); 
    if(!confirm("Hapus dari favorit?")) return;

    let favs = JSON.parse(localStorage.getItem('favMotors')) || [];
    favs = favs.filter(item => item.id !== id);
    
    localStorage.setItem('favMotors', JSON.stringify(favs));
    
    const dummyEl = document.querySelector('.nav-item.act'); 
    loadSavedPage(dummyEl);
}

function showPage(id) { document.querySelectorAll('.page').forEach(p => p.classList.remove('active')); document.getElementById(id).classList.add('active'); }
function navTo(id, el) { showPage(id); document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('act')); el.classList.add('act'); }