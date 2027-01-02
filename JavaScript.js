// ---------- FIREBASE SETUP ----------
const firebaseConfig = {
    apiKey: "AIzaSyA_4g0Fy9Hvyd3fQw3TgugVkohwP7TG7Pc",
    authDomain: "student-voice-portal-10a81.firebaseapp.com",
    projectId: "student-voice-portal-10a81",
    storageBucket: "student-voice-portal-10a81.firebasestorage.app",
    messagingSenderId: "645689126698",
    appId: "1:645689126698:web:01f5e8a0fc6dbc116ab853",
    measurementId: "G-T7Z5Q3PQX6"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Replace this with the EXACT admin email you just added in Firebase Authentication
const ADMIN_EMAILS = [
    "vivekvp4071p@gmail.com"
];

// ---------- ROLE SWITCH ----------
function setRole(role) {
    document.getElementById("role").value = role;

    const btnStudent = document.getElementById("btnStudent");
    const btnAdmin = document.getElementById("btnAdmin");
    const usernameLabel = document.getElementById("usernameLabel");
    const usernameInput = document.getElementById("username");

    if (btnStudent && btnAdmin) {
        if (role === "student") {
            btnStudent.classList.add("active-role");
            btnAdmin.classList.remove("active-role");
            if (usernameLabel) usernameLabel.innerText = "Student Email";
            if (usernameInput) usernameInput.placeholder = "Enter Registered Email";
        } else {
            btnAdmin.classList.add("active-role");
            btnStudent.classList.remove("active-role");
            if (usernameLabel) usernameLabel.innerText = "Admin Email";
            if (usernameInput) usernameInput.placeholder = "Enter Admin Email";
        }
    }
}

// ---------- STUDENT REGISTRATION ----------
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        let studentId = document.getElementById("regStudentId").value.trim();
        let rollNo = document.getElementById("regRollNo").value.trim();
        let name = document.getElementById("regName").value.trim();
        let email = document.getElementById("regEmail").value.trim().toLowerCase();
        let mobile = document.getElementById("regMobile").value.trim();
        let gender = document.getElementById("regGender").value;
        let branch = document.getElementById("regBranch").value;
        let division = document.getElementById("regDivision").value;
        let username = document.getElementById("regUsername").value.trim();
        let password = document.getElementById("regPassword").value;
        let confirmPassword = document.getElementById("regConfirmPassword").value;

        let regError = document.getElementById("regError");
        regError.innerText = "";

        if (password !== confirmPassword) {
            regError.innerText = "Passwords do not match!";
            return;
        }

        

        try {
            // 1. Create secure login in Firebase Auth
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const uid = userCredential.user.uid;

            // 2. Save profile details in Firestore (NO password stored)
            await db.collection("students").doc(uid).set({
                studentId, rollNo, name, email, mobile, gender, branch, division, username
            });

            alert("Registration Successful! Please Login.");
            await auth.signOut();
            window.location.href = "index.html";
        } catch (err) {
            regError.innerText = "Error: " + err.message;
        }
    });
}

