document.addEventListener('DOMContentLoaded', () => {
  const userData = JSON.parse(localStorage.getItem('userProfile'));
  const titleEl = document.getElementById('title-name');
  if (titleEl) {
    titleEl.textContent = ` Hi! Welcome, ${userData?.name || 'User'}`;
  }
  if (userData) {
    document.getElementById('name').textContent = userData.name || 'N/A';
    document.getElementById('email').textContent = userData.email || 'N/A';
    document.getElementById('role').textContent = userData.role || 'N/A';
    document.getElementById('administration').textContent = userData.administration || 'N/A';
    document.getElementById('last-login').textContent = userData.lastLogin ? new Date(userData.lastLogin).toLocaleString() : 'N/A';
  } else {
    console.warn('No user data found in localStorage.');
    window.location.href = '/';
  }
});

document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem('userProfile');
  alert("Logout successful!");
  window.location.href = "about.html";
});

document.querySelectorAll(".nav-links li").forEach(li => {
  li.addEventListener("click", () => {
    document.querySelectorAll(".section").forEach(section => section.classList.remove("active"));
    document.querySelectorAll(".nav-links li").forEach(navItem => navItem.classList.remove("active"));
    const targetSection = document.getElementById(li.dataset.section);
    if (targetSection) {
      targetSection.classList.add("active");
      li.classList.add("active");
    }
  });
});

document.getElementById('issueForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const successMsg = document.getElementById('successMessage');
  successMsg.style.display = 'block';
  this.reset();
  setTimeout(() => successMsg.style.display = 'none', 3000);
});

const learnMoreLink = document.getElementById("learnMore");
const educatorMore = document.getElementById("educator-more");
learnMoreLink?.addEventListener("click", (e) => {
  e.preventDefault();
  const isVisible = educatorMore.style.display === "block";
  educatorMore.style.display = isVisible ? "none" : "block";
  learnMoreLink.textContent = isVisible ? "Learn More →" : "Hide Details ←";
});

function openModal() {
  document.getElementById("upgradeModal").classList.add("show");
}
function closeModal() {
  document.getElementById("upgradeModal").classList.remove("show");
}
document.querySelectorAll(".upgrade").forEach(btn => btn.addEventListener("click", openModal));
document.querySelector(".close-modal")?.addEventListener("click", closeModal);

function selectPlan(plan) {
  const cards = document.querySelectorAll('.plan-card');
  cards.forEach(card => card.classList.remove('selected'));
  const selectedCard = plan === 'monthly' ? cards[0] : cards[1];
  if (selectedCard) selectedCard.classList.add('selected');
}
function subscribe() {
  const selected = document.querySelector('.plan-card.selected h3')?.innerText;
  if (selected) {
    alert(`Subscribed to: ${selected}\nRedirecting to payment section`);
  } else {
    alert("Please select a plan.");
  }
}

function showTool(toolId) {
  document.getElementById("toolCards").style.display = "none";
  document.getElementById("toolInterfaceWrapper").style.display = "block";
  document.querySelectorAll(".tool-interface").forEach(el => el.style.display = "none");
  document.getElementById(toolId).style.display = "block";
}

function goBack() {
  document.getElementById("toolCards").style.display = "flex";
  document.getElementById("toolInterfaceWrapper").style.display = "none";
}

window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
  document.getElementById('howToUse').classList.add('active');
});

