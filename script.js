
const doctors = [
    {
        id: 1,
        name: "Dr. Aarav Mehta",
        specialty: "Cardiology",
        experience: "12 years experience",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500"
    },
    {
        id: 2,
        name: "Dr. Priya Sharma",
        specialty: "Neurology",
        experience: "10 years experience",
        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500"
    },
    {
        id: 3,
        name: "Dr. Rohan Patel",
        specialty: "Orthopedics",
        experience: "8 years experience",
        image: "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?w=500"
    },
    {
        id: 4,
        name: "Dr. Ananya Shah",
        specialty: "Pediatrics",
        experience: "9 years experience",
        image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=500"
    },
    {
        id: 5,
        name: "Dr. Karan Desai",
        specialty: "General Medicine",
        experience: "11 years experience",
        image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=500"
    }
];

const doctorGrid = document.getElementById("doctorGrid");
const doctorSelect = document.getElementById("doctorSelect");
const appointmentForm = document.getElementById("appointmentForm");

const toast = document.getElementById("toast");

let appointments = [];

try {
    const saved = JSON.parse(
        localStorage.getItem("carePointAppointments") || "[]"
    );

    if (Array.isArray(saved)) {
        appointments = saved.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.phone === "string" &&
            typeof item.email === "string" &&
            typeof item.doctor === "string" &&
            typeof item.date === "string" &&
            typeof item.time === "string"
        );
    }
} catch {
    appointments = [];
}

// Prevent HTML injection in displayed user details
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Show notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}

// Save appointment data
function saveAppointments() {
    localStorage.setItem(
        "carePointAppointments",
        JSON.stringify(appointments)
    );
}

// Set minimum appointment date to today
const today = new Date();
const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

const dateInput = document.getElementById("appointmentDate");
dateInput.min = localToday;

// Populate doctor selection
function populateDoctorSelect() {
    doctorSelect.innerHTML =
        '<option value="">Choose a doctor</option>';

    doctors.forEach(doctor => {
        const option = document.createElement("option");

        option.value = doctor.id;
        option.textContent =
            `${doctor.name} - ${doctor.specialty}`;

        doctorSelect.appendChild(option);
    });
}

// Display doctor cards
function displayDoctors() {

    const search = document.getElementById("doctorSearch")
        .value.trim().toLowerCase();

    const specialty = document.getElementById("specialtyFilter").value;

    const filtered = doctors.filter(doctor => {

        const matchesSearch =
            doctor.name.toLowerCase().includes(search) ||
            doctor.specialty.toLowerCase().includes(search);

        const matchesSpecialty =
            specialty === "All" ||
            doctor.specialty === specialty;

        return matchesSearch && matchesSpecialty;
    });

    document.getElementById("noDoctors").hidden =
        filtered.length !== 0;

    doctorGrid.innerHTML = filtered.map(doctor => `
        <article class="doctor-card">

            <img src="${doctor.image}"
                 alt="${escapeHTML(doctor.name)}"
                 loading="lazy">

            <div class="doctor-info">

                <h3>${escapeHTML(doctor.name)}</h3>

                <p class="specialty">
                    ${escapeHTML(doctor.specialty)}
                </p>

                <p class="experience">
                    ${escapeHTML(doctor.experience)}
                </p>

                <button data-book-doctor="${doctor.id}">
                    Book Appointment →
                </button>

            </div>
        </article>
    `).join("");
}

// Search doctors
document.getElementById("doctorSearch")
    .addEventListener("input", displayDoctors);

// Filter doctors
document.getElementById("specialtyFilter")
    .addEventListener("change", displayDoctors);

// Select doctor from profile card
doctorGrid.addEventListener("click", event => {

    const button = event.target.closest("[data-book-doctor]");

    if (!button) return;

    doctorSelect.value = button.dataset.bookDoctor;

    document.getElementById("appointments")
        .scrollIntoView({ behavior: "smooth" });

    showToast("Doctor selected. Complete the appointment form.");
});

// Book appointment
appointmentForm.addEventListener("submit", event => {

    event.preventDefault();

    if (!appointmentForm.reportValidity()) return;

    const name = document.getElementById("patientName")
        .value.trim();

    const phone = document.getElementById("patientPhone")
        .value.trim();

    const email = document.getElementById("patientEmail")
        .value.trim();

    const doctorId = Number(doctorSelect.value);

    const date = dateInput.value;

    const time = document.getElementById("appointmentTime")
        .value;

    const reason = document.getElementById("reason")
        .value.trim();

    const doctor = doctors.find(item => item.id === doctorId);

    if (!doctor) {
        showToast("Please select a valid doctor.");
        return;
    }

    // Validate mobile number
    if (!/^[6-9]\d{9}$/.test(phone)) {
        showToast("Enter a valid 10-digit mobile number.");
        return;
    }

    // Validate date
    if (!date || date < localToday) {
        showToast("Please select today or a future date.");
        return;
    }

    // Prevent duplicate preferred booking
    const duplicate = appointments.some(item =>
        item.date === date &&
        item.time === time &&
        item.doctor === doctor.name &&
        item.status !== "Cancelled"
    );

    if (duplicate) {
        showToast("You already requested this doctor at this time.");
        return;
    }

    const appointment = {
        id: "CP" + Date.now(),
        name: name,
        phone: phone,
        email: email,
        doctor: doctor.name,
        specialty: doctor.specialty,
        date: date,
        time: time,
        reason: reason,
        status: "Requested"
    };

    appointments.unshift(appointment);

    saveAppointments();

    displayAppointments();

    appointmentForm.reset();

    showToast("Appointment request submitted successfully!");

    document.getElementById("myAppointments")
        .scrollIntoView({ behavior: "smooth" });
});

// Display appointments
function displayAppointments() {

    const appointmentList =
        document.getElementById("appointmentList");

    if (appointments.length === 0) {

        appointmentList.innerHTML = `
            <div class="empty-appointments">
                <h3>No appointment requests yet.</h3>
                <p>Your bookings will appear here.</p>
            </div>
        `;

        return;
    }

    appointmentList.innerHTML = appointments.map(item => `
        <article class="appointment-record">

            <h3>${escapeHTML(item.doctor)}</h3>

            <p>
                Patient: ${escapeHTML(item.name)}<br>
                Specialty: ${escapeHTML(item.specialty || "")}<br>
                Date: ${escapeHTML(item.date)}<br>
                Preferred time: ${escapeHTML(item.time)}<br>
                Booking ID: ${escapeHTML(item.id)}
            </p>

            <span class="status">
                ${escapeHTML(item.status)}
            </span>

            ${item.status !== "Cancelled" ? `
                <button class="cancel-btn"
                    data-cancel="${escapeHTML(item.id)}">
                    Cancel Request
                </button>
            ` : ""}

        </article>
    `).join("");
}

// Cancel appointment request
document.getElementById("appointmentList")
    .addEventListener("click", event => {

        const button = event.target.closest("[data-cancel]");

        if (!button) return;

        const id = button.dataset.cancel;

        const appointment = appointments.find(
            item => item.id === id
        );

        if (!appointment || appointment.status === "Cancelled") {
            return;
        }

        if (confirm("Are you sure you want to cancel this request?")) {

            appointment.status = "Cancelled";

            saveAppointments();

            displayAppointments();

            showToast("Appointment request cancelled.");
        }
    });

// Initial setup
populateDoctorSelect();
displayDoctors();
displayAppointments();
