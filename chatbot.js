

const chatToggle = document.getElementById('chatToggle');
const chatBox = document.getElementById('chatBox');
const chatClose = document.getElementById('chatClose');

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

if (chatToggle && chatBox) {
  chatToggle.addEventListener('click', () => {
    chatBox.classList.toggle('hidden');
  });
}

if (chatClose && chatBox) {
  chatClose.addEventListener('click', () => {
    chatBox.classList.add('hidden');
  });
}




const kb = [
  {
    k: ['age', 'how old', 'old is she', 'old is anjenel'],
    a: "Anjenel is 23 yrs old."
  },
  {
    k: ['birthday', 'birth date', 'date of birth', 'when was she born'],
    a: "Anjenel's birthday is July 17, 2003."
  },
  {
    k: ['graduated', 'graduate'],
    a: "Yes, Anjenel is graduated. She completed her Bachelor of Science in Computer Science in 2026."
  },
  {
    k: ['number', 'phone', 'contact number', 'mobile number'],
    a: "You can contact Anjenel at 09298988721 or email her at delumenanjenel@gmail.com."
  },
  {
    k: ['skill', 'skills', 'tech stack', 'stack'],
    a: "Anjenel works with HTML, CSS, JavaScript, Kotlin, and Java, plus React, Node.js, Firebase, and SQLite for mobile and web projects. Also skilled in Figma for UI/UX design."
  },
  {
    k: ['experience', 'work', 'ojt', 'intern'],
    a: "Anjenel did an OJT at Urban Travellers Hotel (Feb–May 2026) as an IT Intern, Front-End Developer, and UI/UX Designer."
  },
  {
    k: ['project', 'projects'],
    a: "Notable projects include Royale Fitness Center, IRIS Scanner Mobile, HRIS Timekeeping System, and the I-RIS Bookstore website. Check the Projects section above for links."
  },
  {
    k: ['education', 'school', 'degree', 'course'],
    a: "Anjenel holds a Bachelor of Science in Computer Science from Philippine Christian University – Dasmariñas, graduating in 2026, and was a Dean's Lister with a GWA of 1.48."
  },
  {
    k: ['contact', 'email', 'reach', 'hire'],
    a: "You can reach Anjenel at delumenanjenel@gmail.com or through the contact form at the bottom of this page."
  },
  {
    k: ['location', 'based', 'where'],
    a: "Anjenel is based in Imus, Cavite, Philippines, and is open to remote or on-site opportunities."
  },
  {
    k: ['certif'],
    a: "Certifications include Cisco Networking CyberSecurity, a Machine Learning exam, Mobile Android App Developer training, DICT AI Prompts 101, and AI Class ASEAN."
  }
];




function botReply(text) {
  const t = text.toLowerCase();

  const hit = kb.find(row =>
    row.k.some(keyword => t.includes(keyword))
  );

  return hit
    ? hit.a
    : "I'm not sure about that one — feel free to ask about Anjenel's skills, experience, projects, education, or how to get in touch.";
}




function pushMsg(text, who) {
  if (!chatMessages) return;

  const div = document.createElement('div');

  div.className = 'msg ' + who;
  div.textContent = text;

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}




function sendChat() {
  if (!chatInput) return;

  const val = chatInput.value.trim();

  if (!val) return;

  pushMsg(val, 'user');

  chatInput.value = '';

  setTimeout(() => {
    pushMsg(botReply(val), 'bot');
  }, 300);
}


// Chat button event

if (chatSend) {
  chatSend.addEventListener('click', sendChat);
}

if (chatInput) {
  chatInput.addEventListener('keypress', event => {
    if (event.key === 'Enter') {
      sendChat();
    }
  });
}