// ---------- FORGOT PASSWORD ----------
const forgotPasswordForm = document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        let email = document.getElementById("fpEmail").value.trim().toLowerCase();
        let fpError = document.getElementById("fpError");
        fpError.innerText = "";

        try {
            await auth.sendPasswordResetEmail(email);
            alert("Password reset link sent! Check your Email inbox.");
            window.location.href = "index.html";
        } catch (err) {
            fpError.innerText = "Error: " + err.message;
        }
    });
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        let role = document.getElementById("role").value;
        let email = document.getElementById("username").value.trim().toLowerCase();
        let password = document.getElementById("password").value;
        let errorEl = document.getElementById("error");
        errorEl.innerText = "";

        try {
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            if (role === "admin") {
                if (ADMIN_EMAILS.includes(user.email.toLowerCase())) {
                    sessionStorage.setItem("userRole", "admin");
                    sessionStorage.setItem("adminEmail", user.email);
                    window.location.href = "Admin_login.html";
                } else {
                    await auth.signOut();
                    errorEl.innerText = "This account does not have Admin access!";
                }
            } else {
                const doc = await db.collection("students").doc(user.uid).get();
                const s = doc.exists ? doc.data() : {};

                sessionStorage.setItem("userRole", "student");
                sessionStorage.setItem("studentName", s.name || "Student");
                sessionStorage.setItem("studentId", s.studentId || "N/A");
                sessionStorage.setItem("studentRollNo", s.rollNo || "N/A");
                sessionStorage.setItem("studentEmail", user.email);
                sessionStorage.setItem("studentMobile", s.mobile || "N/A");
                sessionStorage.setItem("studentGender", s.gender || "N/A");
                sessionStorage.setItem("studentBranch", s.branch || "N/A");
                sessionStorage.setItem("studentDivision", s.division || "N/A");
                sessionStorage.setItem("studentUsername", s.username || user.email);
                window.location.href = "Student_login.html";
            }
        } catch (err) {
            errorEl.innerText = "Login failed: " + err.message;
        }
    });
}

// ---------- LOGOUT ----------
async function logout() {
    await auth.signOut();
    sessionStorage.clear();
    window.location.href = "index.html";
}

// ---------- IMAGE PREVIEW (Auto-compress for Firestore 1MB limit) ----------
const imageInput = document.getElementById("complaintImage");
const imagePreview = document.getElementById("imagePreview");
let selectedImageBase64 = "";

if (imageInput) {
    imageInput.addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement("canvas");
                    const maxWidth = 800;
                    const scale = Math.min(1, maxWidth / img.width);
                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    selectedImageBase64 = canvas.toDataURL("image/jpeg", 0.7);
                    if (imagePreview) {
                        imagePreview.src = selectedImageBase64;
                        imagePreview.style.display = "block";
                    }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        } else {
            selectedImageBase64 = "";
            if (imagePreview) {
                imagePreview.style.display = "none";
            }
        }
    });
}

// ---------- SUBMIT COMPLAINT ----------
const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
    auth.onAuthStateChanged(function (user) {
        if (!user) {
            window.location.href = "index.html";
        }
    });

    complaintForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const user = auth.currentUser;
        if (!user) {
            alert("Please login first!");
            window.location.href = "index.html";
            return;
        }

        try {
            let complaint = {
                createdAt: Date.now(),
                uid: user.uid,
                studentId: sessionStorage.getItem("studentId") || "N/A",
                rollNo: sessionStorage.getItem("studentRollNo") || "N/A",
                student: sessionStorage.getItem("studentName") || "Student",
                email: user.email,
                mobile: sessionStorage.getItem("studentMobile") || "N/A",
                gender: sessionStorage.getItem("studentGender") || "N/A",
                branch: sessionStorage.getItem("studentBranch") || "N/A",
                division: sessionStorage.getItem("studentDivision") || "N/A",
                studentUsername: sessionStorage.getItem("studentUsername") || user.email,
                category: document.getElementById("category").value,
                title: document.getElementById("title").value,
                location: document.getElementById("location").value,
                description: document.getElementById("description").value,
                image: selectedImageBase64,
                status: "Pending"
            };

            await db.collection("complaints").add(complaint);

            alert("Complaint Submitted Successfully!");
            window.location.href = "Student_login.html";
        } catch (err) {
            alert("Submit failed! Error: " + err.message);
        }
    });
}

// ---------- STUDENT DASHBOARD ----------
const studentTable = document.getElementById("studentComplaints");

