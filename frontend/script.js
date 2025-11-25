// =================================================================
// 0. CEK OTENTIKASI (REDIRECT JIKA BELUM LOGIN)
// =================================================================
const token = localStorage.getItem("authToken");
if (!token) {
    window.location.href = "login.html";
}

// =================================================================
// 1. KONFIGURASI & HELPER
// =================================================================

const BASE_URL = "http://127.0.0.1:8000";
const API_URL_KERETA = `${BASE_URL}/api/kereta/`;
const API_URL_TIKET = `${BASE_URL}/api/tiket/`;
// TAMBAHKAN VARIABEL GLOBAL untuk menyimpan harga tiket saat ini
let currentTicketPrice = 0;

// Helper Header Auth
function getAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Token ${localStorage.getItem("authToken")}`
    };
}

// Helper Parsing Tanggal
const parseDate = (dateString) => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
};

// Helper Hitung Total di Modal Edit
function calculateTotalEdit() {
    const jumlah = parseInt(document.getElementById('edit-jumlah').value) || 0;
    const hargaSatuan = parseFloat(document.getElementById('edit-harga-satuan').value) || 0;
    document.getElementById('edit-total-harga-display').textContent = (jumlah * hargaSatuan).toLocaleString();
}

// Helper untuk format jam dari backend
function formatJam(jamString) {
    if (!jamString) return '00:00';
    
    // Jika format dari backend adalah "HH:MM:SS"
    if (jamString.includes(':')) {
        // Ambil hanya jam dan menit (HH:MM)
        return jamString.substring(0, 5);
    }
    
    // Jika format lain, return as is
    return jamString;
}

// Helper untuk parse jam dari backend (jika format ISO atau datetime)
function parseJamFromDateTime(dateTimeString) {
    if (!dateTimeString) return '00:00';
    
    // Jika format: "2024-01-15T08:00:00Z" atau "2024-01-15 08:00:00"
    if (dateTimeString.includes('T') || dateTimeString.includes(' ')) {
        const date = new Date(dateTimeString);
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }
    
    // Jika sudah format "HH:MM:SS"
    if (dateTimeString.match(/^\d{2}:\d{2}:\d{2}$/)) {
        return dateTimeString.substring(0, 5);
    }
    
    return dateTimeString;
}

// =================================================================
// 2. INISIALISASI HALAMAN
// =================================================================

document.addEventListener("DOMContentLoaded", () => {
    
    // Set Tanggal Default Hari Ini
    const today = new Date().toISOString().split("T")[0];
    const inputTanggal = document.getElementById("tanggal");
    if (inputTanggal) {
        inputTanggal.min = today;
        inputTanggal.value = today;
    }

    // Muat Data Awal
    loadKereta();      
    getAllPemesanan(); 

    // Event Listeners Form
    document.getElementById("formCari").addEventListener("submit", handleSearch);
    document.getElementById("jumlah").addEventListener("input", updateHargaPemesanan);
    document.getElementById("jumlah").addEventListener("change", updateHargaPemesanan);
    document.getElementById("formPemesanan").addEventListener("submit", submitPemesanan);
    document.getElementById("formEdit").addEventListener("submit", submitEditPemesanan);
    document.getElementById('edit-jumlah').addEventListener('input', calculateTotalEdit);
    
    // Tombol Logout
    document.getElementById("btn-logout").addEventListener("click", () => {
        if (confirm("Keluar dari Asia Express Admin?")) {
            localStorage.removeItem("authToken");
            window.location.href = "login.html";
        }
    });

    // Tombol Reset Pencarian (Kecil di bawah form)
    const btnReset = document.getElementById("btn-reset-cari");
    if (btnReset) btnReset.addEventListener("click", resetFormPencarian);
    
    // ✅ TOMBOL KEMBALI KE HOME (Setelah Pesan)
    const btnKembali = document.getElementById("btn-kembali");
    if (btnKembali) {
        btnKembali.addEventListener("click", () => {
            // 1. Sembunyikan Struk
            document.getElementById("pesanan-terakhir").style.display = "none";
            
            // 2. Reset Form & Tampilan ke Awal
            resetFormPencarian();

            // 3. Scroll ke paling atas agar user melihat form lagi
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});

// =================================================================
// 3. FUNGSI LOAD & TAMPILKAN DATA
// =================================================================

function loadKereta() {
    fetch(API_URL_KERETA, { headers: getAuthHeaders() })
        .then(res => {
            if (res.status === 401) {
                alert("Sesi login habis."); window.location.href = "login.html";
            }
            return res.json();
        })
        .then(data => {
            // Tampilkan data normal (tanpa filter)
            tampilkanKereta(data, ""); 
        })
        .catch(err => {
            document.getElementById("jadwalContainerList").innerHTML = 
                `<div class="alert alert-danger">Gagal memuat data: ${err.message}</div>`;
        });
}

function tampilkanKereta(keretaList, infoPencarian = "") {
    const container = document.getElementById("jadwalContainerList");
    const infoContainer = document.getElementById("infoMessageContainer");
    const btnBackEmpty = document.getElementById("btnBackEmpty");
    
    container.innerHTML = "";
    
    const displayList = keretaList.slice(0, 10); 
    const tanggalInput = document.getElementById("tanggal").value;

    // Atur Pesan Info
    if (keretaList.length === 0) {
        infoContainer.innerHTML = `<div class="alert alert-warning text-center">${infoPencarian || "Jadwal tidak ditemukan."}</div>`;
        if (btnBackEmpty) btnBackEmpty.style.display = "block";
    } else {
        if (infoPencarian) {
            infoContainer.innerHTML = `<div class="alert alert-success text-center">${infoPencarian}</div>`;
            if (btnBackEmpty) btnBackEmpty.style.display = "block"; 
        } else {
            // Tampilan Normal
            infoContainer.innerHTML = `<div class="alert alert-info text-center">Menampilkan ${displayList.length} jadwal keberangkatan.</div>`;
            if (btnBackEmpty) btnBackEmpty.style.display = "none";
        }
    }

    displayList.forEach(k => {
        const isExactDate = k.tanggal === tanggalInput;
        const isPremium = k.kelas === 'Premium';

        const item = document.createElement("div");
        item.className = "list-group-item list-group-item-action d-flex justify-content-between align-items-center mb-3 shadow-sm rounded";
        item.innerHTML = `
            <div class="text-center me-4" style="min-width: 100px;">
                <span class="fs-4 fw-bold">${k.jam_berangkat}</span>
                <div class="small text-muted">Berangkat</div>
                <div class="small"><i class="fas fa-arrow-right text-primary"></i></div>
                <span class="fs-6">${k.jam_tiba}</span>
            </div>
            <div class="flex-grow-1">
                <h5 class="mb-1 fw-bold text-primary">${k.nama_kereta}</h5>
                <p class="mb-1 text-muted fw-bold">${k.asal} &rarr; ${k.tujuan}</p>
                <div>
                    <span class="badge ${isExactDate ? 'bg-success' : 'bg-secondary'}">📅 ${k.tanggal}</span>
                    <span class="badge ${isPremium ? 'bg-warning text-dark' : 'bg-primary'}">${k.kelas}</span>
                </div>
            </div>
            <div class="text-end" style="min-width: 140px;">
                <span class="fs-5 fw-bold text-success d-block mb-2">Rp ${k.harga.toLocaleString()}</span>
                <button class="btn btn-outline-primary w-100" onclick="pesanTiket(${k.id}, ${k.harga})">Pilih</button>
            </div>
        `;
        container.appendChild(item);
    });
}

// =================================================================
// 4. PENCARIAN & RESET
// =================================================================

function handleSearch(e) {
    e.preventDefault();

    const asal = document.getElementById("asal").value;
    const tujuan = document.getElementById("tujuan").value;
    const tanggalInput = document.getElementById("tanggal").value;
    const kelasCari = document.getElementById("kelas").value;

    const tanggalCari = parseDate(tanggalInput);
    const lowerBound = new Date(tanggalCari); lowerBound.setDate(tanggalCari.getDate() - 1);
    const upperBound = new Date(tanggalCari); upperBound.setDate(tanggalCari.getDate() + 2);

    fetch(API_URL_KERETA, { headers: getAuthHeaders() })
        .then(res => res.json())
        .then(data => {
            let hasil = [];
            let info = "";

            // Filter RUTE
            const dataRute = data.filter(k => k.asal === asal && k.tujuan === tujuan);

            if (dataRute.length === 0) {
                tampilkanKereta([], `Rute ${asal} ke ${tujuan} tidak ditemukan.`);
                return;
            }

            // 1. Exact Match
            const exact = dataRute.filter(k => k.tanggal === tanggalInput && k.kelas === kelasCari);
            
            if (exact.length > 0) {
                hasil = exact;
                info = `Ditemukan ${hasil.length} jadwal sesuai kriteria.`;
            } else {
                // 2. Same Date
                const dateMatch = dataRute.filter(k => k.tanggal === tanggalInput);
                if (dateMatch.length > 0) {
                    hasil = dateMatch;
                    info = `Kelas ${kelasCari} habis. Menampilkan kelas lain.`;
                } else {
                    // 3. Window Match
                    const windowMatch = dataRute.filter(k => {
                        const d = parseDate(k.tanggal);
                        return d >= lowerBound && d <= upperBound;
                    });
                    if (windowMatch.length > 0) {
                        hasil = windowMatch;
                        info = `Jadwal tanggal ${tanggalInput} kosong. Menampilkan H-1 s/d H+2.`;
                    } else {
                        // 4. All Route
                        hasil = dataRute;
                        info = `Menampilkan semua jadwal rute ini.`;
                    }
                }
            }

            hasil.sort((a, b) => {
                const dA = parseDate(a.tanggal); const dB = parseDate(b.tanggal);
                if (dA - dB !== 0) return dA - dB;
                return a.jam_berangkat.localeCompare(b.jam_berangkat);
            });

            tampilkanKereta(hasil, info);
        });
}

// ✅ FUNGSI RESET LENGKAP
function resetFormPencarian() {
    console.log("🔄 Mereset form dan tampilan...");
    
    // 1. Reset Form Input
    document.getElementById("formCari").reset();
    document.getElementById("tanggal").value = new Date().toISOString().split("T")[0];
    
    // 2. Kosongkan Pesan Info
    document.getElementById("infoMessageContainer").innerHTML = "";
    document.getElementById("btnBackEmpty").style.display = "none";
    
    // 3. Sembunyikan Struk (Jaga-jaga)
    document.getElementById("pesanan-terakhir").style.display = "none";

    // 4. Muat Ulang Data Normal
    loadKereta();
}

// =================================================================
// 5. PEMESANAN (PESAN & STRUK)
// =================================================================

// GANTI FUNGSI pesanTiket YANG LAMA DENGAN INI:
function pesanTiket(keretaId, harga) {
    // Simpan harga tiket ke variabel global
    currentTicketPrice = harga;
    
    document.getElementById("keretaId").value = keretaId;
    document.getElementById("formPemesanan").reset();
    
    // Tampilkan harga awal (1 tiket)
    updateHargaPemesanan();
    
    new bootstrap.Modal(document.getElementById("pesanModal")).show();
}

// TAMBAHKAN FUNGSI BARU INI:
function updateHargaPemesanan() {
    const jumlah = parseInt(document.getElementById("jumlah").value) || 1;
    const totalHarga = currentTicketPrice * jumlah;
    
    // Update tampilan harga dengan format yang lebih jelas
    document.getElementById("hargaInfo").innerHTML = `
        <div class="mt-2 p-2 bg-light rounded">
            <div class="d-flex justify-content-between">
                <span>Harga per Tiket:</span>
                <strong>Rp ${currentTicketPrice.toLocaleString('id-ID')}</strong>
            </div>
            <div class="d-flex justify-content-between">
                <span>Jumlah Tiket:</span>
                <strong>${jumlah} tiket</strong>
            </div>
            <hr class="my-2">
            <div class="d-flex justify-content-between text-primary">
                <span><strong>TOTAL HARGA:</strong></span>
                <strong class="fs-5">Rp ${totalHarga.toLocaleString('id-ID')}</strong>
            </div>
        </div>
    `;
}

// GANTI BAGIAN INI DI FUNGSI submitPemesanan:
function submitPemesanan(e) {
    e.preventDefault();
    const jumlah = parseInt(document.getElementById("jumlah").value);
    
    // GANTI CARA AMBIL HARGA - Gunakan variabel global, bukan parsing text
    const harga = currentTicketPrice; // GUNAKAN VARIABEL GLOBAL
    
    const data = {
        nama_penumpang: document.getElementById("nama").value,
        nik: document.getElementById("nik").value,
        no_telp: document.getElementById("telp").value,
        jumlah: jumlah,
        total_harga: jumlah * harga,
        kereta: parseInt(document.getElementById("keretaId").value)
    };
    
    // ... sisanya tetap sama

    fetch(API_URL_TIKET, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) throw new Error("Gagal order.");
        return res.json();
    })
    .then(result => {
        // Tutup Modal
        bootstrap.Modal.getInstance(document.getElementById("pesanModal")).hide();
        
        // Tampilkan Struk
        const struk = document.getElementById("pesanan-terakhir");
        struk.style.display = "block";
        
        document.getElementById("nama-output").innerText = data.nama_penumpang;
        document.getElementById("nik-output").innerText = data.nik;
        document.getElementById("telp-output").innerText = data.no_telp;
        document.getElementById("jumlah-output").innerText = data.jumlah;
        document.getElementById("harga-output").innerText = data.total_harga.toLocaleString();
        document.getElementById("id-output").innerText = result.id;
        
        // Scroll ke Struk
        struk.scrollIntoView({ behavior: 'smooth' });
        
        // Refresh Admin Table
        getAllPemesanan();
    })
    .catch(err => alert(err.message));
}

// =================================================================
// 6. ADMIN: EDIT & HAPUS
// =================================================================

function getAllPemesanan() {
    fetch(API_URL_TIKET, { headers: getAuthHeaders() })
    .then(res => res.json())
    .then(data => {
        const tbody = document.getElementById("tabelPemesanan");
        if (!tbody) return;
        tbody.innerHTML = "";
        document.getElementById("totalPemesanan").innerText = data.length;
        data.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));

        data.forEach((item, i) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${i+1}</td>
                <td>${item.nama_penumpang}</td>
                <td>${item.nik}</td>
                <td>${item.no_telp}</td>
                <td>${item.jumlah}</td>
                <td>Rp ${item.total_harga.toLocaleString()}</td>
                <td>${new Date(item.created_at).toLocaleString()}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="bukaEditPemesanan(${item.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="bukaHapusNama('${item.nama_penumpang}', ${item.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(row);
        });
    });
}

function bukaEditPemesanan(id) {
    fetch(`${API_URL_TIKET}${id}/`, { headers: getAuthHeaders() })
    .then(res => res.json())
    .then(dt => {
        fetch(`${API_URL_KERETA}${dt.kereta}/`, { headers: getAuthHeaders() })
        .then(res => res.json())
        .then(dk => {
            document.getElementById('edit-id').value = dt.id;
            document.getElementById('edit-kereta-id').value = dt.kereta;
            document.getElementById('edit-harga-satuan').value = dk.harga;
            
            document.getElementById('edit-nama').value = dt.nama_penumpang;
            document.getElementById('edit-nik').value = dt.nik;
            document.getElementById('edit-telp').value = dt.no_telp;
            document.getElementById('edit-jumlah').value = dt.jumlah;
            
            calculateTotalEdit();
            new bootstrap.Modal(document.getElementById('modalEdit')).show();
        });
    });
}

function submitEditPemesanan(e) {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const total = parseInt(document.getElementById('edit-jumlah').value) * parseFloat(document.getElementById('edit-harga-satuan').value);

    const body = {
        nama_penumpang: document.getElementById('edit-nama').value,
        nik: document.getElementById('edit-nik').value,
        no_telp: document.getElementById('edit-telp').value,
        jumlah: parseInt(document.getElementById('edit-jumlah').value),
        total_harga: total,
        kereta: parseInt(document.getElementById('edit-kereta-id').value),
    };

    fetch(`${API_URL_TIKET}${id}/`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
    }).then(res => {
        if(res.ok) {
            alert("Update Berhasil");
            bootstrap.Modal.getInstance(document.getElementById("modalEdit")).hide();
            getAllPemesanan();
        }
    });
}

function bukaHapusNama(nama, id) {
    document.getElementById("hapus-id-nama").value = id;
    document.getElementById("hapus-nama-label").textContent = nama;
    new bootstrap.Modal(document.getElementById("modalHapusNama")).show();
}

function konfirmasiHapus() {
    const id = document.getElementById("hapus-id-nama").value;
    fetch(`${API_URL_TIKET}${id}/`, { method: "DELETE", headers: getAuthHeaders() })
    .then(() => {
        alert("Terhapus");
        bootstrap.Modal.getInstance(document.getElementById("modalHapusNama")).hide();
        getAllPemesanan();
    });
}

// Fungsi untuk mereset tampilan kembali ke awal
function resetHome() {
    console.log("🔄 Resetting Home...");

    // 1. Sembunyikan Struk Pemesanan (jika sedang terbuka)
    const struk = document.getElementById("pesanan-terakhir");
    if(struk) struk.style.display = "none";

    // 2. Reset Form Pencarian (Hapus isian user)
    const form = document.getElementById("formCari");
    if(form) form.reset();

    // 3. Set Tanggal kembali ke Hari Ini
    const today = new Date().toISOString().split("T")[0];
    const inputTanggal = document.getElementById("tanggal");
    if(inputTanggal) inputTanggal.value = today;

    // 4. Hapus Pesan Info Hasil Pencarian
    document.getElementById("infoMessageContainer").innerHTML = "";
    
    // 5. Sembunyikan Tombol Back Tambahan (jika ada)
    const btnBackEmpty = document.getElementById("btnBackEmpty");
    if(btnBackEmpty) btnBackEmpty.style.display = "none";

    // 6. Scroll halaman ke paling atas
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 7. Muat Ulang Semua Data Kereta (Tampilan Normal)
    loadKereta();
}

// Tombol Reset Pencarian (Kecil di bawah form)
    const btnReset = document.getElementById("btn-reset-cari");
    if (btnReset) btnReset.addEventListener("click", resetFormPencarian);

    // ✅ PERUBAHAN UTAMA DI SINI: Tombol Kembali Setelah Hasil Pencarian
    const btnBackEmpty = document.getElementById("btnBackEmpty");
    if (btnBackEmpty) {
        btnBackEmpty.addEventListener("click", resetFormPencarian);
    }
    
    // ✅ TOMBOL KEMBALI KE HOME (Setelah Pesan)
    const btnKembali = document.getElementById("btn-kembali");
    if (btnKembali) {
        btnKembali.addEventListener("click", () => {
            // 1. Sembunyikan Struk
            document.getElementById("pesanan-terakhir").style.display = "none";
            
            // 2. Reset Form & Tampilan ke Awal
            resetFormPencarian(); // Ini yang mereset semua
            
            // 3. Scroll ke paling atas agar user melihat form lagi
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

document.addEventListener('DOMContentLoaded', function() {
    const logoutButton = document.getElementById('btnLogout');

    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            const konfirmasi = confirm("Apakah Anda yakin ingin keluar dari sesi ASIA EXPRESS?");
            
            if (konfirmasi) {
                localStorage.removeItem('userLoggedIn');
                alert("Anda telah berhasil Logout. (Simulasi)");
                
                window.location.href = 'login.html'; 
            }
        });
    }
});
   

