# Nexa Secure – Login Authentication System

## Project Overview

Nexa Secure is a responsive login authentication web application developed as part of the Oasis Infobyte Web Development and Designing Internship – Level 2, Task 4.

The application allows users to create an account, sign in using their registered credentials, access a personalized dashboard, and log out.

It features a modern dark interface with violet accents and a responsive layout for desktop and mobile devices.

## Internship Details

**Organization:** Oasis Infobyte  
**Internship:** Web Development and Designing Internship  
**Level:** Level 2  
**Task:** Task 4 – Login Authentication System  
**Project:** Nexa Secure

## Features

- User registration with name, email, and password.
- Email validation and duplicate account checking.
- Password confirmation during registration.
- Password visibility toggle.
- Password hashing using the Web Crypto API with PBKDF2 and SHA-256.
- Login using registered credentials.
- Error and success messages.
- Personalized user dashboard.
- Session-based login demonstration.
- Logout functionality.
- Dashboard redirect for visitors without a session.
- Responsive design.

## Technologies Used

- HTML5 – Application structure.
- CSS3 – Styling and responsive layout.
- JavaScript – Authentication logic and interactions.
- Web Crypto API – Password hashing.
- Local Storage – Demonstration account storage.
- Session Storage – Demonstration login session.

## Project Structure

```text
WebDev-L2-LoginAuthenticationSystem/
│
├── index.html
├── style.css
├── script.js
├── dashboard.html
└── README.md
```

## How to Run the Project

1. Download or clone the project.
2. Open the project folder in Visual Studio Code.
3. Open `index.html`.
4. Run the project using the Live Server extension.
5. Create an account using test details.
6. Sign in with the registered email and password.
7. Explore the dashboard and test the logout feature.

**Note:** Run the application through localhost or HTTPS for Web Crypto API support.

## Authentication Flow

1. A new user enters their name, email, and password.
2. The application validates the registration details.
3. The password is hashed before the account information is stored.
4. The user signs in using their registered credentials.
5. The application verifies the password.
6. After successful login, the user is redirected to the dashboard.
7. Logging out clears the demonstration session.

## Security Limitations

This project is an educational front-end authentication demonstration.

Account records are stored in browser Local Storage, and the login session is stored in Session Storage. These browser-side mechanisms can be inspected or modified by users and do not provide production-grade security.

A real-world authentication application should use a secure backend, server-side password hashing, secure session management, HTTPS, and server-side authorization checks.

## Learning Outcomes

Through this project, I practised:

- Building registration and login forms.
- Validating user input using JavaScript.
- Working with browser storage.
- Understanding password hashing.
- Managing login sessions.
- Creating protected-page demonstrations.
- Designing responsive user interfaces.

## 📸 Project Screenshots

### Desktop View
![Login Authentication System Desktop View](screenshot/desktop-view)

### Mobile View
![Login Authentication System Mobile View](screenshot/mobile-view)

---

*Thank you for exploring Nexa Secure!*