if (studentTable) {
    auth.onAuthStateChanged(function (user) {
        if (!user) {
            window.location.href = "index.html";
            return;
        }

        const welcomeEl = document.getElementById("welcomeStudent");
        if (welcomeEl) {
            welcomeEl.innerText = "Welcome to Student Dashboard!";
        }

        db.collection("complaints")
            .where("email", "==", user.email)
            .onSnapshot(function (snapshot) {
                studentTable.innerHTML = "";
                const docs = snapshot.docs
                    .map(doc => ({ id: doc.id, ...doc.data() }))
                    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

                docs.forEach(function (item) {
                    let imgHTML = item.image
                        ? `<img src="${item.image}" alt="Complaint Image" class="complaint-thumb" onclick="openImage('${item.id}')">`
                        : "No Image";

                    studentTable.innerHTML += `
                    <tr>
                        <td>${escapeHTML(item.title)}</td>
                        <td>${escapeHTML(item.category)}</td>
                        <td>${escapeHTML(item.location)}</td>
                        <td>${imgHTML}</td>
                        <td>${escapeHTML(item.status)}</td>
                    </tr>
                    `;
                });
            });
    });
}

// ---------- ADMIN DASHBOARD ----------
const adminTable = document.getElementById("adminComplaints");

if (adminTable) {
    auth.onAuthStateChanged(function (user) {
        if (!user || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
            window.location.href = "index.html";
            return;
        }
        displayComplaints();
    });
}

function displayComplaints() {
    let table = document.getElementById("adminComplaints");
    if (!table) return;

    db.collection("complaints")
        .orderBy("createdAt", "desc")
        .onSnapshot(function (snapshot) {
            table.innerHTML = "";
            snapshot.forEach(function (doc) {
                const item = doc.data();
                const docId = doc.id;

                let imgHTML = item.image
                    ? `<img src="${item.image}" alt="Complaint Image" class="complaint-thumb" onclick="openImage('${docId}')">`
                    : "No Image";

                table.innerHTML += `
                <tr>
                    <td>${escapeHTML(item.studentId || "N/A")}</td>
                    <td>${escapeHTML(item.rollNo || "N/A")}</td>
                    <td>${escapeHTML(item.student)}</td>
                    <td>${escapeHTML(item.division || "N/A")}</td>
                    <td>${escapeHTML(item.gender || "N/A")}</td>
                    <td>${escapeHTML(item.title)}</td>
                    <td>${escapeHTML(item.category)}</td>
                    <td>${escapeHTML(item.location)}</td>
                    <td>${escapeHTML(item.description)}</td>
                    <td>${imgHTML}</td>
                    <td>${escapeHTML(item.status)}</td>
                    <td>
                        <select onchange="updateStatus('${docId}', this.value)">
                            <option ${item.status === "Pending" ? "selected" : ""}>Pending</option>
                            <option ${item.status === "In Progress" ? "selected" : ""}>In Progress</option>
                            <option ${item.status === "Resolved" ? "selected" : ""}>Resolved</option>
                        </select>
                    </td>
                    <td><button onclick="deleteComplaint('${docId}')" style="background:red;">Delete</button></td>
                </tr>
                `;
            });
        });
}

async function updateStatus(docId, status) {
    try {
        await db.collection("complaints").doc(docId).update({ status: status });
    } catch (err) {
        alert("Status update failed: " + err.message);
    }
}

async function deleteComplaint(docId) {
    if (!confirm("Do you want to delete this complaint?")) return;
    try {
        await db.collection("complaints").doc(docId).delete();
    } catch (err) {
        alert("Delete failed: " + err.message);
    }
}

async function openImage(docId) {
    const doc = await db.collection("complaints").doc(docId).get();
    if (doc.exists && doc.data().image) {
        const win = window.open();
        win.document.write(`<img src="${doc.data().image}" style="max-width:100%;">`);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (ch) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch];
    });
}

function togglePasswordVisibility() {
    const password = document.getElementById("password");
    const button = document.getElementById("togglePassword");

    if (password.type === "password") {
        password.type = "text";
        button.textContent = "🙈";
        button.setAttribute("aria-label", "Hide password");
    } else {
        password.type = "password";
        button.textContent = "👁️";
        button.setAttribute("aria-label", "Show password");
    }
}