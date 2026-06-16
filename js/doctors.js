/* ===== Doctors Data & UI ===== */

const DOCTORS = [
  { id: 1, name: 'Dr. Sarah Mitchell', specialty: 'Cardiologist', experience: '12 Years', rating: 4.9, reviews: 324, image: '👩‍⚕️', available: true, nextSlot: 'Today, 3:00 PM', hospital: 'City Heart Care', fee: 1500, about: 'Board-certified cardiologist specializing in preventive cardiology, heart failure, and cardiac imaging with over 12 years of clinical experience.', timings: ['9:00 AM','11:00 AM','2:00 PM','4:00 PM'], tags: ['Heart Disease','Cardiac Surgery','ECG','Hypertension'] },
  { id: 2, name: 'Dr. James Rodriguez', specialty: 'Neurologist', experience: '15 Years', rating: 4.8, reviews: 412, image: '👨‍⚕️', available: true, nextSlot: 'Today, 5:00 PM', hospital: 'NeuroMind Institute', fee: 1800, about: 'Expert neurologist with extensive experience in epilepsy, stroke management, and neurodegenerative diseases.', timings: ['10:00 AM','12:00 PM','3:00 PM','5:00 PM'], tags: ['Epilepsy','Stroke','Migraine','Parkinson\'s'] },
  { id: 3, name: 'Dr. Priya Sharma', specialty: 'Pediatrician', experience: '8 Years', rating: 4.9, reviews: 528, image: '👩‍⚕️', available: false, nextSlot: 'Tomorrow, 9:00 AM', hospital: 'Little Stars Children\'s Hospital', fee: 1200, about: 'Compassionate pediatrician dedicated to child health, growth monitoring, and preventive care for newborns to adolescents.', timings: ['9:00 AM','11:00 AM','4:00 PM','6:00 PM'], tags: ['Child Health','Vaccination','Growth','Nutrition'] },
  { id: 4, name: 'Dr. Michael Chen', specialty: 'Orthopedic', experience: '20 Years', rating: 4.7, reviews: 289, image: '👨‍⚕️', available: true, nextSlot: 'Today, 2:00 PM', hospital: 'Bone & Joint Clinic', fee: 2000, about: 'Renowned orthopedic surgeon specializing in joint replacement, sports injuries, and minimally invasive spine surgery.', timings: ['8:00 AM','10:00 AM','1:00 PM','3:00 PM'], tags: ['Joint Replacement','Sports Injury','Spine','Arthritis'] },
  { id: 5, name: 'Dr. Emily Watson', specialty: 'Dermatologist', experience: '10 Years', rating: 4.8, reviews: 635, image: '👩‍⚕️', available: true, nextSlot: 'Today, 4:30 PM', hospital: 'Skin Glow Clinic', fee: 1300, about: 'Expert dermatologist offering advanced treatments for skin conditions, cosmetic procedures, and hair restoration therapies.', timings: ['9:30 AM','11:30 AM','2:30 PM','4:30 PM'], tags: ['Skin Care','Acne','Hair Loss','Cosmetic'] },
  { id: 6, name: 'Dr. Omar Hassan', specialty: 'Gastroenterologist', experience: '14 Years', rating: 4.6, reviews: 198, image: '👨‍⚕️', available: true, nextSlot: 'Tomorrow, 11:00 AM', hospital: 'Digestive Health Centre', fee: 1700, about: 'Experienced gastroenterologist offering comprehensive care for digestive disorders, liver diseases, and endoscopic procedures.', timings: ['10:00 AM','12:00 PM','3:00 PM','5:00 PM'], tags: ['Stomach','Liver','Colonoscopy','IBS'] },
  { id: 7, name: 'Dr. Ananya Patel', specialty: 'Gynecologist', experience: '11 Years', rating: 4.9, reviews: 842, image: '👩‍⚕️', available: true, nextSlot: 'Today, 1:00 PM', hospital: 'Women\'s Care Hospital', fee: 1600, about: 'Dedicated gynecologist and obstetrician providing comprehensive women\'s health services, prenatal care, and family planning.', timings: ['9:00 AM','11:00 AM','1:00 PM','3:00 PM'], tags: ['Women\'s Health','Pregnancy','Family Planning','PCOS'] },
  { id: 8, name: 'Dr. Robert Kim', specialty: 'Psychiatrist', experience: '13 Years', rating: 4.7, reviews: 156, image: '👨‍⚕️', available: false, nextSlot: 'Tomorrow, 2:00 PM', hospital: 'MindWell Clinic', fee: 2200, about: 'Compassionate psychiatrist specializing in anxiety, depression, ADHD, and stress management using evidence-based therapies.', timings: ['11:00 AM','1:00 PM','3:00 PM','5:00 PM'], tags: ['Anxiety','Depression','ADHD','Therapy'] },
  { id: 9, name: 'Dr. Lisa Thompson', specialty: 'Ophthalmologist', experience: '9 Years', rating: 4.8, reviews: 267, image: '👩‍⚕️', available: true, nextSlot: 'Today, 6:00 PM', hospital: 'ClearVision Eye Centre', fee: 1400, about: 'Skilled ophthalmologist offering treatments for glaucoma, cataract, retinal disorders, and LASIK consultations.', timings: ['9:00 AM','11:00 AM','3:00 PM','6:00 PM'], tags: ['Cataract','Glaucoma','LASIK','Retina'] },
];

