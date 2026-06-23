/**
 * RR Learning Platform - Feedback Analysis Application Controller
 */// Global state variables
let nlpModel = null;
let activeUser = null; // { role, id, name, details }
let currentView = 'student-feedback-view';
let selectedRating = 5; // Default rating selected
let selectedEmotion = ""; // Selected student emotion
let activeLanguage = 'en'; // en, es, fr, de
let tutorQuestionsAskedToday = 0;
let tutorTopicsLearned = new Set();
let tutorRecentConversations = [];
// Persistent Collections (initialized from LocalStorage or defaults)
let feedbackEntries = [];
let studentRoster = [];
let teacherRoster = [];
let subjectsList = [];
let systemLogs = [];
let charts = {};

// Default academic subjects
const DEFAULT_SUBJECTS = [
    "Artificial Intelligence",
    "Internet of Things (IoT)",
    "Machine Learning",
    "Data Science",
    "Python Programming"
];

// Default teacher profiles (Tamil Faculty Profiles)
const DEFAULT_TEACHERS = [
    { id: "T001", name: "Dr. R.Raashik Kamardeen", department: "Computer Science", subject: "Artificial Intelligence" },
    { id: "T002", name: "Dr. D.Spencer Deva  Anand", department: "Computer Science", subject: "Internet of Things (IoT)" },
    { id: "T003", name: "Dr. S. Anand", department: "Computer Science", subject: "Machine Learning" },
    { id: "T004", name: "Dr. R. Sumeon", department: "Information Technology", subject: "Data Science" },
    { id: "T005", name: "Dr. S. Kelvin", department: "Computer Science", subject: "Python Programming" },
    { id: "T006", name: "Dr. A. Iniyan", department: "Information Technology", subject: "Python Programming" },
    { id: "T007", name: "Dr. R. Jenisha Viji", department: "Information Technology", subject: "Internet of Things (IoT)" },
    { id: "T008", name: "Dr. N.Mohamed Nainar", department: "Business Administration", subject: "Python Programming" }
];

// Default student profiles
const DEFAULT_STUDENTS = [
    { student_id: "ST001", student_name: "Student_1", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST002", student_name: "Student_2", department: "Computer Science", course: "MSc Data Science", semester: "Semester 2" },
    { student_id: "ST003", student_name: "Student_3", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST004", student_name: "Student_4", department: "Information Technology", course: "BCA", semester: "Semester 1" },
    { student_id: "ST005", student_name: "Student_5", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST006", student_name: "Student_6", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST007", student_name: "Student_7", department: "Information Technology", course: "BCA", semester: "Semester 1" },
    { student_id: "ST008", student_name: "Student_8", department: "Computer Science", course: "MSc Data Science", semester: "Semester 2" },
    { student_id: "ST009", student_name: "Student_9", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST010", student_name: "Student_10", department: "Business Administration", course: "BBA", semester: "Semester 4" },
    { student_id: "ST011", student_name: "Student_11", department: "Business Administration", course: "BBA", semester: "Semester 4" },
    { student_id: "ST012", student_name: "Student_12", department: "Computer Science", course: "MSc Data Science", semester: "Semester 2" },
    { student_id: "ST013", student_name: "Student_13", department: "Information Technology", course: "BCA", semester: "Semester 1" },
    { student_id: "ST014", student_name: "Student_14", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST015", student_name: "Student_15", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST016", student_name: "Student_16", department: "Computer Science", course: "MSc Data Science", semester: "Semester 2" },
    { student_id: "ST017", student_name: "Student_17", department: "Computer Science", course: "BCA", semester: "Semester 3" },
    { student_id: "ST018", student_name: "Student_18", department: "Information Technology", course: "BCA", semester: "Semester 1" },
    { student_id: "ST019", student_name: "Student_19", department: "Business Administration", course: "BBA", semester: "Semester 4" },
    { student_id: "ST020", student_name: "Student_20", department: "Business Administration", course: "BBA", semester: "Semester 4" }
];

// Multilingual translations dictionary
const LANGUAGE_DICT = {
    'nav-txt-submit': { en: "Submit Feedback", es: "Enviar Comentarios", fr: "Envoyer Retours", de: "Feedback Senden" },
    'nav-txt-reviews': { en: "Review Feedback", es: "Revisar Comentarios", fr: "Consulter Retours", de: "Berichte Senden" },
    'nav-txt-analytics': { en: "Feedback Analytics", es: "Análisis de Comentarios", fr: "Analyses Retours", de: "Feedback-Analysen" },
    'nav-txt-tutor': { en: "AI Tutor Helper", es: "Tutor Asistente IA", fr: "Tuteur Assistant IA", de: "KI-Tutor-Helfer" },
    'nav-txt-admin': { en: "Admin Control Panel", es: "Panel Admin", fr: "Panneau Admin", de: "Admin-System" },
    'nav-txt-logout': { en: "Log Out", es: "Cerrar Sesión", fr: "Se Déconnecter", de: "Abmelden" },
    
    'form-header-title': { en: "Feedback Evaluation Form", es: "Formulario de Evaluación", fr: "Formulaire d'Évaluation", de: "Feedback-Evaluierungsformular" },
    'form-course-lbl': { en: "Course / Semester", es: "Curso / Semestre", fr: "Cours / Semestre", de: "Kurs / Semester" },
    'form-instructor-lbl': { en: "Professor Name", es: "Nombre del Profesor", fr: "Nom du Professeur", de: "Professor Name" },
    'form-subject-lbl': { en: "Subject", es: "Materia", fr: "Matière", de: "Fach" },
    'form-rating-lbl': { en: "Rating", es: "Calificación", fr: "Évaluation", de: "Bewertung" },
    'form-text-lbl': { en: "Feedback Comment", es: "Comentario", fr: "Commentaire", de: "Feedback-Kommentar" },
    'fb-submit-btn': { en: "Submit Feedback", es: "Enviar Evaluación", fr: "Soumettre Retours", de: "Absenden" },
    
    'form-history-title': { en: "My Feedback Submission History", es: "Mi Historial de Comentarios", fr: "Mon Historique de Retours", de: "Mein Feedback-Verlauf" },
    'form-history-desc': { en: "You can review or delete your pending feedback records before final aggregation.", es: "Puede revisar o eliminar sus registros pendientes antes de la agregación.", fr: "Vous pouvez examiner ou supprimer vos retours en cours.", de: "Sie können Ihre ausstehenden Feedbacks vor der Auswertung prüfen." },
    
    'login-title-txt': { en: "RR Learning Platform", es: "Plataforma RR Learn", fr: "Plateforme RR Learn", de: "RR Lernplattform" },
    'login-subtitle-txt': { en: "Student Feedback Analysis System", es: "Sistema de Análisis de Comentarios", fr: "Système d'Analyse des Retours", de: "Feedback-Analysesystem" },
    'login-user-lbl': { en: "Username", es: "Usuario", fr: "Nom d'utilisateur", de: "Benutzername" },
    'login-pass-lbl': { en: "Password", es: "Contraseña", fr: "Mot de passe", de: "Kennwort" },
    'login-role-lbl': { en: "Select Role", es: "Seleccionar Rol", fr: "Sélectionner le Rôle", de: "Rolle Auswählen" },
    'login-profile-lbl': { en: "Select Student Profile", es: "Seleccionar Perfil de Estudiante", fr: "Sélectionner le Profil", de: "Profil Auswählen" },
    'login-submit-btn': { en: "Access Platform", es: "Acceder a la Plataforma", fr: "Accéder à la Plateforme", de: "Anmelden" },
    
    'invalid-password-text': { en: "❌ Invalid Password! Please check your credentials and try again.", es: "❌ ¡Contraseña inválida! Inténtelo de nuevo.", fr: "❌ Mot de passe invalide! Veuillez réessayer.", de: "❌ Ungültiges Passwort! Bitte versuchen Sie es erneut." }
};

// AI Tutor state
let tutorStyle = 'standard'; // standard, eli5, deep
let voiceOutputEnabled = false;
let speechRecognition = null;
let isRecording = false;

// --- ON LOAD INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize NLP Model
    nlpModel = new FeedbackNLP();

    // 2. Load lists from LocalStorage or defaults
    loadLocalStorageData();

    // 3. Populate student dropdown on Login Page
    populateLoginDropdowns();

    // 4. Bind view navigation links
    const navItems = document.querySelectorAll('.nav-menu .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const targetView = item.getAttribute('data-view');
            switchView(targetView);
        });
    });

    // 5. Setup rating stars hover/click behaviors
    setupFeedbackRatingSelector();

    // 6. Initialize Voice
    initVoiceRecognition();

    // 7. Auto-fill student ID on dropdown selection change
    const profileSelect = document.getElementById('login-student-profile');
    if (profileSelect) {
        profileSelect.addEventListener('change', (e) => {
            document.getElementById('login-username').value = e.target.value;
        });
    }

    // 8. Populate dynamic subject lists everywhere
    populateSubjectDropdowns();

    // Force Login overlay visible
    switchView('student-feedback-view');
});

