type Question = {
  id: number;
  question: string;
  answer: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? '';

const health = document.querySelector('#health')!;
const form = document.querySelector('form')!;
const list = document.querySelector('#questions')!;

async function refresh() {
  const status = await fetch(`${API_URL}/api/health`).then((r) => r.json());

  health.textContent = `API OK · ${status.db}`;

  const questions: Question[] = await fetch(
    `${API_URL}/api/questions`,
  ).then((r) => r.json());

  list.replaceChildren(
    ...questions.map((q) => {
      const item = document.createElement('li');
      item.textContent = `${q.question} → ${q.answer}`;
      return item;
    }),
  );
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const question = new FormData(form).get('question');

  await fetch(`${API_URL}/api/questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question }),
  });

  form.reset();

  await refresh();
});

refresh();

