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

// ---------- ADMINS ----------
const admins = [
    { username: "Vivekvp4071@", password: "vivek4418" },
    { username: "admin2", password: "password123" },
    { username: "warden1", password: "warden123" }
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
            if (usernameLabel) usernameLabel.innerText = "Student ID / Username";
            if (usernameInput) usernameInput.placeholder = "Enter Student ID or Username";
        } else {
            btnAdmin.classList.add("active-role");
            btnStudent.classList.remove("active-role");
            if (usernameLabel) usernameLabel.innerText = "Admin Username";
            if (usernameInput) usernameInput.placeholder = "Enter Admin Username";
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
        let gender = document.getElementById("regGender").value;
        let branch = document.getElementById("regBranch").value;
        let division = document.getElementById("regDivision").value;
        let username = document.getElementById("regUsername").value.trim();
        let password = document.getElementById("regPassword").value;

        let regError = document.getElementById("regError");
        regError.innerText = "";

        try {
            const snapshot = await db.collection("students").get();
            const students = snapshot.docs.map(doc => doc.data());

            let idExists = students.some(s => (s.studentId || "").toLowerCase() === studentId.toLowerCase());
            let usernameExists = students.some(s => (s.username || "").toLowerCase() === username.toLowerCase());
            let emailExists = students.some(s => (s.email || "").toLowerCase() === email);
            let isAdminName = admins.some(a => a.username.toLowerCase() === username.toLowerCase());

            if (idExists) {
                regError.innerText = "ID Card Already Exists";
                return;
            }
            if (usernameExists || username.toLowerCase() === "student" || isAdminName) {
                regError.innerText = "Username already exists.";
                return;
            }
            if (emailExists) {
                regError.innerText = "Email ID already exists";
                return;
            }

            await db.collection("students").add({
                studentId, rollNo, name, email, gender, branch, division, username, password
            });

            alert("Registration Successful! Please Login.");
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

        let studentId = document.getElementById("fpStudentId").value.trim();
        let email = document.getElementById("fpEmail").value.trim().toLowerCase();
        let newPassword = document.getElementById("fpNewPassword").value;
        let confirmPassword = document.getElementById("fpConfirmPassword").value;
        let fpError = document.getElementById("fpError");
        fpError.innerText = "";

        if (newPassword !== confirmPassword) {
            fpError.innerText = "Passwords do not match!";
            return;
        }

        try {
            const snapshot = await db.collection("students").get();
            const foundDoc = snapshot.docs.find(doc => {
                const s = doc.data();
                return (s.studentId || "").toLowerCase() === studentId.toLowerCase() &&
                       (s.email || "").toLowerCase() === email;
            });

            if (!foundDoc) {
                fpError.innerText = "The Student ID or Email ID is incorrect!";
                return;
            }

            await db.collection("students").doc(foundDoc.id).update({ password: newPassword });

            alert("Password Reset Successful! Ab naye password se login karo.");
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
        let username = document.getElementById("username").value.trim();
        let password = document.getElementById("password").value;
        let errorEl = document.getElementById("error");
        errorEl.innerText = "";

        if (role === "student") {
            try {
                const snapshot = await db.collection("students").get();
                const students = snapshot.docs.map(doc => doc.data());

                let foundStudent = students.find(
                    s => ((s.username || "").toLowerCase() === username.toLowerCase() ||
                          (s.studentId || "").toLowerCase() === username.toLowerCase()) &&
                          s.password === password
                );

                if ((username === "student" && password === "student123") || foundStudent) {
                    sessionStorage.setItem("userRole", "student");
                    sessionStorage.setItem("studentName", foundStudent ? foundStudent.name : "Student");
                    sessionStorage.setItem("studentId", foundStudent ? foundStudent.studentId : "DEMO-01");
                    sessionStorage.setItem("studentRollNo", foundStudent ? foundStudent.rollNo : "N/A");
                    sessionStorage.setItem("studentEmail", foundStudent ? foundStudent.email : "N/A");
                    sessionStorage.setItem("studentGender", foundStudent ? foundStudent.gender : "N/A");
                    sessionStorage.setItem("studentBranch", foundStudent ? foundStudent.branch : "N/A");
                    sessionStorage.setItem("studentDivision", foundStudent ? foundStudent.division : "N/A");
                    sessionStorage.setItem("studentUsername", foundStudent ? foundStudent.username : "student");
                    window.location.href = "Student_login.html";
                } else {
                    errorEl.innerText = "Invalid Student ID / Username or Password!";
                }
            } catch (err) {
                errorEl.innerText = "Login error: " + err.message;
            }
        } else if (role === "admin") {
            let foundAdmin = admins.find(
                a => a.username === username && a.password === password
            );

            if (foundAdmin) {
                sessionStorage.setItem("userRole", "admin");
                sessionStorage.setItem("adminUsername", foundAdmin.username);
                window.location.href = "Admin_login.html";
            } else {
                errorEl.innerText = "Invalid Username or Password!";
            }
        } else {
            errorEl.innerText = "Invalid Username or Password!";
        }
    });
}

// ---------- LOGOUT ----------
function logout() {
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
    if (sessionStorage.getItem("userRole") !== "student") {
        window.location.href = "index.html";
    }

    complaintForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        try {
            let complaint = {
                createdAt: Date.now(),
                studentId: sessionStorage.getItem("studentId") || "N/A",
                rollNo: sessionStorage.getItem("studentRollNo") || "N/A",
                student: sessionStorage.getItem("studentName") || "Student",
                email: sessionStorage.getItem("studentEmail") || "N/A",
                gender: sessionStorage.getItem("studentGender") || "N/A",
                branch: sessionStorage.getItem("studentBranch") || "N/A",
                division: sessionStorage.getItem("studentDivision") || "N/A",
                studentUsername: sessionStorage.getItem("studentUsername") || "student",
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
    if (sessionStorage.getItem("userRole") !== "student") {
        window.location.href = "index.html";
    }

    const welcomeEl = document.getElementById("welcomeStudent");
    if (welcomeEl) {
        welcomeEl.innerText = "Welcome to Student Dashboard!";
    }

    let currentUsername = sessionStorage.getItem("studentUsername") || "student";

    db.collection("complaints")
        .orderBy("createdAt", "desc")
        .onSnapshot(function (snapshot) {
            studentTable.innerHTML = "";
            snapshot.forEach(function (doc) {
                const item = doc.data();
                if (item.studentUsername !== currentUsername) return;

                let imgHTML = item.image
                    ? `<img src="${item.image}" alt="Complaint Image" class="complaint-thumb" onclick="openImage('${doc.id}')">`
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
}

// ---------- ADMIN DASHBOARD ----------
const adminTable = document.getElementById("adminComplaints");

if (adminTable) {
    if (sessionStorage.getItem("userRole") !== "admin") {
        window.location.href = "index.html";
    }

    displayComplaints();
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
                    <td>${escapeHTML(item.branch || "N/A")}</td>
                    <td>${escapeHTML(item.division || "N/A")}</td>
                    <td>${escapeHTML(item.gender || "N/A")}</td>
                    <td>${escapeHTML(item.email || "N/A")}</td>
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
        button.textContent = "👁";
        button.setAttribute("aria-label", "Show password");
    }
}