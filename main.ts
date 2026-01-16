type Teacher = {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  stack: string;
};

const API = 'http://localhost:3001/teachers';

const tableBody = document.getElementById('table-body') as HTMLElement;
const searchInput = document.getElementById('search') as HTMLInputElement;
const stackSelect = document.getElementById('stack') as HTMLSelectElement;

const modal = document.getElementById('modal') as HTMLElement;
const modalTitle = document.getElementById('modalTitle') as HTMLElement;
const modalForm = document.getElementById('modalForm') as HTMLFormElement;
const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;
const firstnameInput = document.getElementById('firstname') as HTMLInputElement;
const lastnameInput = document.getElementById('lastname') as HTMLInputElement;
const emailInput = document.getElementById('email') as HTMLInputElement;
const phoneInput = document.getElementById('phone') as HTMLInputElement;
const stackInput = document.getElementById('stackInput') as HTMLSelectElement;
const createBtn = document.getElementById('createBtn') as HTMLButtonElement;

let teachers: Teacher[] = [];
let editingId: number | null = null;

// GET
async function getTeachers(): Promise<void> {
  const res = await fetch(API);
  teachers = await res.json();
  renderTable(teachers);
}

// RENDER TABLE
function renderTable(data: Teacher[]): void {
  tableBody.innerHTML = '';

  data.forEach((t) => {
    const tr = document.createElement('tr');
    tr.className = 'border-b';

    tr.innerHTML = `
      <td class="py-2">${t.id}</td>
      <td>${t.firstname}</td>
      <td>${t.lastname}</td>
      <td>${t.email}</td>
      <td>${t.phone}</td>
      <td class="font-semibold">${t.stack}</td>
      <td class="flex gap-2">
        <button data-id="${t.id}" class="deleteBtn px-2 py-1 rounded border text-red-600">Delete</button>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  deleteEvents();
  editEvents();
}

// DELETE
function deleteEvents(): void {
  document.querySelectorAll('.deleteBtn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = (btn as HTMLElement).dataset.id!;
      await fetch(`${API}/${id}`, { method: 'DELETE' });
      teachers = teachers.filter((t) => t.id !== Number(id));
      renderTable(teachers);
    });
  });
}

// EDIT
function editEvents(): void {
  document.querySelectorAll('.editBtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number((btn as HTMLElement).dataset.id!);
      const teacher = teachers.find((t) => t.id === id);
      if (!teacher) return;

      editingId = id;
      modalTitle.innerText = 'Edit Teacher';
      firstnameInput.value = teacher.firstname;
      lastnameInput.value = teacher.lastname;
      emailInput.value = teacher.email;
      phoneInput.value = teacher.phone;
      stackInput.value = teacher.stack;

      modal.classList.remove('hidden');
    });
  });
}

// CREATE BUTTON
createBtn.addEventListener('click', () => {
  editingId = null;
  modalTitle.innerText = 'Create Teacher';
  firstnameInput.value = '';
  lastnameInput.value = '';
  emailInput.value = '';
  phoneInput.value = '';
  stackInput.value = 'Frontend';
  modal.classList.remove('hidden');
});

// CANCEL BUTTON
cancelBtn.addEventListener('click', () => {
  modal.classList.add('hidden');
});

// SAVE (CREATE / EDIT)
modalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const newTeacher: Teacher = {
    id: editingId ?? Math.floor(Math.random() * 10000),
    firstname: firstnameInput.value,
    lastname: lastnameInput.value,
    email: emailInput.value,
    phone: phoneInput.value,
    stack: stackInput.value,
  };

  if (editingId) {
    // EDIT
    await fetch(`${API}/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTeacher),
    });
    teachers = teachers.map((t) => (t.id === editingId ? newTeacher : t));
  } else {
    // CREATE
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTeacher),
    });
    teachers.push(newTeacher);
  }

  modal.classList.add('hidden');
  renderTable(teachers);
});

// FILTER
function filterData(): void {
  const search = searchInput.value.toLowerCase();
  const stack = stackSelect.value;

  const filtered = teachers.filter((t) => {
    const fullName = (t.firstname + t.lastname).toLowerCase();
    const matchSearch = fullName.includes(search);
    const matchStack = stack === 'all' ? true : t.stack === stack;
    return matchSearch && matchStack;
  });

  renderTable(filtered);
}

searchInput.addEventListener('input', filterData);
stackSelect.addEventListener('change', filterData);

// START
getTeachers();