const SPECIALTIES = ['All', 'Cardiologist', 'Neurologist', 'Pediatrician', 'Orthopedic', 'Dermatologist', 'Gastroenterologist', 'Gynecologist', 'Psychiatrist', 'Ophthalmologist'];

/* ── Render Doctor Card ── */
function renderDoctorCard(doc) {
  const avail = doc.available
    ? `<span class="availability-badge available"><span class="availability-dot"></span> Available</span>`
    : `<span class="availability-badge busy"><span class="availability-dot"></span> Busy</span>`;
  const stars = '★'.repeat(Math.floor(doc.rating)) + (doc.rating % 1 >= 0.5 ? '½' : '');
  const tags = doc.tags.slice(0,3).map(t => `<span class="tag tag-blue">${t}</span>`).join('');
  return `
<div class="doctor-card scroll-up" data-id="${doc.id}">
  <div class="doctor-card-top">
    <div class="doctor-avatar">${doc.image}</div>
  </div>
  <div class="doctor-card-body">
    <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px;">
      <div>
        <div class="doctor-name">${doc.name}</div>
        <div class="doctor-specialty">${doc.specialty}</div>
        <div class="doctor-hospital">🏥 ${doc.hospital}</div>
      </div>
      ${avail}
    </div>
    <div class="rating doctor-rating">
      <span class="stars">${stars}</span>
      <span class="rating-score">${doc.rating}</span>
      <span class="rating-count">(${doc.reviews.toLocaleString()} reviews)</span>
    </div>
    <div class="doctor-meta">
      <div class="doctor-meta-item">🎓 <span>${doc.experience}</span></div>
      <div class="doctor-meta-item">⏰ <span>${doc.nextSlot}</span></div>
    </div>
    <div class="doctor-tags">${tags}</div>
    <div class="doctor-fee">
      <div>
        <div class="doctor-fee-label">Consultation Fee</div>
        <div class="doctor-fee-amount">₹${doc.fee.toLocaleString()}</div>
      </div>
      <div class="doctor-next-slot">Next: ${doc.nextSlot}</div>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-primary btn-sm flex-1" onclick="openAppointmentModal(${doc.id})">📅 Book Now</button>
      <button class="btn btn-ghost btn-sm" onclick="openDoctorModal(${doc.id})">View Profile</button>
    </div>
  </div>
</div>`;
}

/* ── Render All ── */
function renderDoctors(list) {
  const grid = document.getElementById('doctorsGrid');
  if (!grid) return;
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">👨‍⚕️</div><div class="empty-title">No doctors found</div><div class="empty-desc">Try adjusting your search or filter.</div><button class="btn btn-primary" onclick="resetFilters()">Clear Filters</button></div>`;
    return;
  }
  grid.innerHTML = list.map(renderDoctorCard).join('');
  if (window.initScrollAnimations) initScrollAnimations();
}

/* ── Filter ── */
let activeSpecialty = 'All';
let searchQuery = '';

function filterDoctors() {
  let list = DOCTORS;
  if (activeSpecialty !== 'All') list = list.filter(d => d.specialty === activeSpecialty);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q) ||
      d.hospital.toLowerCase().includes(q) ||
      d.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  renderDoctors(list);
}