const features = document.querySelectorAll('.feature-box');
const infoDisplay = document.getElementById('premiumInfo');
features.forEach(btn => {
  btn.addEventListener('click', () => {
    features.forEach(f => f.classList.remove('active'));
    btn.classList.add('active');
    if (infoDisplay) {
      infoDisplay.textContent = btn.getAttribute('data-info');
    }
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const initial = document.querySelector('.feature-box.active');
  if (initial && infoDisplay) {
    infoDisplay.textContent = initial.getAttribute('data-info');
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const editProfileBtn = document.getElementById("editProfileBtn");
  const changePasswordBtn = document.getElementById("changePasswordBtn");
  const editProfileSection = document.getElementById("editProfile");
  const changePasswordSection = document.getElementById("changePassword");
  const cancelEditProfileBtn = document.getElementById("cancelEditProfileBtn");
  const cancelChangePasswordBtn = document.getElementById("cancelChangePasswordBtn");

  const profileData = JSON.parse(localStorage.getItem('userProfile'));

  editProfileBtn?.addEventListener("click", () => {
    editProfileSection.style.display = "block";
    changePasswordSection.style.display = "none";
    if (profileData) {
      document.getElementById("editProfileName").value = profileData.name || "";
      document.getElementById("editProfileEmail").value = profileData.email || "";
    }
  });

  changePasswordBtn?.addEventListener("click", () => {
    changePasswordSection.style.display = "block";
    editProfileSection.style.display = "none";
  });

  cancelEditProfileBtn?.addEventListener("click", () => {
    editProfileSection.style.display = "none";
  });

  cancelChangePasswordBtn?.addEventListener("click", () => {
    changePasswordSection.style.display = "none";
  });

  document.getElementById("editProfileForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const newName = document.getElementById("editProfileName").value.trim();
    const newEmail = document.getElementById("editProfileEmail").value.trim();
    if (profileData) {
      profileData.name = newName;
      profileData.email = newEmail;
      localStorage.setItem("userProfile", JSON.stringify(profileData));
      document.getElementById("name").textContent = newName;
      document.getElementById("email").textContent = newEmail;
      document.getElementById("title-name").textContent = `Hi! Welcome, ${newName}`;
      alert("Profile updated!");
      editProfileSection.style.display = "none";
    }
  });

  document.getElementById("changePasswordForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const current = document.getElementById("currentPassword").value;
    const newPass = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;
    if (newPass !== confirm) {
      alert("New password and confirmation do not match.");
      return;
    }
    alert("Password changed successfully!");
    document.getElementById("changePasswordForm").reset();
    changePasswordSection.style.display = "none";
  });
});

// Final plagiarism scan function (calls your backend)
function runScan(toolName) {
  const outputId = 'output-' + toolName.toLowerCase().split(' ')[1];
  const outputBox = document.getElementById(outputId);
  const textarea = document.querySelector('#plagiarism textarea');
  const languageSelect = document.querySelector('#plagiarism select');
  const fileInput = document.querySelector('#plagiarism input[type="file"]');

  const text = textarea.value.trim();
  const language = languageSelect.value.toLowerCase();

  if (!text && !fileInput.files.length) {
    outputBox.textContent = "❗ Please enter text or upload a file.";
    return;
  }

  outputBox.textContent = "⏳ Scanning for plagiarism...";

  if (fileInput.files.length > 0) {
    const reader = new FileReader();
    reader.onload = () => sendScanRequest(reader.result);
    reader.readAsText(fileInput.files[0]);
  } else {
    sendScanRequest(null);
  }

  function sendScanRequest(fileContent) {
    const body = {
      text: text || "",
      file: fileContent || "",
      website: "",
      excluded_sources: [],
      language: language,
      country: "us"
    };

    console.log('Sending scan request body:', body);

    fetch('/api/scan', {  // Assumes same origin
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
        .then(async response => {
          console.log('Response status:', response.status);
          let data;
          try {
            data = await response.json();
          } catch (err) {
            outputBox.textContent = '❌ Failed to parse JSON response.';
            console.error('JSON parse error:', err);
            return;
          }
          console.log('Response data:', data);

          if (response.status === 204) {
            const result = data.result || {};
            outputBox.innerHTML = `
          ✅ <strong>Score:</strong> ${result.score ?? 'N/A'}%<br>
          📄 <strong>Total Words:</strong> ${result.textWordCounts ?? 'N/A'}<br>
          🧍 <strong>Identical Words:</strong> ${result.identicalWordCounts ?? 'N/A'}<br>
          🤝 <strong>Similar Words:</strong> ${result.similarWordCounts ?? 'N/A'}<br>
          🌐 <strong>Sources Found:</strong> ${data.sources?.length ?? 0}
        `;
          } else if (response.ok) {
            const result = data.result || {};
            outputBox.innerHTML = `
          ✅ <strong>Score:</strong> ${result.score ?? 'N/A'}%<br>
          📄 <strong>Total Words:</strong> ${result.textWordCounts ?? 'N/A'}<br>
          🧍 <strong>Identical Words:</strong> ${result.identicalWordCounts ?? 'N/A'}<br>
          🤝 <strong>Similar Words:</strong> ${result.similarWordCounts ?? 'N/A'}<br>
          🌐 <strong>Sources Found:</strong> ${data.sources?.length ?? 0}
        `;
          } else {
            outputBox.textContent = `❌ Error ${response.status}: ${data.error || data.message || "Scan failed."}`;
          }
        })
        .catch(error => {
          console.error('Fetch error:', error);
          outputBox.textContent = "❌ Network or server error occurred.";
        });
  }
}