// --- LOCAL STORAGE STATE ENGINE ---
function loadLocalStorageData() {
    const storedFB = localStorage.getItem('rr_feedback_entries');
    if (storedFB) {
        feedbackEntries = JSON.parse(storedFB);
    } else {
        if (typeof studentDataset !== 'undefined') {
            feedbackEntries = [...studentDataset];
            localStorage.setItem('rr_feedback_entries', JSON.stringify(feedbackEntries));
        } else {
            feedbackEntries = [];
        }
    }

    const storedStudents = localStorage.getItem('rr_student_roster');
    if (storedStudents) {
        studentRoster = JSON.parse(storedStudents);
    } else {
        studentRoster = [...DEFAULT_STUDENTS];
        localStorage.setItem('rr_student_roster', JSON.stringify(studentRoster));
    }

    const storedTeachers = localStorage.getItem('rr_teacher_roster');
    if (storedTeachers) {
        teacherRoster = JSON.parse(storedTeachers);
    } else {
        teacherRoster = [...DEFAULT_TEACHERS];
        localStorage.setItem('rr_teacher_roster', JSON.stringify(teacherRoster));
    }

    const storedSubjects = localStorage.getItem('rr_subjects_list');
    if (storedSubjects) {
        subjectsList = JSON.parse(storedSubjects);
    } else {
        subjectsList = [...DEFAULT_SUBJECTS];
        localStorage.setItem('rr_subjects_list', JSON.stringify(subjectsList));
    }

    const storedLogs = localStorage.getItem('rr_system_logs');
    if (storedLogs) {
        systemLogs = JSON.parse(storedLogs);
    } else {
        systemLogs = [
            `[${new Date().toLocaleDateString()} 09:00:00] Platform initialized. Roster databases configured.`,
            `[${new Date().toLocaleDateString()} 09:05:00] ML Model engines parsed successfully.`
        ];
        localStorage.setItem('rr_system_logs', JSON.stringify(systemLogs));
    }

    // Increment website visitor count on page reload
    let visitors = parseInt(localStorage.getItem('rr_visitors_count') || '352');
    visitors += 1;
    localStorage.setItem('rr_visitors_count', visitors.toString());
}

function persistFeedbackData() {
    localStorage.setItem('rr_feedback_entries', JSON.stringify(feedbackEntries));
}

function persistStudentRoster() {
    localStorage.setItem('rr_student_roster', JSON.stringify(studentRoster));
}

function persistTeacherRoster() {
    localStorage.setItem('rr_teacher_roster', JSON.stringify(teacherRoster));
}

function addSystemLog(activity) {
    const timestamp = new Date().toLocaleTimeString();
    const date = new Date().toLocaleDateString();
    systemLogs.unshift(`[${date} ${timestamp}] ${activity}`);
    if (systemLogs.length > 50) systemLogs.pop();
    localStorage.setItem('rr_system_logs', JSON.stringify(systemLogs));
}

function populateSubjectDropdowns() {
    const filterSub = document.getElementById('filter-subject');
    if (filterSub) {
        filterSub.innerHTML = '<option value="all">All Subjects</option>';
        subjectsList.forEach(subj => {
            const opt = document.createElement('option');
            opt.value = subj;
            opt.textContent = subj;
            filterSub.appendChild(opt);
        });
    }
}

// --- AUTHENTICATION & ROUTING MODULE ---
function populateLoginDropdowns() {
    const loginSelect = document.getElementById('login-student-profile');
    loginSelect.innerHTML = '';
    
    studentRoster.forEach(student => {
        const option = document.createElement('option');
        option.value = student.student_id;
        option.textContent = `${student.student_name} (${student.course})`;
        loginSelect.appendChild(option);
    });

    if (document.getElementById('login-role').value === 'student' && studentRoster.length > 0) {
        document.getElementById('login-username').value = studentRoster[0].student_id;
    }
}

function toggleLoginStudentDropdown(role) {
    const group = document.getElementById('login-student-select-group');
    const usernameEl = document.getElementById('login-username');
    if (role === 'student') {
        group.style.display = 'flex';
        const studentProfileEl = document.getElementById('login-student-profile');
        if (studentProfileEl && studentProfileEl.value) {
            usernameEl.value = studentProfileEl.value;
        } else if (studentRoster.length > 0) {
            usernameEl.value = studentRoster[0].student_id;
        }
    } else {
        group.style.display = 'none';
        usernameEl.value = role; // prefill default roles usernames e.g. "teacher" or "admin"
    }
}

function handlePlatformLogin() {
    const usernameEl = document.getElementById('login-username');
    const passwordEl = document.getElementById('login-password');
    const roleEl = document.getElementById('login-role');
    const studentProfileEl = document.getElementById('login-student-profile');

    const username = usernameEl.value.trim();
    const password = passwordEl.value.trim();
    const role = roleEl.value;

    let isValid = false;

    // Password matches default requirements
    if (role === 'student' && password === '0517') {
        isValid = true;
    } else if (role === 'teacher' && password === '0525') {
        isValid = true;
    } else if (role === 'admin' && password === '0527') {
        isValid = true;
    }

    if (!isValid) {
        addSystemLog(`WARNING: Failed login attempt for Role: ${role} using invalid credentials.`);
        triggerInvalidPasswordToast();
        return;
    }

    // SUCCESSFUL AUTHENTICATION ACTIONS
    const loginOverlay = document.getElementById('login-screen');
    loginOverlay.classList.add('hidden');

    const navStudentSubmit = document.getElementById('nav-student-submit');
    const navTeacherReviews = document.getElementById('nav-teacher-reviews');
    const navTeacherAnalytics = document.getElementById('nav-teacher-analytics');
    const navSharedTutor = document.getElementById('nav-shared-tutor');
    const navAdminControl = document.getElementById('nav-admin-control');

    const sidebarAvatar = document.getElementById('sidebar-user-avatar');
    const sidebarName = document.getElementById('sidebar-user-name');
    const sidebarRole = document.getElementById('sidebar-user-role');

    if (role === 'student') {
        const targetId = studentProfileEl.value;
        const student = studentRoster.find(s => s.student_id === targetId);

        activeUser = {
            role: 'student',
            id: student.student_id,
            name: student.student_name,
            details: student
        };

        sidebarAvatar.textContent = student.student_name.substring(0, 2).toUpperCase(); 
        sidebarAvatar.style.background = 'linear-gradient(135deg, var(--accent-indigo), var(--accent-violet))';
        sidebarName.textContent = student.student_name;
        sidebarRole.textContent = `Student (${student.student_id})`;

        // Navigation Link constraints
        navStudentSubmit.style.display = 'flex';
        navTeacherReviews.style.display = 'none';
        navTeacherAnalytics.style.display = 'none';
        navSharedTutor.style.display = 'flex'; // Student-Only feature
        navAdminControl.style.display = 'none';

        // Load Student Views
        initStudentFeedbackPortal();
        initStudentTutorPortal();
        switchView('student-feedback-view');
        addSystemLog(`Student "${student.student_name}" logged in successfully.`);
    } else if (role === 'teacher') {
        activeUser = {
            role: 'teacher',
            id: 'FAC01',
            name: 'Faculty Reviewer'
        };

        sidebarAvatar.textContent = 'TR';
        sidebarAvatar.style.background = 'linear-gradient(135deg, var(--accent-cyan), var(--accent-amber))';
        sidebarName.textContent = 'Faculty Reviewer';
        sidebarRole.textContent = 'Teacher';

        navStudentSubmit.style.display = 'none';
        navTeacherReviews.style.display = 'flex';
        navTeacherAnalytics.style.display = 'flex';
        navSharedTutor.style.display = 'none'; // strictly restricted
        navAdminControl.style.display = 'none';

        // Load Teacher Views
        initTeacherReviewDashboard();
        switchView('teacher-reviews-view');
        addSystemLog(`Faculty member logged in successfully.`);
    } else if (role === 'admin') {
        activeUser = {
            role: 'admin',
            id: 'ADM01',
            name: 'Sys Admin'
        };

        sidebarAvatar.textContent = 'AD';
        sidebarAvatar.style.background = 'linear-gradient(135deg, var(--accent-rose), var(--accent-violet))';
        sidebarName.textContent = 'Sys Admin';
        sidebarRole.textContent = 'Administrator';

        navStudentSubmit.style.display = 'none';
        navTeacherReviews.style.display = 'none';
        navTeacherAnalytics.style.display = 'none';
        navSharedTutor.style.display = 'none'; // restricted
        navAdminControl.style.display = 'flex';

        // Load Admin Views
        initAdminControlPanel();
        switchView('admin-control-view');
        addSystemLog(`Administrator logged in successfully.`);
    }

    // Set platform text to default active language
    togglePlatformLanguage(activeLanguage);
}

