class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  #validateScore(rawValue, label) {
    if (rawValue === "" || rawValue === null || rawValue === undefined) {
      throw new Error(`يرجى إدخال ${label} وعدم ترك الحقل فارغًا.`);
    }

    const num = Number(rawValue);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون رقمًا بين 0 و 100.`);
    }

    return num;
  }

  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("يرجى إدخال اسم الطالب بشكل صحيح.");
    }
    this.#name = value.trim();
  }

  get name() {
    return this.#name;
  }

  set grade1(value) {
    this.#grade1 = this.#validateScore(value, "درجة المادة الأولى");
  }

  get grade1() {
    return this.#grade1;
  }

  set grade2(value) {
    this.#grade2 = this.#validateScore(value, "درجة المادة الثانية");
  }

  get grade2() {
    return this.#grade2;
  }

  set grade3(value) {
    this.#grade3 = this.#validateScore(value, "درجة المادة الثالثة");
  }

  get grade3() {
    return this.#grade3;
  }

  set attendance(value) {
    this.#attendance = this.#validateScore(value, "نسبة الحضور");
  }

  get attendance() {
    return this.#attendance;
  }

  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// سلة حفظ الطلاب
const studentsList = [];

// عناصر الشاشة (DOM)
const nameInput = document.getElementById("studentName");
const sub1Input = document.getElementById("sub1");
const sub2Input = document.getElementById("sub2");
const sub3Input = document.getElementById("sub3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const raafaBtn = document.getElementById("raafaBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const reportBox = document.getElementById("reportBox");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function clearInputs() {
  nameInput.value = "";
  sub1Input.value = "";
  sub2Input.value = "";
  sub3Input.value = "";
  attendanceInput.value = "";
  nameInput.focus();
}

function renderStudentsList() {
  if (studentsList.length === 0) {
    studentsListBox.innerHTML = `<p class="text-muted mb-0">لم يتم إضافة أي طالب بعد.</p>`;
    return;
  }

  studentsListBox.innerHTML = studentsList
    .map(
      (student, index) => `
      <div class="student-item mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <strong>${index + 1}. ${student.name}</strong>
          <span class="text-muted small d-block">
            الدرجات: ${student.grade1} | ${student.grade2} | ${student.grade3} — الحضور: ${student.attendance}%
          </span>
        </div>
        <span class="badge bg-primary fs-6">المتوسط: ${student.getAverage().toFixed(2)}</span>
      </div>
    `
    )
    .join("");
}

// زر إضافة طالب
addStudentBtn.addEventListener("click", () => {
  clearError();

  try {
    const newStudent = new Student(
      nameInput.value,
      sub1Input.value,
      sub2Input.value,
      sub3Input.value,
      attendanceInput.value
    );

    studentsList.push(newStudent);
    renderStudentsList();
    clearInputs();
  } catch (error) {
    showError(error.message);
  }
});

// زر تفعيل لجنة الرأفة
raafaBtn.addEventListener("click", () => {
  clearError();

  // 1. Filter: الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
  const strugglingStudents = studentsList.filter((student) => {
    const avg = student.getAverage();
    return avg >= 40 && avg <= 49;
  });

  // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب متعثر
  const adjustedStudents = strugglingStudents.map((student) => {
    const updatedAverage = student.getAverage() + 5;
    return {
      name: student.name,
      oldAverage: student.getAverage(),
      newAverage: updatedAverage,
    };
  });

  // 3. Reduce: جمع المتوسطات الجديدة وحساب المتوسط العام مع منع القسمة على صفر
  const totalAdjustedAverage = adjustedStudents.reduce(
    (sum, item) => sum + item.newAverage,
    0
  );

  const overallAdjustedAverage =
    adjustedStudents.length > 0
      ? totalAdjustedAverage / adjustedStudents.length
      : 0;

  // 4. طباعة التقرير النهائي باستخدام Template Literals
  if (adjustedStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">
        <strong>عدد الطلاب المتعثرين:</strong> 0<br />
        <strong>أسماء الطلاب المتعثرين:</strong> لا يوجد<br />
        <strong>المتوسط العام بعد الرأفة:</strong> 0.00
      </div>
    `;
    return;
  }

  const namesList = adjustedStudents
    .map((item) => `${item.name} (${item.newAverage.toFixed(2)})`)
    .join("، ");

  reportBox.innerHTML = `
    <div class="alert alert-success mb-0">
      <p class="mb-1"><strong>عدد الطلاب المتعثرين:</strong> ${adjustedStudents.length}</p>
      <p class="mb-1"><strong>أسماء الطلاب المتعثرين ومتوسطاتهم الجديدة:</strong> ${namesList}</p>
      <p class="mb-0"><strong>المتوسط العام لدرجاتهم بعد الرأفة:</strong> ${overallAdjustedAverage.toFixed(2)}</p>
    </div>
  `;
});
const students = [];

