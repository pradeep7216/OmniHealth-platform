const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.join(__dirname, '../../Smart_Health_Predictor_Interview_QA.pdf');
const doc = new PDFDocument({ margin: 40, size: 'A4', bufferPages: true });
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// Styling constants
const PRIMARY_COLOR = '#0284c7';
const SECONDARY_COLOR = '#0369a1';
const DARK_TEXT = '#1e293b';
const ACCENT_COLOR = '#0f172a';
const LIGHT_BG = '#f0f9ff';

// Title Banner
doc.rect(0, 0, 595.28, 90).fill(PRIMARY_COLOR);
doc.fillColor('#ffffff')
   .fontSize(22)
   .font('Helvetica-Bold')
   .text('Smart Health Predictor', 40, 25, { width: 515, align: 'center' });
doc.fontSize(12)
   .font('Helvetica')
   .text('Complete Project Viva & Technical Interview Q&A Guide', 40, 55, { width: 515, align: 'center' });

doc.moveDown(3);

const qaData = [
  {
    category: '1. Project Overview',
    qa: [
      {
        q: 'Tell me about your project:',
        a: 'Smart Health Predictor is an AI-powered health risk prediction and clinical assessment application. It collects patient physiological vitals (blood pressure, blood glucose, BMI, SpO2, heart rate, body temperature) and reported symptoms, runs them through an ensemble Machine Learning model and rule-based clinical engine, and generates individual organ health scores (Heart, Liver, Kidney, Thyroid, Metabolic, Blood systems). It also provides regional food/lifestyle recommendations (with South Indian adaptations), GPS-based doctor/hospital matching with fallback advisories, a conversational chatbot, and printable PDF report streaming.'
      },
      {
        q: 'What problem does your project solve?',
        a: 'Many individuals lack immediate access to early preventative diagnostic screening or clear interpretation of their vital metrics. By combining predictive ML with geolocation, our project helps users detect potential health risks early, understand organ-specific stress factors, get actionable regional dietary advice, and locate nearby medical specialists within an expanding search radius.'
      },
      {
        q: 'Why did you choose this project?',
        a: 'Healthcare technology is one of the most impactful domains. I wanted to build an end-to-end full-stack solution that bridges Machine Learning inference with real-world user utility—integrating patient data intake, clinical guidelines (AHA/ADA/WHO), localized doctor discovery, and secure reporting into one responsive platform.'
      },
      {
        q: 'What was your role in the project?',
        a: 'I was the full-stack developer and ML engineer. I designed the architecture, trained and evaluated the ML models in Python, built the Express backend and REST APIs, implemented the JSON database layer, designed the multilingual React (Vite + Tailwind CSS) client app and admin dashboard, and integrated PDFKit generation.'
      },
      {
        q: 'Did you build it alone or in a team?',
        a: 'I built the core project independently as an end-to-end full-stack application, managing both the data engine and full UI/UX design.'
      },
      {
        q: 'What were the project objectives?',
        a: '1. Achieve over 90% accuracy in predicting physiological health risk categories using Machine Learning.\n2. Compute organ-specific strain indices (Heart, Liver, Kidney, Thyroid, Metabolic, Blood).\n3. Implement a fallback GPS radius search algorithm (20 km -> 50 km -> 100 km) for doctor/clinic recommendations.\n4. Provide multilingual accessibility (English, Tamil, Telugu, Kannada, Malayalam).\n5. Ensure offline reliability via a deterministic clinical rules fallback engine.'
      },
      {
        q: 'Who are the target users?',
        a: '• General Public / Patients: Individuals tracking their health, understanding lab/vital results, and seeking nearby specialists.\n• Healthcare Administrators / Clinic Operators: Users using the Admin Portal to monitor clinic listings, audit compliance logs, manage users, and view platform metrics.'
      }
    ]
  },
  {
    category: '2. Architecture',
    qa: [
      {
        q: 'Explain your project architecture:',
        a: 'The project follows a Client-Server & Micro-service Hybrid Architecture:\n• Frontend: React (Vite SPA) consuming RESTful endpoints.\n• Backend App Server: Node.js + Express handling routing, auth, database operations, and PDF generation.\n• ML Engine: Python scripts (scikit-learn / joblib) spawned asynchronously by Node via child processes (execFile) to compute physiological inferences.\n• Data Layer: File-backed JSON document store with relational query helpers (findOne, insert, update).'
      },
      {
        q: 'How does data flow through your application?',
        a: '1. User Action: Patient inputs vitals and symptoms into the React form or chatbot.\n2. API Request: React sends a POST /api/predict request with JWT headers.\n3. Backend Processing: Express middleware validates JWT, parses body, and invokes aiService.js.\n4. ML Inference: aiService.js spawns predict_physiological_inference.py passing payload via stdout/stdin.\n5. Data Synthesis: Organ scores, diagnostic test recommendations, and risk levels are computed and stored in reports.json.\n6. Response & Rendering: JSON payload returns to React to render dynamic progress bars, travel advisories, and organ visualizers.'
      },
      {
        q: 'Why did you choose this architecture?',
        a: 'It decouples the responsive presentation layer (React) from core backend services (Express) while allowing heavy mathematical/ML models to execute natively in Python without blocking Node\'s asynchronous single-threaded event loop.'
      },
      {
        q: 'What are the frontend and backend responsibilities?',
        a: '• Frontend: UI rendering, form validations, i18n language translation, client state management, interactive visualizer charts, maps.\n• Backend: Authentication (JWT + Bcrypt), ML model inference execution, database reads/writes, audit logging, PDF generation, security policy enforcement.'
      },
      {
        q: 'How do the frontend and backend communicate?',
        a: 'Via asynchronous HTTP/REST calls using fetch / standard AJAX, returning JSON responses, accompanied by Bearer JWT tokens in request headers for authorization.'
      }
    ]
  },
  {
    category: '3. Technology Stack',
    qa: [
      {
        q: 'Why did you choose Python?',
        a: 'Python is the industry standard for Machine Learning and data science due to its rich ecosystem (pandas, numpy, scikit-learn, joblib).'
      },
      {
        q: 'Why Express.js + Python instead of Flask or Django?',
        a: 'We used Express.js as the central API gateway for lightweight, fast non-blocking I/O and seamless JSON handling, while using Python specifically for the ML inference pipeline. This combination gives us fast web throughput alongside robust scientific computing.'
      },
      {
        q: 'Why React instead of Angular?',
        a: 'React\'s component-based structure, virtual DOM, fast Vite build speeds, and vast ecosystem (lucide-react, react-router-dom, i18next) allowed rapid state updates and smooth micro-animations for medical score visualizers.'
      },
      {
        q: 'Why use PostgreSQL/MySQL (or JSON Document Store)?',
        a: 'For development and lightweight portability, we built a file-backed JSON document store (db.js) with ACID-like atomic file operations (fs.writeFileSync). In production, this can seamlessly map to MongoDB or PostgreSQL using an ORM like Prisma/Sequelize.'
      },
      {
        q: 'Why did you choose your ML framework (scikit-learn)?',
        a: 'scikit-learn provides high-performance implementations of ensemble classifiers (Random Forest, Gradient Boosting, Extra Trees) ideal for structured tabular clinical dataset prediction.'
      }
    ]
  },
  {
    category: '4. AI/ML Questions',
    qa: [
      {
        q: 'Which machine learning model did you use?',
        a: 'Random Forest Classifier (Ensemble of 150 decision trees, max_depth=12). We also benchmarked Gradient Boosting, Extra Trees, and Logistic Regression.'
      },
      {
        q: 'Why did you choose that model?',
        a: 'Random Forest excels on tabular physiological features. It handles multi-class outputs, naturally captures non-linear feature interactions (e.g., interaction between high BP + age + BMI), and resists overfitting compared to single decision trees.'
      },
      {
        q: 'How did you train the model?',
        a: 'Trained using scikit-learn in Python (train_physiological_model.py) with an 80/20 train-validation split, standard feature scaling (StandardScaler), and multi-class classification labels (Critical, High, Medium, Low).'
      },
      {
        q: 'What dataset did you use?',
        a: 'A physiological dataset of 6,000 patient records synthesized according to American Heart Association (AHA), American Diabetes Association (ADA), and WHO clinical guidelines incorporating age, BMI, Systolic/Diastolic BP, Glucose, Temp, Heart Rate, SpO2, and symptom counts.'
      },
      {
        q: 'How did you preprocess the data?',
        a: 'Features were normalized using StandardScaler to remove scale bias across mismatched units (e.g., blood pressure 140 mmHg vs SpO2 95%). Categorical variables (Gender) were label-encoded (0, 1, 2).'
      },
      {
        q: 'How did you evaluate the model?',
        a: 'Evaluated using train vs validation accuracy, multi-class confusion matrices, classification reports (Precision, Recall, F1-Score), and feature importance analysis.'
      },
      {
        q: 'What accuracy did you achieve?',
        a: 'Achieved 94.83% validation accuracy with Random Forest Classifier (and 94.83% with Gradient Boosting).'
      },
      {
        q: 'How did you avoid overfitting?',
        a: '1. Set tree depth limits (max_depth=12).\n2. Stratified train-validation splitting (80/20).\n3. Evaluated training accuracy (99.48%) vs validation accuracy (94.83%) to confirm minimal generalization gap.'
      },
      {
        q: 'What would you improve if you had more time?',
        a: 'Integrate real-world EHR (Electronic Health Record) datasets (MIMIC-III), apply XGBoost/LightGBM, and implement SHAP (SHapley Additive exPlanations) for model explainability.'
      }
    ]
  },
  {
    category: '5. Database',
    qa: [
      {
        q: 'What database did you use?',
        a: 'A custom, lightweight file-backed JSON Document Store managed via db.js.'
      },
      {
        q: 'Why choose document/JSON store over SQL?',
        a: 'Health report outputs contain complex nested structures (organ scores, vitals, dietary recommendations, clinic lists). JSON allows storing nested objects cleanly without complex table joins.'
      },
      {
        q: 'What tables/collections did you create?',
        a: '• users.json: Credentials, roles (user/admin), wallet balance, verification status.\n• reports.json: Stored health evaluation predictions & organ metrics.\n• clinics.json / hospitals.json: Doctor directory, GPS coordinates, specialties, fees.\n• appointments.json: Patient bookings.\n• audit_logs.json: Administrative actions for compliance.'
      },
      {
        q: 'Explain relationships between tables:',
        a: '• users.id 1-to-Many reports.userId\n• users.id 1-to-Many appointments.userId\n• clinics.id 1-to-Many appointments.doctorId'
      },
      {
        q: 'How did you optimize queries?',
        a: 'Using synchronous file-cache reads with array indexing (findOne, findMany), limiting payload sizes, and parsing JSON on startup.'
      }
    ]
  },
  {
    category: '6. APIs',
    qa: [
      {
        q: 'What is a REST API?',
        a: 'Representational State Transfer API: an architectural style using standard HTTP protocols (GET, POST, PUT, DELETE) and JSON payloads to manipulate stateless backend resources.'
      },
      {
        q: 'Which API endpoints did you implement?',
        a: '• POST /api/auth/login, POST /api/auth/register (Authentication)\n• POST /api/predict/assess (ML Prediction Engine)\n• GET /api/predict/history (Report History)\n• GET /api/predict/pdf/:id (Dynamic PDF Streaming)\n• POST /api/doctors/recommend (Haversine Geolocation Search)\n• GET /api/admin/audit-logs (Admin Compliance Audit)'
      },
      {
        q: 'What request methods did you use?',
        a: '• GET: Fetch history, doctor list, PDF report streams, audit logs.\n• POST: User auth, submit symptom forms, calculate predictions.\n• PUT: Update user profile / account status.\n• DELETE: Cancel appointments / revoke records.'
      },
      {
        q: 'How did you test your APIs?',
        a: 'Tested using Postman for endpoint verification and browser developer tools (Network Tab) for payload inspection.'
      },
      {
        q: 'How did you handle API errors?',
        a: 'Express middleware returns structured JSON error responses with appropriate HTTP status codes (400 Bad Request, 401 Unauthorized, 403 Forbidden, 500 Server Error).'
      }
    ]
  },
  {
    category: '7. Frontend',
    qa: [
      {
        q: 'How is your UI organized?',
        a: 'Built with React (Vite) organized into:\n• src/components/: Reusable components (Navbar, Chatbot, MapViewer, Visualizer).\n• src/pages/: Main application views (PredictForm, ReportDashboard, AdminPortal).\n• src/context/: Global state providers (AuthContext, NotificationContext).'
      },
      {
        q: 'How do you manage state?',
        a: 'React useState and useContext for global user authentication, theme state, active reports, and i18n translation strings.'
      },
      {
        q: 'How do you validate user input?',
        a: 'Controlled React inputs enforce numeric boundaries (e.g., Blood Pressure 50-250, Glucose 40-500), mandatory fields, email regex formats, and client-side error notifications before submission.'
      },
      {
        q: 'How do you display API data?',
        a: 'Asynchronous useEffect hooks trigger fetch calls. Data is mapped dynamically to organ visualizer cards, rating badges (Optimal, Caution, At Risk), and interactive charts.'
      }
    ]
  },
  {
    category: '8. Backend',
    qa: [
      {
        q: 'Explain your backend workflow:',
        a: 'Request comes into server.js -> Passes through cors and express.json() -> Route dispatcher matches endpoint (/api/predict) -> JWT middleware verifies token -> Router calls controller/service -> Response returned to client.'
      },
      {
        q: 'How do you process requests?',
        a: 'Requests execute asynchronously. Long-running Python inferences run via non-blocking Node execFile callbacks.'
      },
      {
        q: 'How do you handle exceptions?',
        a: 'Surrounded with try...catch blocks and a global Express error handler middleware (app.use((err, req, res, next) => ...)).'
      },
      {
        q: 'How do you secure the backend?',
        a: '1. Passwords hashed using Bcrypt (salt rounds = 10).\n2. API endpoints protected with JWT (JSON Web Tokens).\n3. Environment variables handled via dotenv.'
      }
    ]
  },
  {
    category: '9. Coding',
    qa: [
      {
        q: 'Show us part of your code / Explain a function:',
        a: 'Function computeOrganHealthScores in backend/services/aiService.js calculates weighted strain indices per organ system (Heart, Liver, Kidney, Thyroid, Metabolic, Blood) by mapping symptoms and thresholding vitals, clamping scores between 15 and 100.'
      },
      {
        q: 'What happens when this function is called?',
        a: 'It accepts patient symptoms and vitals, subtracts weighted strain points per physiological organ system, evaluates vital thresholds, clamps scores between 15 and 100, and returns an object of organ health scores.'
      },
      {
        q: 'How would you optimize this code?',
        a: 'Memoize lookup tables using a Map object for O(1) constant-time lookup and parameterize weights in an external configuration file.'
      }
    ]
  },
  {
    category: '10. Challenges',
    qa: [
      {
        q: 'What was the biggest challenge?',
        a: 'Integrating Python ML execution seamlessly inside a Node.js Express server without causing server blocking or memory leaks.'
      },
      {
        q: 'How did you solve it?',
        a: 'Used Node\'s child_process.execFile with JSON stringified payloads passed over stdout/stdin buffers, backed by an offline rule engine fallback if Python processes timeout.'
      },
      {
        q: 'What bugs did you encounter & how did you debug?',
        a: '• Bug: GPS doctor search returned empty results in remote rural areas.\n• Fix: Implemented a step-wise Haversine fallback protocol (20 km -> 50 km -> 100 km radius expansion) alongside emergency travel advisories (108 hotline, nearest PHC).'
      }
    ]
  },
  {
    category: '11. Testing',
    qa: [
      {
        q: 'How did you test your project?',
        a: '• Unit Testing: Evaluated Python model accuracy scripts across 1,200 test set samples.\n• API Testing: Postman collections for auth, prediction routes, and admin access control.\n• UI/Manual Testing: Cross-browser verification, responsive viewport testing, and multilingual translation audits.'
      },
      {
        q: 'How did you verify your ML model\'s predictions?',
        a: 'Used standard confusion matrices, Stratified K-Fold cross-validation, and manual clinical validation on edge case inputs (e.g. Systolic 190 mmHg triggering Critical risk).'
      }
    ]
  },
  {
    category: '12. Performance',
    qa: [
      {
        q: 'How would your application handle many users?',
        a: 'Currently handles asynchronous concurrent requests smoothly. In production, Express can run across multi-core CPUs using Node\'s cluster module or containerized replicas behind an NGINX load balancer.'
      },
      {
        q: 'What are the bottlenecks?',
        a: 'Spawning new Python processes for every single API request.'
      },
      {
        q: 'How would you improve performance?',
        a: 'Deploy the ML inference script as a persistent Gunicorn/FastAPI microservice communicating over HTTP/gRPC, and cache frequent predictions using Redis.'
      }
    ]
  },
  {
    category: '13. Security',
    qa: [
      {
        q: 'How do you protect user data?',
        a: '1. Enforce HTTPS transport encryption.\n2. Encrypt passwords with Bcrypt hashing.\n3. Store session state statelessly via signed JWTs.'
      },
      {
        q: 'How do you prevent SQL Injection?',
        a: 'Because we use a JSON document abstraction (db.js) with key-value property indexing rather than raw SQL strings, SQL injection is inherently mitigated. In SQL implementations, parameterized queries (prepared statements) are enforced.'
      },
      {
        q: 'How do you authenticate users?',
        a: 'Via JWT. Upon successful login (POST /api/auth/login), the server issues an encrypted JWT token which the client stores in localStorage and includes in the Authorization: Bearer <token> header for protected routes.'
      }
    ]
  },
  {
    category: '14. Deployment & Scaling',
    qa: [
      {
        q: 'Where did you deploy / How would you deploy to the cloud?',
        a: '• Frontend: Vercel / Netlify.\n• Backend & ML API: Render, AWS EC2, or Railway.'
      },
      {
        q: 'What is Docker, and did you use it?',
        a: 'Docker packages an application and its dependencies into a lightweight, portable container. It ensures consistent execution across dev and production environments. We can containerize the app using a multi-stage Dockerfile containing both Node.js and Python.'
      },
      {
        q: 'How would you scale the application?',
        a: 'Deploy on Kubernetes or AWS ECS with horizontal pod autoscaling, backed by a managed PostgreSQL instance and Redis caching layer.'
      }
    ]
  },
  {
    category: '15. Project Improvements & Future Work',
    qa: [
      {
        q: 'What features would you add?',
        a: '1. Wearable device integration (Apple HealthKit / Fitbit API live vital syncing).\n2. OCR Lab Report Reader (extracting values from uploaded PDF/Image blood reports via Tesseract.js/Vision API).\n3. Telemedicine video consultation room via WebRTC.'
      },
      {
        q: 'What did you learn from the project?',
        a: 'Gained deep hands-on experience in full-stack architecture, combining ML inference pipelines with web servers, handling geolocation fallbacks, and designing clean medical UI visualizers.'
      }
    ]
  },
  {
    category: '16. HR + Technical Questions',
    qa: [
      {
        q: 'Why should we hire you?',
        a: 'I take end-to-end ownership of projects. I can connect data engineering and Machine Learning models directly to intuitive, user-friendly frontend applications while maintaining clean code, security standards, and robust performance.'
      },
      {
        q: 'Which part of the project are you most proud of?',
        a: 'The Organ Health Visualizer & Fallback Geolocation Engine. It turns complex raw clinical metrics into intuitive score bars, localized diet plans, and nearby doctor suggestions with automatic search radius expansion.'
      },
      {
        q: 'What would you do differently if you started over?',
        a: 'I would build the backend in TypeScript for static type safety and deploy the ML model via a dedicated FastAPI endpoint from day one.'
      },
      {
        q: 'If your application crashes in production, how would you investigate it?',
        a: '1. Inspect centralized server error logs (PM2 / CloudWatch / Datadog) for stack trace and line numbers.\n2. Check system performance metrics (CPU, RAM memory leaks).\n3. Replicate the payload locally and deploy a hotfix via CI/CD.'
      },
      {
        q: 'What did you contribute personally?',
        a: 'I designed and coded 100% of the repository: ML model training, Express REST server, JSON data manager, i18n translation system, and React Vite frontend.'
      }
    ]
  }
];