function handlePlatformLogout() {
    const prevUser = activeUser ? activeUser.name : 'Unknown';
    activeUser = null;
    document.getElementById('login-password').value = '';
    
    const loginOverlay = document.getElementById('login-screen');
    loginOverlay.classList.remove('hidden');
    addSystemLog(`User "${prevUser}" logged out.`);
}

function triggerInvalidPasswordToast() {
    const toast = document.getElementById('invalid-password-popup');
    const container = document.getElementById('login-box-container');

    container.classList.add('shake');
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
        container.classList.remove('shake');
    }, 3000);
}

function switchView(viewId) {
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });
    document.querySelectorAll('.nav-menu .nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');
        currentView = viewId;
    }

    const navItem = document.querySelector(`.nav-menu .nav-item[data-view="${viewId}"]`);
    if (navItem) {
        navItem.classList.add('active');
    }

    const headerTitle = document.getElementById('current-view-title');
    const headerSubtitle = document.getElementById('current-view-subtitle');

    if (viewId === 'student-feedback-view') {
        headerTitle.textContent = activeLanguage === 'en' ? "Student Feedback Portal" : (activeLanguage === 'es' ? "Portal de Comentarios" : (activeLanguage === 'fr' ? "Portail de Retours" : "Feedback-Portal"));
        headerSubtitle.textContent = "Submit constructive feedback on teachers, subjects, and course experiences.";
    } else if (viewId === 'teacher-reviews-view') {
        headerTitle.textContent = "Teacher Feedback Review Dashboard";
        headerSubtitle.textContent = "Read feedback comments, satisfaction indexes, and sentiment scores.";
    } else if (viewId === 'teacher-analytics-view') {
        headerTitle.textContent = "Feedback Analytics Insights";
        headerSubtitle.textContent = "Visualize monthly aggregates, rating trends, and subject performance metrics.";
    } else if (viewId === 'tutor-view') {
        headerTitle.textContent = "AI Tutor Helper";
        headerSubtitle.textContent = "Draft study plans, generate summaries, and explain course concepts.";
    } else if (viewId === 'admin-control-view') {
        headerTitle.textContent = "Admin System Control Panel";
        headerSubtitle.textContent = "Manage student & teacher roster records, departments, and system configurations.";
    }

    // Redraw charts if active
    if (viewId === 'teacher-analytics-view') {
        renderTeacherCharts();
    } else if (viewId === 'admin-control-view') {
        renderAdminCharts();
    }
}

// --- STUDENT PORTAL LOGIC ---
function initStudentFeedbackPortal() {
    const detailsEl = document.getElementById('fb-course-details');
    detailsEl.value = `${activeUser.details.course} - ${activeUser.details.semester} (${activeUser.details.department})`;

    document.getElementById('fb-student-name').value = activeUser.name;
    document.getElementById('fb-student-dept').value = activeUser.details.department;

    const teacherSelect = document.getElementById('fb-teacher-select');
    teacherSelect.innerHTML = '';

    teacherRoster.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.name;
        option.textContent = `${teacher.name} (${teacher.subject})`;
        teacherSelect.appendChild(option);
    });

    if (teacherRoster.length > 0) {
        updateFeedbackSubjectDropdown(teacherRoster[0].name);
    }

    resetFeedbackForm();
    renderStudentHistoryList();
}

