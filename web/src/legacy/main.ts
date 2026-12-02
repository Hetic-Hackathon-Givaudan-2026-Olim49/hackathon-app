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
  await fetch(`${API_URL}/api/health`).then((r) => r.json());

  health.textContent = `🟢 API connectée · PostgreSQL actif`;

  const questions: Question[] = await fetch(`${API_URL}/api/questions`).then(
    (r) => r.json(),
  );

  list.replaceChildren(
    ...questions.map((q) => {
      const item = document.createElement('li');

      item.style.background = '#ffffff';
      item.style.padding = '16px';
      item.style.marginBottom = '16px';
      item.style.borderRadius = '12px';
      item.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
      item.style.listStyle = 'none';

      let badge = '🔵 Data API';

      if (q.answer.includes('[CACHE IA]')) {
        badge = '🟢 Cache IA';
      }

      if (q.answer.includes('DUMMY')) {
        badge = '🟠 Mode secours';
      }

      item.innerHTML = `
        <div style="font-weight:bold;margin-bottom:12px">
          ${badge}
        </div>

        <div style="margin-bottom:10px">
          <strong>Question</strong><br>
          ${q.question}
        </div>

        <div>
          <strong>Réponse</strong><br>
          ${q.answer}
        </div>
      `;

      return item;
    }),
  );
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const question = new FormData(form).get('question');

  health.textContent = '⏳ Analyse en cours...';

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
