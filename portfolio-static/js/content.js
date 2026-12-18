// ============================================================
//  EDIT THIS FILE to personalise your whole portfolio.
// ============================================================

export const owner = {
  name: "EMMANUEL OHOTUOWO EJE",
  title: "Full-Stack Developer, ML/AI Engineer & Creative Technologist",
  tagline: "I build fast, beautiful web experiences with Python, Django and WebGL. I also create AI-powered applications, models and interactive 3D visualizations.",
  email: "eje244@gmail.com",
  github: "https://github.com/yp-blaq",
  linkedin: "https://linkedin.com/in/emmanuel-eje-011a21447",

  // Your portrait: put a file in the img/ folder and set the path here.
  // Use .jpg/.png for a photo, or .mp4/.webm for a short looping video.
  // Leave as "" to show the default 3D orb instead.
  photo: "img/head1.jpg",

  // Optional: paste a Formspree (https://formspree.io) form URL to receive messages
  // by email without a backend, e.g. "https://formspree.io/f/abcdwxyz".
  // Leave "" and the contact form opens the visitor's email app instead.
  formEndpoint: "",
};

export const projects = [
  {
    title: "Solving University-curriculum based course timetabling using Artificial Bee Colony",
    summary: "A Model that generates timetable using the Artificial Bee Colony Algorithm",
    tech: ["Python", "Scikit-learn", "Jupyter Notebooks"],
    color: "#7c5cff",
    image: "img/abc.jpg",      // e.g. "img/orbit.png"
    live: "",       // e.g. "https://example.com"
    repo: "https://github.com/yp-blaq/Solving-the-University-based-course-timetabling-using-Artificial-Bee-Colony",       // e.g. "https://github.com/you/orbit"
  },
  {
    title: "Online Voter Registration System",
    summary: "e-Voter registration system simulation",
    tech: ["Django", "HTML", "CSS", "JS", "MySQL"],
    color: "#00d4ff",
    image: "", live: "", repo: "https://github.com/yp-blaq/Voter-Registration-System",
  },
  {
    title: "Customer Churn data prediction in telecommunications using SVM",
    summary: "Data modelling and prediction-based focused on churn data for telecommunications",
    tech: ["Python", "Scikit-learn", "Jupyter Notebooks"],
    color: "#ff5c8a",
    image: "", live: "", repo: "https://github.com/yp-blaq/Customer-Churn-data-prediction-in-telecommunications-using-SVM-Support-Vector-Machine-",
  },
  // {
  //   title: "Aurora CMS",
  //   summary: "Block-based content management system for editors.",
  //   tech: ["Django", "HTMX", "Tailwind"],
  //   color: "#3ddc97",
  //   image: "", live: "", repo: "",
  // },
];

export const skills = [
  "Python", "Django", "JavaScript", "Three.js", "PostgreSQL",
  "REST APIs", "Docker", "HTML/CSS", "Data Science", "Git", "AI/ML",
  "Phone Repairs", "AI Automation", "React", "MySQL",
];