qaData.forEach((sec) => {
  // Category Title Header
  doc.moveDown(0.8);
  doc.rect(40, doc.y, 515, 24).fill(LIGHT_BG);
  doc.fillColor(SECONDARY_COLOR)
     .fontSize(14)
     .font('Helvetica-Bold')
     .text(sec.category, 48, doc.y - 18, { width: 500 });
  
  doc.moveDown(0.5);

  sec.qa.forEach((item) => {
    // Check space remaining on current page
    if (doc.y > 720) {
      doc.addPage();
    }

    doc.fillColor(DARK_TEXT)
       .fontSize(11)
       .font('Helvetica-Bold')
       .text(`Q: ${item.q}`, 45, doc.y, { width: 505 });
    
    doc.moveDown(0.2);

    doc.fillColor('#334155')
       .fontSize(10)
       .font('Helvetica')
       .text(item.a, 55, doc.y, { width: 495, align: 'left', lineGap: 3 });

    doc.moveDown(0.6);
  });
});

// Global Footer / Page Numbers
const pageCount = doc.bufferedPageRange().count;
for (let i = 0; i < pageCount; i++) {
  doc.switchToPage(i);
  doc.fontSize(9)
     .fillColor('#94a3b8')
     .text(`Smart Health Predictor — Interview & Viva Document | Page ${i + 1} of ${pageCount}`, 40, 815, { align: 'center', width: 515 });
}

doc.end();

stream.on('finish', () => {
  console.log(`Successfully generated PDF at: ${outputPath}`);
});