function getInputs() {
  const name = document.getElementById("studentName").value.trim();
  const s1 = Number(document.getElementById("sub1").value);
  const s2 = Number(document.getElementById("sub2").value);
  const s3 = Number(document.getElementById("sub3").value);
  const attendance = Number(document.getElementById("attendance").value);

  if (!name) return alert("من فضلك أدخلي اسم الطالب");
  if ([s1, s2, s3, attendance].some((n) => Number.isNaN(n) || n < 0 || n > 100)) {
    return alert("تأكدي أن الدرجات ونسبة الحضور بين 0 و 100");
  }

  return { name, grades: [s1, s2, s3], attendance };
}

function calcAverage(arr) {
  return +(arr.reduce((sum, n) => sum + n, 0) / arr.length).toFixed(2);
}

function renderStudentsList() {
  const listContainer = document.getElementById("studentsList");
  if (students.length === 0) {
    listContainer.innerHTML = "<p>لم يتم إضافة أي طالب بعد.</p>";
    return;
  }

  listContainer.innerHTML = students
    .map((st, idx) => {
      const avg = calcAverage(st.grades);
      return `<p>${idx + 1}. <strong>${st.name}</strong> — المتوسط: ${avg} — الحضور: ${st.attendance}%</p>`;
    })
    .join("");
}

document.getElementById("addStudentBtn").addEventListener("click", () => {
  const data = getInputs();
  if (!data) return;

  students.push({
    ...data,
    finalGrades: [...data.grades],
    graceApplied: false,
  });

  renderStudentsList();
});

document.getElementById("graceBtn").addEventListener("click", () => {
  const reportContainer = document.getElementById("graceReport");

  if (students.length === 0) {
    reportContainer.innerHTML = "<p>أضيفي طالبًا واحدًا على الأقل قبل تفعيل اللجنة.</p>";
    return;
  }

  const rows = students.map((st) => {
    st.finalGrades = [...st.grades];
    st.graceApplied = false;

    const oldAvg = calcAverage(st.grades);
    if (st.attendance >= 75 && oldAvg >= 45 && oldAvg < 50) {
      let needed = Math.min(5, Math.ceil(50 * st.grades.length - oldAvg * st.grades.length));
      for (let i = 0; i < st.finalGrades.length && needed > 0; i++) {
        const add = Math.min(100 - st.finalGrades[i], needed);
        st.finalGrades[i] += add;
        needed -= add;
        st.graceApplied = true;
      }
    }

    const newAvg = calcAverage(st.finalGrades);
    const status = st.attendance < 75 ? "راسب (غياب)" : newAvg >= 50 ? "ناجح" : "راسب";
    return `<p><strong>${st.name}</strong>: متوسط قبل (${oldAvg}) ← بعد (${newAvg}) | الحالة: ${status}</p>`;
  });

  reportContainer.innerHTML = rows.join("");
});