window.resetFilters = function() {
  activeSpecialty = 'All';
  searchQuery = '';
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.toggle('active', c.dataset.specialty === 'All'));
  const inp = document.getElementById('doctorSearch');
  if (inp) inp.value = '';
  filterDoctors();
};

/* ── Specialty Filter Chips ── */
function initSpecialtyFilter() {
  const bar = document.getElementById('specialtyFilter');
  if (!bar) return;
  bar.innerHTML = SPECIALTIES.map(s =>
    `<button class="filter-chip${s === 'All' ? ' active' : ''}" data-specialty="${s}">${s}</button>`
  ).join('');
  bar.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      bar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeSpecialty = chip.dataset.specialty;
      filterDoctors();
    });
  });
}

/* ── Search ── */
function initDoctorSearch() {
  const inp = document.getElementById('doctorSearch');
  if (!inp) return;
  inp.addEventListener('input', () => {
    searchQuery = inp.value.trim();
    filterDoctors();
  });
}

/* ── Doctor Detail Modal ── */
window.openDoctorModal = function(id) {
  const doc = DOCTORS.find(d => d.id === id);
  if (!doc) return;
  const overlay = document.getElementById('doctorModal');
  if (!overlay) return;
  const modal = overlay.querySelector('.modal');
  const stars = '★'.repeat(Math.floor(doc.rating));
  modal.querySelector('.modal-body').innerHTML = `
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:5rem;margin-bottom:12px;">${doc.image}</div>
      <h2 style="font-weight:700;font-size:1.5rem;margin-bottom:4px;">${doc.name}</h2>
      <p style="color:var(--primary-blue);font-weight:600;margin-bottom:4px;">${doc.specialty}</p>
      <p style="color:var(--text-secondary);font-size:.875rem;margin-bottom:12px;">🏥 ${doc.hospital}</p>
      <div class="rating" style="justify-content:center;margin-bottom:16px;">
        <span class="stars">${stars}</span>
        <span class="rating-score">${doc.rating}</span>
        <span class="rating-count">(${doc.reviews} reviews)</span>
      </div>
    </div>
    <div style="background:var(--bg-secondary);border-radius:16px;padding:20px;margin-bottom:20px;">
      <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.8;">${doc.about}</p>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
      <div style="background:var(--bg-secondary);border-radius:12px;padding:16px;text-align:center;">
        <div style="font-size:1.5rem;font-weight:800;background:var(--gradient-primary);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${doc.experience}</div>
        <div style="font-size:.75rem;color:var(--text-secondary);">Experience</div>
      </div>
      <div style="background:var(--bg-secondary);border-radius:12px;padding:16px;text-align:center;">
        <div style="font-size:1.5rem;font-weight:800;color:var(--primary-blue);">₹${doc.fee}</div>
        <div style="font-size:.75rem;color:var(--text-secondary);">Consultation Fee</div>
      </div>
    </div>
    <div style="margin-bottom:20px;">
      <h4 style="font-weight:600;margin-bottom:12px;">Available Slots</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${doc.timings.map(t => `<span style="padding:6px 14px;border:1.5px solid var(--primary-blue);border-radius:20px;font-size:.8rem;color:var(--primary-blue);font-weight:500;">${t}</span>`).join('')}
      </div>
    </div>
    <button class="btn btn-primary btn-block" onclick="closeModal('doctorModal');openAppointmentModal(${doc.id})">📅 Book Appointment</button>`;
  overlay.classList.add('active');
};

/* ── Appointment Modal (from doctor) ── */
window.openAppointmentModal = function(id) {
  const ROOT2 = window.location.pathname.includes('/pages/') ? '' : 'pages/';
  window.location.href = `${ROOT2}appointments.html?doctor=${id}`;
};

/* ── Close Modal ── */
window.closeModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
};

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initSpecialtyFilter();
  initDoctorSearch();
  renderDoctors(DOCTORS);

  // Close modal on overlay click
  document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', (e) => { if (e.target === o) o.classList.remove('active'); });
  });

  // Check for URL params (search)
  const params = new URLSearchParams(window.location.search);
  const sq = params.get('search');
  if (sq) {
    searchQuery = sq;
    const inp = document.getElementById('doctorSearch');
    if (inp) inp.value = sq;
    filterDoctors();
  }
});