function selectEmotionBtn(emotion) {
    selectedEmotion = emotion;
    document.getElementById('fb-emotion-value').value = emotion;
    
    const btns = document.querySelectorAll('#fb-emotion-selector .emotion-btn');
    btns.forEach(btn => {
        if (btn.getAttribute('data-emotion') === emotion) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function updateFeedbackSubjectDropdown(teacherName) {
    const subjectSelect = document.getElementById('fb-subject-select');
    subjectSelect.innerHTML = '';

    const teacher = teacherRoster.find(t => t.name === teacherName);
    if (teacher) {
        const option = document.createElement('option');
        option.value = teacher.subject;
        option.textContent = teacher.subject;
        subjectSelect.appendChild(option);
    }
}

function setupFeedbackRatingSelector() {
    const stars = document.querySelectorAll('#fb-rating-stars-container .rating-star-btn');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const val = parseInt(star.getAttribute('data-val'));
            selectedRating = val;
            
            stars.forEach(s => {
                const sVal = parseInt(s.getAttribute('data-val'));
                if (sVal <= val) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
            
            const text = document.getElementById('fb-text-input').value;
            runRealTimeNLPAnalysis(text);
        });
    });

    stars.forEach(s => s.classList.add('active'));
    selectedRating = 5;
}

function runRealTimeNLPAnalysis(text) {
    const sentimentLbl = document.getElementById('live-sentiment-lbl');
    const categoryLbl = document.getElementById('live-category-lbl');
    const emotionLbl = document.getElementById('live-emotion-lbl');
    const satisfactionLbl = document.getElementById('live-satisfaction-lbl');

    if (text.length < 5) {
        sentimentLbl.className = 'tag-bubble neu';
        sentimentLbl.textContent = 'Neutral';
        categoryLbl.textContent = 'Teaching Quality';
        emotionLbl.textContent = 'Satisfied';
        satisfactionLbl.textContent = `${(selectedRating - 1) * 20 + 20}%`;
        return;
    }

    const sentimentInfo = nlpModel.analyzeSentiment(text);
    sentimentLbl.textContent = sentimentInfo.sentiment;
    sentimentLbl.className = 'tag-bubble';
    if (sentimentInfo.sentiment === 'Positive') sentimentLbl.classList.add('pos');
    else if (sentimentInfo.sentiment === 'Negative') sentimentLbl.classList.add('neg');
    else sentimentLbl.classList.add('neu');

    const category = nlpModel.classifyCategory(text);
    categoryLbl.textContent = category;

    const emotion = nlpModel.detectEmotion(text, sentimentInfo.sentiment);
    emotionLbl.textContent = emotion;

    const satisfactionScore = nlpModel.predictSatisfaction(selectedRating, sentimentInfo);
    satisfactionLbl.textContent = `${satisfactionScore}%`;
}

function submitStudentFeedback() {
    const teacherSelect = document.getElementById('fb-teacher-select');
    const subjectSelect = document.getElementById('fb-subject-select');
    const textInput = document.getElementById('fb-text-input');

    const teacher = teacherSelect.value;
    const subject = subjectSelect.value;
    const text = textInput.value.trim();

    if (!selectedEmotion) {
        alert("Before submitting feedback, you must select your current emotion from the emojis list!");
        return;
    }

    if (text.length < 10) {
        alert("Please enter a constructive feedback comment (minimum 10 characters).");
        return;
    }

    const sentimentInfo = nlpModel.analyzeSentiment(text);
    const submissionDate = new Date().toISOString().substring(0, 10);

    const feedbackRecord = {
        student_id: activeUser.id,
        student_name: activeUser.name,
        department: activeUser.details.department,
        course: activeUser.details.course,
        semester: activeUser.details.semester,
        teacher_name: teacher,
        subject: subject,
        feedback_text: text,
        emotion: selectedEmotion,
        rating: selectedRating,
        submission_date: submissionDate
    };

    const editingIndex = textInput.getAttribute('data-edit-index');
    if (editingIndex !== null && editingIndex !== '') {
        const idx = parseInt(editingIndex);
        feedbackEntries[idx] = feedbackRecord;
        alert("Feedback updated successfully!");
        addSystemLog(`Student "${activeUser.name}" edited feedback for Professor ${teacher}.`);
    } else {
        feedbackEntries.push(feedbackRecord);
        alert("Feedback submitted successfully!");
        addSystemLog(`Student "${activeUser.name}" submitted feedback for Professor ${teacher}.`);
    }

    persistFeedbackData();
    resetFeedbackForm();
    renderStudentHistoryList();
}

function resetFeedbackForm() {
    const textInput = document.getElementById('fb-text-input');
    textInput.value = '';
    textInput.removeAttribute('data-edit-index');

    document.getElementById('fb-submit-btn').textContent = activeLanguage === 'en' ? "Submit Feedback" : (activeLanguage === 'es' ? "Enviar Comentarios" : (activeLanguage === 'fr' ? "Soumettre Retours" : "Absenden"));

    const stars = document.querySelectorAll('#fb-rating-stars-container .rating-star-btn');
    stars.forEach(s => s.classList.add('active'));
    selectedRating = 5;

    selectedEmotion = "";
    document.getElementById('fb-emotion-value').value = "";
    const btns = document.querySelectorAll('#fb-emotion-selector .emotion-btn');
    btns.forEach(btn => btn.classList.remove('active'));

    runRealTimeNLPAnalysis('');
}

function renderStudentHistoryList() {
    const container = document.getElementById('student-history-list');
    container.innerHTML = '';

    const history = feedbackEntries.map((fb, index) => ({ fb, index }))
                                  .filter(item => item.fb.student_id === activeUser.id);

    if (history.length === 0) {
        container.innerHTML = `<div class="review-card" style="text-align:center; padding: 24px; color: var(--text-muted);">
            <i class="fa-regular fa-folder-open" style="font-size:32px; margin-bottom:12px; display:block;"></i>
            No previously submitted feedback entries.
        </div>`;
        return;
    }

    history.forEach(item => {
        const fb = item.fb;
        const index = item.index;

        const sentimentInfo = nlpModel.analyzeSentiment(fb.feedback_text);

        const card = document.createElement('div');
        card.className = 'history-item';
        card.innerHTML = `
            <div class="history-item-header">
                <span>Professor: <strong>${fb.teacher_name}</strong></span>
                <span>Date: ${fb.submission_date}</span>
            </div>
            <div class="history-item-text">"${fb.feedback_text}"</div>
            <div class="history-item-footer">
                <div>Rating: <strong class="history-rating">${fb.rating} ★</strong></div>
                <div>Status: <span class="tag-bubble pos" style="background: rgba(179,0,0,0.15); color: var(--accent-indigo);">Submitted</span></div>
                <div>Emotion: <strong style="color: var(--accent-rose);">${fb.emotion || '😐 Neutral'}</strong></div>
            </div>
            
            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:14px; padding-top:10px; border-top:1px dashed var(--border-glass);">
                <button class="inter-btn secondary" style="padding: 6px 12px; font-size:11px;" onclick="loadFeedbackToEdit(${index})">Edit</button>
                <button class="inter-btn primary" style="padding: 6px 12px; font-size:11px;" onclick="deleteFeedbackRecord(${index})">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function loadFeedbackToEdit(index) {
    const record = feedbackEntries[index];
    if (!record) return;

    document.getElementById('fb-teacher-select').value = record.teacher_name;
    updateFeedbackSubjectDropdown(record.teacher_name);
    document.getElementById('fb-subject-select').value = record.subject;
    
    selectedRating = record.rating;
    const stars = document.querySelectorAll('#fb-rating-stars-container .rating-star-btn');
    stars.forEach(s => {
        const val = parseInt(s.getAttribute('data-val'));
        if (val <= record.rating) s.classList.add('active');
        else s.classList.remove('active');
    });

    const textInput = document.getElementById('fb-text-input');
    textInput.value = record.feedback_text;
    textInput.setAttribute('data-edit-index', index);

    if (record.emotion) {
        selectEmotionBtn(record.emotion);
    }

    document.getElementById('fb-submit-btn').textContent = activeLanguage === 'en' ? "Save Updates" : "Guardar Cambios";

    runRealTimeNLPAnalysis(record.feedback_text);
    document.querySelector('.feedback-form-card').scrollIntoView({ behavior: 'smooth' });
}

function deleteFeedbackRecord(index) {
    if (confirm("Are you sure you want to withdraw and delete this feedback submission?")) {
        addSystemLog(`Student "${activeUser.name}" withdrew feedback submission.`);
        feedbackEntries.splice(index, 1);
        persistFeedbackData();
        renderStudentHistoryList();
        resetFeedbackForm();
    }
}

// --- TEACHER REVIEW PORTAL LOGIC ---
function initTeacherReviewDashboard() {
    const filterSub = document.getElementById('filter-subject');
    filterSub.innerHTML = '<option value="all">All Subjects</option>';
    
    subjectsList.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        filterSub.appendChild(option);
    });

    // Reset date fields
    document.getElementById('filter-start-date').value = '';
    document.getElementById('filter-end-date').value = '';
    document.getElementById('filter-department').value = 'all';

    filterTeacherReviews();
}

function filterTeacherReviews() {
    const subjectFilter = document.getElementById('filter-subject').value;
    const sentimentFilter = document.getElementById('filter-sentiment').value;
    const deptFilter = document.getElementById('filter-department').value;
    const startDateVal = document.getElementById('filter-start-date').value;
    const endDateVal = document.getElementById('filter-end-date').value;
    const searchVal = document.getElementById('reviews-search-input').value.toLowerCase();

    let filtered = feedbackEntries.filter(fb => {
        const matchesSearch = fb.feedback_text.toLowerCase().includes(searchVal) ||
                              fb.student_name.toLowerCase().includes(searchVal) ||
                              fb.teacher_name.toLowerCase().includes(searchVal);
        
        const matchesSubject = subjectFilter === 'all' || fb.subject === subjectFilter;
        const matchesDept = deptFilter === 'all' || fb.department === deptFilter;

        const sentimentInfo = nlpModel.analyzeSentiment(fb.feedback_text);
        const matchesSentiment = sentimentFilter === 'all' || sentimentInfo.sentiment === sentimentFilter;

        let matchesDate = true;
        if (startDateVal) {
            matchesDate = matchesDate && fb.submission_date >= startDateVal;
        }
        if (endDateVal) {
            matchesDate = matchesDate && fb.submission_date <= endDateVal;
        }

        return matchesSearch && matchesSubject && matchesSentiment && matchesDept && matchesDate;
    });

    // Calculate Counts for Statistics
    const totalCount = filtered.length;
    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount = 0;

    // Calculate Counts for Emotion Analytics
    let emotionHappy = 0;
    let emotionFrustrated = 0;
    let emotionConfused = 0;
    let emotionNeutral = 0;

    filtered.forEach(fb => {
        const sentimentInfo = nlpModel.analyzeSentiment(fb.feedback_text);
        if (sentimentInfo.sentiment === 'Positive') positiveCount++;
        else if (sentimentInfo.sentiment === 'Negative') negativeCount++;
        else neutralCount++;

        const emo = fb.emotion || "";
        if (emo.includes("Happy") || emo.includes("Excited")) emotionHappy++;
        else if (emo.includes("Frustrated") || emo.includes("Sad")) emotionFrustrated++;
        else if (emo.includes("Confused") || emo.includes("Tired")) emotionConfused++;
        else if (emo.includes("Neutral")) emotionNeutral++;
    });

    document.getElementById('teach-total-reviews').textContent = totalCount;
    document.getElementById('teach-positive-count').textContent = positiveCount;
    document.getElementById('teach-negative-count').textContent = negativeCount;
    document.getElementById('teach-neutral-count').textContent = neutralCount;

    document.getElementById('teach-emotion-happy').textContent = emotionHappy;
    document.getElementById('teach-emotion-frustrated').textContent = emotionFrustrated;
    document.getElementById('teach-emotion-confused').textContent = emotionConfused;
    document.getElementById('teach-emotion-neutral').textContent = emotionNeutral;

    // Calculate Subject Analytics Averages (from all entries to keep indexes stable)
    const getSubjectAvg = (subjName) => {
        const matches = feedbackEntries.filter(f => f.subject === subjName);
        if (matches.length === 0) return "0.0";
        const avg = matches.reduce((sum, f) => sum + f.rating, 0) / matches.length;
        return `${Math.round(avg * 10) / 10} ★`;
    };

    document.getElementById('teach-subject-ai').textContent = getSubjectAvg("Artificial Intelligence");
    document.getElementById('teach-subject-iot').textContent = getSubjectAvg("Internet of Things (IoT)");
    document.getElementById('teach-subject-ml').textContent = getSubjectAvg("Machine Learning");
    document.getElementById('teach-subject-ds').textContent = getSubjectAvg("Data Science");

    const container = document.getElementById('teacher-reviews-container');
    container.innerHTML = '';

    if (filtered.length === 0) {
        container.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding: 48px; color: var(--text-muted);">
            <i class="fa-solid fa-clipboard-list" style="font-size:40px; margin-bottom:12px; display:block;"></i>
            No feedback entries match the selected filters.
        </div>`;
        return;
    }

    filtered.forEach(fb => {
        const sentimentInfo = nlpModel.analyzeSentiment(fb.feedback_text);
        const category = nlpModel.classifyCategory(fb.feedback_text);
        const satisfactionScore = nlpModel.predictSatisfaction(fb.rating, sentimentInfo);

        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
            <div class="review-card-header">
                <div class="review-card-meta">
                    <span class="review-card-student">${fb.student_name} (${fb.course})</span>
                    <span>Professor: <strong>${fb.teacher_name}</strong></span>
                    <span>Subject: ${fb.subject}</span>
                </div>
                <span>${fb.submission_date}</span>
            </div>
            
            <div class="review-card-text">"${fb.feedback_text}"</div>
            
            <div class="review-card-footer">
                <div style="display:flex; justify-content:space-between;">
                    <span>Rating: <strong style="color:var(--accent-amber);">${fb.rating} ★</strong></span>
                    <span>Satisfaction: <strong style="color:var(--accent-rose);">${satisfactionScore}%</strong></span>
                </div>
                <div class="review-badge-row" style="margin-top:6px;">
                    <span class="review-badge sentiment-${sentimentInfo.sentiment.toLowerCase()}">${sentimentInfo.sentiment}</span>
                    <span class="review-badge">${category}</span>
                    <span class="review-badge" style="background: rgba(255, 0, 0, 0.1); color: var(--accent-rose);">${fb.emotion || '😐 Neutral'}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function downloadTextFile(filename, text) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function teacherDownloadReport() {
    let report = `RR Learning Platform - Student Feedback Report\n`;
    report += `Generated on: ${new Date().toLocaleString()}\n`;
    report += `==============================================\n\n`;
    
    feedbackEntries.forEach((fb, idx) => {
        report += `${idx + 1}. Student Name: ${fb.student_name} | Dept: ${fb.department} | Course: ${fb.course}\n`;
        report += `   Professor Name: ${fb.teacher_name} | Subject: ${fb.subject}\n`;
        report += `   Date: ${fb.submission_date} | Rating: ${fb.rating}/5 | Student Emotion: ${fb.emotion || '😐 Neutral'}\n`;
        report += `   Comment: "${fb.feedback_text}"\n`;
        report += `   ------------------------------------------\n`;
    });
    
    downloadTextFile('teacher_feedback_report.txt', report);
    addSystemLog("Teacher downloaded student feedback report.");
}

// --- TEACHER CHART RENDERINGS ---
function renderTeacherCharts() {
    const monthlyStats = {};
    const subjectStats = {};
    const emotionStats = {
        "😊 Happy": 0,
        "😐 Neutral": 0,
        "😔 Sad": 0,
        "😡 Frustrated": 0,
        "😃 Excited": 0,
        "😴 Tired": 0,
        "🤔 Confused": 0
    };

    feedbackEntries.forEach(fb => {
        // Monthly trend & volume
        const month = fb.submission_date.substring(0, 7); 
        if (!monthlyStats[month]) {
            monthlyStats[month] = { sum: 0, count: 0 };
        }
        monthlyStats[month].sum += fb.rating;
        monthlyStats[month].count++;

        // Subject averages
        if (!subjectStats[fb.subject]) {
            subjectStats[fb.subject] = { sum: 0, count: 0 };
        }
        subjectStats[fb.subject].sum += fb.rating;
        subjectStats[fb.subject].count++;

        // Emotion distribution
        const emo = fb.emotion || "😐 Neutral";
        if (emotionStats[emo] !== undefined) {
            emotionStats[emo]++;
        }
    });

    const monthLabels = Object.keys(monthlyStats).sort();
    const monthAverages = monthLabels.map(m => Math.round((monthlyStats[m].sum / monthlyStats[m].count) * 10) / 10);
    const monthCounts = monthLabels.map(m => monthlyStats[m].count);

    const subjectLabels = Object.keys(subjectStats);
    const subjectAverages = subjectLabels.map(s => Math.round((subjectStats[s].sum / subjectStats[s].count) * 10) / 10);

    const emotionLabels = Object.keys(emotionStats);
    const emotionCounts = emotionLabels.map(e => emotionStats[e]);

    // Chart 1: Feedback Trend Chart (Line)
    const ctxTrend = document.getElementById('teacherFeedbackTrendChart').getContext('2d');
    if (charts.teachTrend) charts.teachTrend.destroy();
    charts.teachTrend = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [{
                label: 'Monthly Average Rating',
                data: monthAverages,
                borderColor: '#ff0000',
                backgroundColor: 'rgba(255, 0, 0, 0.08)',
                tension: 0.25,
                borderWidth: 3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { min: 1, max: 5, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    // Chart 2: Emotion Distribution Chart (Doughnut)
    const ctxEmotion = document.getElementById('teacherEmotionDoughnutChart').getContext('2d');
    if (charts.teachEmotion) charts.teachEmotion.destroy();
    charts.teachEmotion = new Chart(ctxEmotion, {
        type: 'doughnut',
        data: {
            labels: emotionLabels,
            datasets: [{
                data: emotionCounts,
                backgroundColor: [
                    '#10b981', // Happy - Green
                    '#64748b', // Neutral - Gray
                    '#f97316', // Sad - Orange
                    '#ef4444', // Frustrated - Red
                    '#3b82f6', // Excited - Blue
                    '#8b5cf6', // Tired - Purple
                    '#f59e0b'  // Confused - Amber
                ],
                borderColor: '#121212',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 10 } } }
            }
        }
    });

    // Chart 3: Subject Performance Chart (Bar)
    const ctxSubject = document.getElementById('teacherSubjectBarChart').getContext('2d');
    if (charts.teachSubject) charts.teachSubject.destroy();
    charts.teachSubject = new Chart(ctxSubject, {
        type: 'bar',
        data: {
            labels: subjectLabels,
            datasets: [{
                label: 'Average Star Rating',
                data: subjectAverages,
                backgroundColor: 'rgba(179, 0, 0, 0.8)',
                borderColor: '#ff0000',
                borderWidth: 1.5,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { min: 0, max: 5, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    // Chart 4: Monthly Feedback Chart (Bar)
    const ctxVolume = document.getElementById('teacherMonthlyVolumeChart').getContext('2d');
    if (charts.teachVolume) charts.teachVolume.destroy();
    charts.teachVolume = new Chart(ctxVolume, {
        type: 'bar',
        data: {
            labels: monthLabels,
            datasets: [{
                label: 'Submission Count',
                data: monthCounts,
                backgroundColor: 'rgba(255, 0, 0, 0.65)',
                borderColor: '#ff0000',
                borderWidth: 1.5,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { stepSize: 1 } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- ADMIN CONTROL PANEL LOGIC ---
function initAdminControlPanel() {
    document.getElementById('admin-total-students').textContent = studentRoster.length;
    document.getElementById('admin-total-teachers').textContent = teacherRoster.length;
    document.getElementById('admin-total-feedbacks').textContent = feedbackEntries.length;

    renderAdminStudentTable();
    renderAdminTeacherTable();
    renderAdminSubjectTable();
    updateAdminSystemMonitoring();
}

function switchAdminTab(tabId, btn) {
    document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.admin-tab-headers .admin-tab-btn').forEach(b => b.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');

    if (tabId === 'monitoring-tab') {
        updateAdminSystemMonitoring();
    }
}

function renderAdminStudentTable() {
    const container = document.getElementById('admin-students-rows');
    container.innerHTML = '';

    studentRoster.forEach((student, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${student.student_id}</strong></td>
            <td>${student.student_name}</td>
            <td>${student.department}</td>
            <td>${student.course}</td>
            <td>${student.semester}</td>
            <td>
                <button class="inter-btn secondary" style="padding: 5px 10px; font-size:11px; margin-right:6px;" onclick="openEditStudentModal(${index})">Edit</button>
                <button class="inter-btn primary" style="padding: 5px 10px; font-size:11px;" onclick="deleteStudentAdmin(${index})">Delete</button>
            </td>
        `;
        container.appendChild(row);
    });
}

function openAddStudentModal() {
    document.getElementById('student-modal-title').textContent = "Add Student Profile";
    document.getElementById('student-modal-index').value = '';
    document.getElementById('student-modal-id').value = `ST0${studentRoster.length + 1}`;
    document.getElementById('student-modal-name').value = '';
    document.getElementById('student-modal-course').value = '';
    document.getElementById('student-modal-semester').value = '';
    document.getElementById('student-modal').style.display = 'flex';
}

function openEditStudentModal(index) {
    const student = studentRoster[index];
    document.getElementById('student-modal-title').textContent = "Edit Student Profile";
    document.getElementById('student-modal-index').value = index;
    document.getElementById('student-modal-id').value = student.student_id;
    document.getElementById('student-modal-name').value = student.student_name;
    document.getElementById('student-modal-dept').value = student.department;
    document.getElementById('student-modal-course').value = student.course;
    document.getElementById('student-modal-semester').value = student.semester;
    document.getElementById('student-modal').style.display = 'flex';
}

function closeStudentModal() {
    document.getElementById('student-modal').style.display = 'none';
}

function saveStudentModal() {
    const indexVal = document.getElementById('student-modal-index').value;
    const id = document.getElementById('student-modal-id').value.trim();
    const name = document.getElementById('student-modal-name').value.trim();
    const dept = document.getElementById('student-modal-dept').value;
    const course = document.getElementById('student-modal-course').value.trim();
    const semester = document.getElementById('student-modal-semester').value.trim();

    if (!id || !name || !course || !semester) {
        alert("Please fill in all student details.");
        return;
    }

    const studentRecord = {
        student_id: id,
        student_name: name,
        department: dept,
        course: course,
        semester: semester
    };

    if (indexVal !== '') {
        const idx = parseInt(indexVal);
        studentRoster[idx] = studentRecord;
        addSystemLog(`Admin edited Student profile ST: ${id}`);
    } else {
        studentRoster.push(studentRecord);
        addSystemLog(`Admin added Student profile ST: ${id}`);
    }

    persistStudentRoster();
    renderAdminStudentTable();
    populateLoginDropdowns();
    closeStudentModal();
}

function deleteStudentAdmin(index) {
    const student = studentRoster[index];
    if (confirm("Are you sure you want to delete this student from the platform?")) {
        addSystemLog(`Admin deleted Student profile ST: ${student.student_id}`);
        studentRoster.splice(index, 1);
        persistStudentRoster();
        renderAdminStudentTable();
        populateLoginDropdowns();
    }
}

function renderAdminTeacherTable() {
    const container = document.getElementById('admin-teachers-rows');
    container.innerHTML = '';

    teacherRoster.forEach((teacher, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${teacher.id}</strong></td>
            <td>${teacher.name}</td>
            <td>${teacher.department}</td>
            <td>${teacher.subject}</td>
            <td>
                <button class="inter-btn secondary" style="padding: 5px 10px; font-size:11px; margin-right:6px;" onclick="openEditTeacherModal(${index})">Edit</button>
                <button class="inter-btn primary" style="padding: 5px 10px; font-size:11px;" onclick="deleteTeacherAdmin(${index})">Delete</button>
            </td>
        `;
        container.appendChild(row);
    });
}

function openAddTeacherModal() {
    document.getElementById('teacher-modal-title').textContent = "Add Faculty Profile";
    document.getElementById('teacher-modal-index').value = '';
    document.getElementById('teacher-modal-id').value = `T00${teacherRoster.length + 1}`;
    document.getElementById('teacher-modal-name').value = '';
    document.getElementById('teacher-modal-subject').value = '';
    document.getElementById('teacher-modal').style.display = 'flex';
}

function openEditTeacherModal(index) {
    const teacher = teacherRoster[index];
    document.getElementById('teacher-modal-title').textContent = "Edit Faculty Profile";
    document.getElementById('teacher-modal-index').value = index;
    document.getElementById('teacher-modal-id').value = teacher.id;
    document.getElementById('teacher-modal-name').value = teacher.name;
    document.getElementById('teacher-modal-dept').value = teacher.department;
    document.getElementById('teacher-modal-subject').value = teacher.subject;
    document.getElementById('teacher-modal').style.display = 'flex';
}

function closeTeacherModal() {
    document.getElementById('teacher-modal').style.display = 'none';
}

function saveTeacherModal() {
    const indexVal = document.getElementById('teacher-modal-index').value;
    const id = document.getElementById('teacher-modal-id').value.trim();
    const name = document.getElementById('teacher-modal-name').value.trim();
    const dept = document.getElementById('teacher-modal-dept').value;
    const subject = document.getElementById('teacher-modal-subject').value.trim();

    if (!id || !name || !subject) {
        alert("Please fill in all faculty details.");
        return;
    }

    const teacherRecord = {
        id,
        name,
        department: dept,
        subject
    };

    if (indexVal !== '') {
        const idx = parseInt(indexVal);
        teacherRoster[idx] = teacherRecord;
        addSystemLog(`Admin edited Professor profile ID: ${id}`);
    } else {
        teacherRoster.push(teacherRecord);
        addSystemLog(`Admin added Professor profile ID: ${id}`);
    }

    persistTeacherRoster();
    renderAdminTeacherTable();
    closeTeacherModal();
}

function deleteTeacherAdmin(index) {
    if (confirm("Are you sure you want to delete this faculty member?")) {
        teacherRoster.splice(index, 1);
        persistTeacherRoster();
        renderAdminTeacherTable();
    }
}

function renderAdminCharts() {
    // No-op as there is no adminDeptBarChart element in the HTML index
}

function renderAdminSubjectTable() {
    const container = document.getElementById('admin-subjects-rows');
    if (!container) return;
    container.innerHTML = '';

    subjectsList.forEach((subject, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${subject}</strong></td>
            <td><span class="tag-bubble pos" style="background: rgba(179,0,0,0.15); color: var(--accent-rose);">Active</span></td>
            <td>
                <button class="inter-btn secondary" style="padding: 5px 10px; font-size:11px; margin-right:6px;" onclick="openEditSubjectModal(${index})">Edit</button>
                <button class="inter-btn primary" style="padding: 5px 10px; font-size:11px;" onclick="deleteSubjectAdmin(${index})">Delete</button>
            </td>
        `;
        container.appendChild(row);
    });
}

function openAddSubjectModal() {
    document.getElementById('subject-modal-title').textContent = "Add Subject Profile";
    document.getElementById('subject-modal-index').value = '';
    document.getElementById('subject-modal-name').value = '';
    document.getElementById('subject-modal').style.display = 'flex';
}

function openEditSubjectModal(index) {
    const subject = subjectsList[index];
    document.getElementById('subject-modal-title').textContent = "Edit Subject Profile";
    document.getElementById('subject-modal-index').value = index;
    document.getElementById('subject-modal-name').value = subject;
    document.getElementById('subject-modal').style.display = 'flex';
}

function closeSubjectModal() {
    document.getElementById('subject-modal').style.display = 'none';
}

function saveSubjectModal() {
    const indexVal = document.getElementById('subject-modal-index').value;
    const name = document.getElementById('subject-modal-name').value.trim();

    if (!name) {
        alert("Please enter a subject name.");
        return;
    }

    if (indexVal !== '') {
        const idx = parseInt(indexVal);
        const oldName = subjectsList[idx];
        subjectsList[idx] = name;
        addSystemLog(`Admin edited Subject from "${oldName}" to "${name}"`);
    } else {
        subjectsList.push(name);
        addSystemLog(`Admin added Subject: "${name}"`);
    }

    localStorage.setItem('rr_subjects_list', JSON.stringify(subjectsList));
    renderAdminSubjectTable();
    populateSubjectDropdowns();
    closeSubjectModal();
}

function deleteSubjectAdmin(index) {
    const subject = subjectsList[index];
    if (confirm(`Are you sure you want to delete the subject "${subject}"?`)) {
        addSystemLog(`Admin deleted Subject: "${subject}"`);
        subjectsList.splice(index, 1);
        localStorage.setItem('rr_subjects_list', JSON.stringify(subjectsList));
        renderAdminSubjectTable();
        populateSubjectDropdowns();
    }
}

function updateAdminSystemMonitoring() {
    // 1. User Statistics
    document.getElementById('mon-students-count').textContent = studentRoster.length;
    document.getElementById('mon-teachers-count').textContent = teacherRoster.length;
    document.getElementById('mon-admins-count').textContent = 1;

    const activeUsers = Math.max(3, Math.floor(studentRoster.length * 0.3) + Math.floor(teacherRoster.length * 0.5));
    document.getElementById('mon-active-count').textContent = activeUsers;

    const visitors = localStorage.getItem('rr_visitors_count') || '353';
    document.getElementById('mon-visitors-count').textContent = visitors;

    // 2. Storage Analytics
    let usedBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key) || '';
        usedBytes += (key.length + value.length) * 2;
    }
    const usedKB = Math.round((usedBytes / 1024) * 100) / 100;
    const capacityMB = 5.00;
    const capacityBytes = capacityMB * 1024 * 1024;
    const remainingBytes = Math.max(0, capacityBytes - usedBytes);
    const remainingMB = Math.round((remainingBytes / (1024 * 1024)) * 100) / 100;

    document.getElementById('mon-storage-used').textContent = `${usedKB} KB`;
    document.getElementById('mon-storage-free').textContent = `${remainingMB} MB`;
    document.getElementById('mon-storage-records').textContent = feedbackEntries.length;

    // 3. Platform Analytics
    document.getElementById('mon-feedback-count').textContent = feedbackEntries.length;
    document.getElementById('mon-dau').textContent = Math.round(activeUsers * 1.5 + 4);
    document.getElementById('mon-mau').textContent = Math.round(studentRoster.length * 1.8 + teacherRoster.length * 2.5 + 85);

    // 4. System Health
    document.getElementById('mon-active-sessions').textContent = activeUser ? 1 : 0;

    // 5. System Logs list
    const logList = document.getElementById('mon-log-list');
    if (logList) {
        logList.innerHTML = '';
        systemLogs.forEach(log => {
            const logItem = document.createElement('div');
            logItem.className = 'monitoring-log-item';
            if (log.includes('WARNING') || log.includes('Failed')) {
                logItem.innerHTML = `<span style="color: var(--accent-rose);"><i class="fa-solid fa-triangle-exclamation"></i> ${log}</span>`;
            } else if (log.includes('added') || log.includes('submitted')) {
                logItem.innerHTML = `<span style="color: var(--accent-emerald);"><i class="fa-solid fa-circle-plus"></i> ${log}</span>`;
            } else {
                logItem.innerHTML = `<span><i class="fa-solid fa-circle-info"></i> ${log}</span>`;
            }
            logList.appendChild(logItem);
        });
    }
}

function adminGenerateSystemReport() {
    let report = `RR Learning Platform - System Monitoring & Audit Report\n`;
    report += `Generated on: ${new Date().toLocaleString()}\n`;
    report += `=====================================================\n\n`;

    report += `[USER STATISTICS]\n`;
    report += `- Total Enrolled Students: ${studentRoster.length}\n`;
    report += `- Total Active Instructors: ${teacherRoster.length}\n`;
    report += `- System Administrators: 1\n`;
    report += `- Website Visitors: ${localStorage.getItem('rr_visitors_count') || '353'}\n\n`;

    report += `[STORAGE ANALYTICS]\n`;
    let usedBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key) || '';
        usedBytes += (key.length + value.length) * 2;
    }
    const usedKB = Math.round((usedBytes / 1024) * 100) / 100;
    report += `- Storage Solution: HTML5 LocalStorage\n`;
    report += `- Storage Capacity: 5.00 MB\n`;
    report += `- Used Storage: ${usedKB} KB\n`;
    report += `- Free Storage: ${Math.round((5 - (usedBytes / (1024 * 1024))) * 100) / 100} MB\n`;
    report += `- Feedback Database Records: ${feedbackEntries.length}\n\n`;

    report += `[SYSTEM LOGS & CREDENTIALS AUDIT]\n`;
    report += `-----------------------------------------------------\n`;
    systemLogs.forEach(log => {
        report += `${log}\n`;
    });
    report += `-----------------------------------------------------\n`;

    downloadTextFile('admin_system_monitoring_report.txt', report);
    addSystemLog("Administrator generated and exported system monitoring report.");
}

// --- AI TUTOR HELPER & ADVANCED FEATURES ---
const TUTOR_NLP_DB = {
    "artificial intelligence": {
        standard: "Artificial Intelligence (AI) refers to the simulation of human intelligence in machines programmed to think like humans and mimic their actions. It encompasses machine learning, neural networks, computer vision, and NLP.",
        eli5: "AI is like giving a computer a brain so it can learn how to solve puzzles, recognize pictures, and make smart decisions just like a real human does!",
        deep: "Artificial neural network architectures rely on node activation algorithms via backpropagation weights adjustment:\n```javascript\n// Node activation forward pass snippet\nfunction calculateNodeOutput(inputs, weights, bias) {\n    let sum = bias;\n    for(let i=0; i<inputs.length; i++) {\n        sum += inputs[i] * weights[i];\n    }\n    return 1 / (1 + Math.exp(-sum)); // Sigmoid activation function\n}\n```"
    },
    "ai": {
        standard: "Artificial Intelligence (AI) refers to the simulation of human intelligence in machines programmed to think like humans and mimic their actions. It encompasses machine learning, neural networks, computer vision, and NLP.",
        eli5: "AI is like giving a computer a brain so it can learn how to solve puzzles, recognize pictures, and make smart decisions just like a real human does!",
        deep: "Artificial neural network architectures rely on node activation algorithms via backpropagation weights adjustment:\n```javascript\n// Node activation forward pass snippet\nfunction calculateNodeOutput(inputs, weights, bias) {\n    let sum = bias;\n    for(let i=0; i<inputs.length; i++) {\n        sum += inputs[i] * weights[i];\n    }\n    return 1 / (1 + Math.exp(-sum)); // Sigmoid activation function\n}\n```"
    },
    "internet of things": {
        standard: "The Internet of Things (IoT) is a system of interrelated physical computing devices, mechanical machines, or objects provided with unique identifiers (UIDs) and the ability to transfer data over a network without human interaction.",
        eli5: "IoT is like adding tiny internet connections, sensors, and talk-boxes to ordinary objects like lightbulbs, cars, or refrigerators so they can talk to each other and help us!",
        deep: "Microcontroller sensors telemetry publish sample over MQTT protocols:\n```javascript\n// IoT Telemetry Upload Function\nfunction publishSensorData(deviceId, temp, hum) {\n    const payload = {\n        id: deviceId,\n        temperature: temp,\n        humidity: hum,\n        timestamp: Date.now()\n    };\n    console.log('Publishing MQTT telemetry:', JSON.stringify(payload));\n    return 'MQTT_PUB_OK';\n}\n```"
    },
    "iot": {
        standard: "The Internet of Things (IoT) is a system of interrelated physical computing devices, mechanical machines, or objects provided with unique identifiers (UIDs) and the ability to transfer data over a network without human interaction.",
        eli5: "IoT is like adding tiny internet connections, sensors, and talk-boxes to ordinary objects like lightbulbs, cars, or refrigerators so they can talk to each other and help us!",
        deep: "Microcontroller sensors telemetry publish sample over MQTT protocols:\n```javascript\n// IoT Telemetry Upload Function\nfunction publishSensorData(deviceId, temp, hum) {\n    const payload = {\n        id: deviceId,\n        temperature: temp,\n        humidity: hum,\n        timestamp: Date.now()\n    };\n    console.log('Publishing MQTT telemetry:', JSON.stringify(payload));\n    return 'MQTT_PUB_OK';\n}\n```"
    },
    "machine learning": {
        standard: "Machine Learning (ML) is a branch of AI focusing on using data and algorithms to enable computers to learn and improve their accuracy without explicit programming.",
        eli5: "ML is like showing a computer a thousand photos of apples until it learns to identify an apple all by itself, without you ever telling it what an apple looks like!",
        deep: "Gradient descent weight updating formula implementation:\n```javascript\n// Weight optimization loop step\nfunction updateWeights(w, x, y, yPred, learningRate) {\n    const error = yPred - y;\n    const gradient = error * x;\n    return w - learningRate * gradient;\n}\n```"
    },
    "ml": {
        standard: "Machine Learning (ML) is a branch of AI focusing on using data and algorithms to enable computers to learn and improve their accuracy without explicit programming.",
        eli5: "ML is like showing a computer a thousand photos of apples until it learns to identify an apple all by itself, without you ever telling it what an apple looks like!",
        deep: "Gradient descent weight updating formula implementation:\n```javascript\n// Weight optimization loop step\nfunction updateWeights(w, x, y, yPred, learningRate) {\n    const error = yPred - y;\n    const gradient = error * x;\n    return w - learningRate * gradient;\n}\n```"
    },
    "data science": {
        standard: "Data Science is the field of study that combines domain expertise, programming skills, and knowledge of mathematics and statistics to extract meaningful insights from data.",
        eli5: "Data Science is like playing detective with a huge pile of clues (data) to find hidden patterns and solve mysteries for businesses!",
        deep: "Calculate arithmetic mean and variance vectors for key features:\n```javascript\nfunction calculateStats(values) {\n    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;\n    const sqDiffs = values.map(v => Math.pow(v - mean, 2));\n    const variance = sqDiffs.reduce((sum, v) => sum + v, 0) / values.length;\n    return { mean, variance, stdDev: Math.sqrt(variance) };\n}\n```"
    },
    "python": {
        standard: "Python is a high-level, interpreted programming language widely used in AI, data analytics, and web services due to its readability and comprehensive library ecosystem.",
        eli5: "Python is a programming language that is super easy to read and write, almost like giving simple instructions to the computer in plain English!",
        deep: "Python scientific computing package examples:\n```python\n# Square numbers generator filter in Python\nsquares = [x**2 for x in range(10) if x % 2 == 0]\nprint(f\"Processed even squares list: {squares}\")\n```"
    }
};

function handleChatKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTutorMessage();
    }
}

function insertQuickPrompt(promptText) {
    document.getElementById('chat-user-input').value = promptText;
    sendTutorMessage();
}

function setTutorStyle(style) {
    tutorStyle = style;
    document.querySelectorAll('.style-option').forEach(opt => {
        opt.classList.remove('active');
    });
    document.querySelector(`.style-option[data-style="${style}"]`).classList.add('active');
}

function sendTutorMessage() {
    const inputEl = document.getElementById('chat-user-input');
    const question = inputEl.value.trim();
    if (!question) return;

    appendChatMessage(question, 'user');
    inputEl.value = '';

    const messagesBox = document.getElementById('chat-messages-box');
    messagesBox.scrollTop = messagesBox.scrollHeight;

    setTimeout(() => {
        const answer = generateAIResponse(question);
        appendChatMessage(answer, 'bot');
        messagesBox.scrollTop = messagesBox.scrollHeight;
        
        if (voiceOutputEnabled) {
            speakText(cleanTextForSpeech(answer));
        }
    }, 800);
}

function appendChatMessage(text, sender) {
    const container = document.getElementById('chat-messages-box');
    const msg = document.createElement('div');
    msg.className = `message ${sender}`;
    
    if (text.includes('```')) {
        const parts = text.split('```');
        let htmlContent = '';
        parts.forEach((part, index) => {
            if (index % 2 === 1) {
                const cleanCode = part.replace(/^javascript\n|^css\n|^html\n/, '');
                htmlContent += `<pre class="message-code-block"><code>${escapeHTML(cleanCode)}</code></pre>`;
            } else {
                htmlContent += part.replace(/\n/g, '<br>');
            }
        });
        msg.innerHTML = htmlContent;
    } else {
        msg.innerHTML = text.replace(/\n/g, '<br>');
    }
    container.appendChild(msg);
}

function generateAIResponse(question) {
    const lowerQ = question.toLowerCase();
    
    let matchedKey = null;
    Object.keys(TUTOR_NLP_DB).forEach(key => {
        if (lowerQ.includes(key)) {
            matchedKey = key;
        }
    });

    if (matchedKey) {
        return TUTOR_NLP_DB[matchedKey][tutorStyle];
    }

    if (lowerQ.includes("help") || lowerQ.includes("hi") || lowerQ.includes("hello")) {
        return `Hello! I am ready to explain academic topics. Try asking me:\n- "What is Big O complexity?"\n- "How does Flexbox align children?"\n- "What is the difference between supervised and unsupervised learning?"`;
    }

    return `That's an interesting question! I am happy to discuss topics related to programming, databases, web design, or machine learning. Try asking about "Big O", "flexbox", or "supervised learning".`;
}

function escapeHTML(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- VOICE ASSISTANT (SPEECH TO TEXT & TEXT TO SPEECH) ---
function initVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        speechRecognition = new SpeechRecognition();
        speechRecognition.continuous = false;
        speechRecognition.lang = 'en-US';
        speechRecognition.interimResults = false;

        speechRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chat-user-input').value = transcript;
            sendTutorMessage();
        };

        speechRecognition.onend = () => {
            isRecording = false;
            const micBtn = document.getElementById('voice-record-btn');
            micBtn.className = 'chat-btn speak-btn';
            micBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
        };

        speechRecognition.onerror = (e) => {
            console.error("Speech Recognition Error:", e.error);
            isRecording = false;
        };
    } else {
        document.getElementById('voice-record-btn').style.display = 'none';
    }
}

function startVoiceInput() {
    if (!speechRecognition) return;
    const micBtn = document.getElementById('voice-record-btn');
    if (!isRecording) {
        try {
            speechRecognition.start();
            isRecording = true;
            micBtn.className = 'chat-btn speak-btn recording';
            micBtn.innerHTML = '<i class="fa-solid fa-microphone-lines"></i>';
        } catch (e) {
            console.error(e);
        }
    } else {
        speechRecognition.stop();
    }
}

function toggleVoiceOutput() {
    voiceOutputEnabled = !voiceOutputEnabled;
    const btn = document.getElementById('voice-synthesis-toggle');
    btn.classList.toggle('active', voiceOutputEnabled);
    if (!voiceOutputEnabled) {
        window.speechSynthesis.cancel();
    }
}

function speakText(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
}

function cleanTextForSpeech(text) {
    return text.replace(/```[\s\S]*?```/g, "[Code example omitted]").replace(/`|#/g, '');
}

// --- MULTILINGUAL DICTIONARY TRANSLATIONS ---
function togglePlatformLanguage(lang) {
    activeLanguage = lang;
    
    // Scan all translation nodes
    Object.keys(LANGUAGE_DICT).forEach(elementId => {
        const el = document.getElementById(elementId);
        if (el) {
            const translation = LANGUAGE_DICT[elementId][lang];
            if (translation) {
                // If it is an input element, translate value/placeholder
                if (el.tagName === 'INPUT' && el.type === 'button') {
                    el.value = translation;
                } else if (el.tagName === 'BUTTON') {
                    el.textContent = translation;
                } else {
                    el.textContent = translation;
                }
            }
        }
    });

    // Translate dynamic labels in Login Screen
    const invalidText = document.getElementById('invalid-password-text');
    if (invalidText) {
        invalidText.textContent = LANGUAGE_DICT['invalid-password-text'][lang];
    }
}

// --- PERSONALIZED STUDY SCHEDULER ---
function generateAIStudySchedule() {
    if (activeUser && activeUser.role === 'student') {
        // Find student's last feedback submission to personalize details
        const studentFeedbacks = feedbackEntries.filter(f => f.student_id === activeUser.id);
        
        let focusCategory = "General Foundations";
        let ratingLevel = 5;

        if (studentFeedbacks.length > 0) {
            // Sort by date descending and get latest
            const latest = studentFeedbacks[studentFeedbacks.length - 1];
            focusCategory = nlpModel.classifyCategory(latest.feedback_text);
            ratingLevel = latest.rating;
        }

        let scheduleHTML = `<strong>RR Personalized Study Schedule for ${activeUser.name}</strong><br>`;
        scheduleHTML += `Focus area: <strong>${focusCategory}</strong> (Inferred from your latest review feedback)<br><br>`;
        
        if (focusCategory === 'Teaching Quality' || focusCategory === 'Course Content') {
            scheduleHTML += `📅 <strong>Monday</strong>: Read recommended course slides & syllabus summaries.<br>`;
            scheduleHTML += `📅 <strong>Wednesday</strong>: Coding practice on subject topics (1.5 hours).<br>`;
            scheduleHTML += `📅 <strong>Friday</strong>: Chat with AI Tutor Helper to resolve unresolved concepts.`;
        } else if (focusCategory === 'Laboratory Facilities') {
            scheduleHTML += `📅 <strong>Monday</strong>: Setup local compiler & IDE coding tool workspaces.<br>`;
            scheduleHTML += `📅 <strong>Wednesday</strong>: Work on laboratory coding scripts using online sandboxes.<br>`;
            scheduleHTML += `📅 <strong>Friday</strong>: Submit software log reports to department support.`;
        } else {
            scheduleHTML += `📅 <strong>Monday</strong>: Review library index reference files & course notes.<br>`;
            scheduleHTML += `📅 <strong>Wednesday</strong>: Complete 3 mock practice exercises (1 hour).<br>`;
            scheduleHTML += `📅 <strong>Friday</strong>: Take a mock quiz to check core subject concepts.`;
        }

        appendChatMessage(scheduleHTML, 'bot');
        switchView('tutor-view');
    } else {
        alert("Personalized study schedules can only be generated for logged-in students.");
    }
}
