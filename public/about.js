// Import Firebase modules
import { auth, db } from './firebase.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js';
import { doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js';

// Bootstrap modal instances
let loginModal, signupModal;

document.addEventListener('DOMContentLoaded', () => {
  const loginEl = document.getElementById('loginModal');
  const signupEl = document.getElementById('signupModal');

  if (loginEl && signupEl) {
    loginModal = new bootstrap.Modal(loginEl);
    signupModal = new bootstrap.Modal(signupEl);
  }

  document.querySelector('#signupForm')?.addEventListener('submit', handleSignup);
  document.querySelector('#loginForm')?.addEventListener('submit', handleLogin);
});

// Validate email format
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.toLowerCase());
}

// Show error message below input
function showError(element, message) {
  let errorElem = element.nextElementSibling;
  if (!errorElem || !errorElem.classList.contains('error-msg')) {
    errorElem = document.createElement('div');
    errorElem.className = 'error-msg text-danger mt-1';
    element.parentNode.insertBefore(errorElem, element.nextSibling);
  }
  errorElem.textContent = message;
}

// Clear all error messages in a container
function clearErrors(container) {
  container.querySelectorAll('.error-msg').forEach(e => e.remove());
}

// ------------------------
// Signup Handler
// ------------------------
async function handleSignup(event) {
  event.preventDefault();
  const form = document.getElementById('signupForm');
  clearErrors(form);

  const usernameInput = form.querySelector('#signupUsername');
  const emailInput = form.querySelector('#signupEmail');
  const passwordInput = form.querySelector('#signupPassword');
  const roleSelect = form.querySelector('#role');
  const adminNameInput = form.querySelector('#adminName');

  let valid = true;

  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const role = roleSelect.value;
  const adminName = adminNameInput.value.trim();

  if (!username) {
    showError(usernameInput, 'Please enter your name.');
    valid = false;
  }

  if (!validateEmail(email)) {
    showError(emailInput, 'Please enter a valid email.');
    valid = false;
  }

  if (password.length < 6) {
    showError(passwordInput, 'Password must be at least 6 characters.');
    valid = false;
  }

  if (!role) {
    showError(roleSelect, 'Please select a role.');
    valid = false;
  }

  if ((role === 'institution' || role === 'company') && !adminName) {
    showError(adminNameInput, 'Please enter your Institution/Company name.');
    valid = false;
  }

  if (!valid) return;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save to Firestore
    await setDoc(doc(db, 'users', user.uid), {
      Name: username,
      Email: email,
      Role: role,
      UID: user.uid,
      InstitutionOrCompany: adminName || 'N/A',
    });

    // Optional: Save to backend
    await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: user.uid,
        username,
        email,
        role,
        institutionName: adminName,
      }),
    });

    alert('Signup successful! Please login now.');
    signupModal.hide();
    loginModal.show();
  } catch (error) {
    console.error('Signup Error:', error);
    alert('Signup failed: ' + error.message);
  }
}

// ------------------------
// Login Handler
// ------------------------
async function handleLogin(event) {
  event.preventDefault();
  const form = document.getElementById('loginForm');
  clearErrors(form);

  const emailInput = form.querySelector('#loginEmail');
  const passwordInput = form.querySelector('#loginPassword');

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  let valid = true;

  if (!validateEmail(email)) {
    showError(emailInput, 'Please enter a valid email address.');
    valid = false;
  }

  if (password.length < 6) {
    showError(passwordInput, 'Password must be at least 6 characters.');
    valid = false;
  }

  if (!valid) return;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const docRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();

      // Save user profile to localStorage
      localStorage.setItem('userProfile', JSON.stringify({
        uid: user.uid,
        name: data.Name,
        email: data.Email,
        role: data.Role,
        administration: data.InstitutionOrCompany,
        lastLogin: user.metadata.lastSignInTime,
      }));

      alert('Login successful!');
      loginModal.hide();
      window.location.href = 'main.html';
    } else {
      alert('User data not found.');
    }
  } catch (error) {
    console.error('Login Error:', error);
    alert('Login failed: ' + error.message);
  }
}
