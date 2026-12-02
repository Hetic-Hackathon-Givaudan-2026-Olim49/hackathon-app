import express from 'express';
import pg from 'pg';

try {
  process.loadEnvFile();
} catch {
  // Pas de .env : on garde l'environnement tel quel
}

const { DATABASE_URL, DATA_API_URL } = process.env;

const PORT = Number(process.env.PORT ?? 3000);

const db = new pg.Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL?.includes('render.com')
    ? { rejectUnauthorized: false }
    : false,
});

const app = express();

app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS');

  if (_req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());

app.get('/api/health', async (_req, res) => {
  const { rows } = await db.query('SELECT version()');

  res.json({
    status: 'ok',
    db: rows[0].version,
  });
});

app.get('/api/questions', async (_req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM questions ORDER BY id DESC LIMIT 10',
  );

  res.json(rows);
});

app.post('/api/questions', async (req, res) => {
  const question = String(req.body?.question ?? '').trim();

  if (!question) {
    res.status(400).json({
      error: 'Question manquante',
    });
    return;
  }

  const answer = await ask(question);

  const { rows } = await db.query(
    'INSERT INTO questions (question, answer) VALUES ($1, $2) RETURNING *',
    [question, answer],
  );

  res.status(201).json(rows[0]);
});

// Relais vers l'API Data « Veille par impact » (équipe Data/IA).
// Seules les routes de la plateforme des commerciaux sont relayées, jamais /admin.

const DELAI_DATA_MS = 20_000;
// L'analyse ponctuelle peut prendre plusieurs minutes avec un LLM
const DELAI_ANALYSE_MS = 240_000;
const PARAMETRES_RAPPORT = ['profil_id', 'debut', 'fin', 'limite', 'dummy'];

async function relayer(
  res: express.Response,
  chemin: string,
  options: { methode?: string; corps?: unknown; delai?: number } = {},
) {
  if (!DATA_API_URL) {
    res.status(503).json({ detail: 'API Data non configurée (DATA_API_URL).' });
    return;
  }

  try {
    const reponse = await fetch(`${DATA_API_URL.replace(/\/$/, '')}${chemin}`, {
      method: options.methode ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        // Sans cet en-tête, ngrok renvoie une page HTML d'avertissement
        'ngrok-skip-browser-warning': '1',
      },
      body:
        options.corps === undefined ? undefined : JSON.stringify(options.corps),
      signal: AbortSignal.timeout(options.delai ?? DELAI_DATA_MS),
    });
    const texte = await reponse.text();
    res
      .status(reponse.status)
      .type(reponse.headers.get('content-type') ?? 'application/json')
      .send(texte);
  } catch (error) {
    console.error('API Data injoignable :', error);
    res.status(502).json({ detail: 'API Data injoignable.' });
  }
}

const idChemin = (id: string) => encodeURIComponent(id);

app.get('/api/veille/profiles', (_req, res) => relayer(res, '/profiles'));

app.post('/api/veille/profiles', (req, res) =>
  relayer(res, '/profiles', { methode: 'POST', corps: req.body }),
);

app.put('/api/veille/profiles/:id', (req, res) =>
  relayer(res, `/profiles/${idChemin(req.params.id)}`, {
    methode: 'PUT',
    corps: req.body,
  }),
);

app.get('/api/veille/report', (req, res) => {
  const parametres = new URLSearchParams();
  for (const nom of PARAMETRES_RAPPORT) {
    const valeur = req.query[nom];
    if (typeof valeur === 'string') parametres.set(nom, valeur);
  }
  const requete = parametres.toString();
  return relayer(res, `/report${requete ? `?${requete}` : ''}`);
});

app.post('/api/veille/opportunities/:id/feedback', (req, res) =>
  relayer(res, `/opportunities/${idChemin(req.params.id)}/feedback`, {
    methode: 'POST',
    corps: req.body,
  }),
);

app.post('/api/veille/opportunities/:id/doublon', (req, res) =>
  relayer(res, `/opportunities/${idChemin(req.params.id)}/doublon`, {
    methode: 'POST',
    corps: req.body,
  }),
);

app.post('/api/veille/analyze', (req, res) =>
  relayer(res, '/analyze', {
    methode: 'POST',
    corps: req.body,
    delai: DELAI_ANALYSE_MS,
  }),
);

type DataOpportunity = {
  entreprise?: string;
  type_opportunite?: string;
  division_givaudan?: string;
  hypothese?: string;
  fenetre_action?: string;
  question_client?: string;
  confiance?: string;
};

type DataEntreprise = {
  nom?: string;
};

type DataFiche = {
  ce_que_ca_implique?: string;
  entreprise?: DataEntreprise;
  opportunite?: DataOpportunity;
  question_a_poser?: string;
  confiance?: string;
};

type DataResponse = {
  mode?: string;
  fiches?: DataFiche[];
};

function fallback(question: string): string {
  return `[SIMULATION IA] Synthèse simulée pour la question : "${question}". L'API Data n'est pas disponible.`;
}

async function ask(question: string): Promise<string> {
  const cached = await db.query(
    'SELECT answer FROM cached_answers WHERE question = $1',
    [question],
  );

  if (cached.rows.length > 0) {
    return `[CACHE IA]\n${cached.rows[0].answer}`;
  }

  if (!DATA_API_URL) {
    return fallback(question);
  }

  try {
    const response = await fetch(`${DATA_API_URL}/opportunities?dummy=true`, {
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': '1',
      },
    });

    if (!response.ok) {
      throw new Error(`Data API : ${response.status}`);
    }

    const data = (await response.json()) as DataResponse;
    const fiche = data.fiches?.[0];

    if (!fiche) {
      throw new Error('Aucune opportunité retournée par la Data API');
    }

    const entreprise =
      fiche.entreprise?.nom ??
      fiche.opportunite?.entreprise ??
      'Entreprise non précisée';

    const implication =
      fiche.ce_que_ca_implique ?? 'Aucune implication commerciale disponible.';

    const opportunite =
      fiche.opportunite?.hypothese ??
      'Aucune hypothèse d’opportunité disponible.';

    const questionClient =
      fiche.question_a_poser ??
      fiche.opportunite?.question_client ??
      'Aucune question client proposée.';

    const confiance =
      fiche.confiance ?? fiche.opportunite?.confiance ?? 'non précisée';

    return [
      '[DATA API - MODE DUMMY]',
      `Entreprise : ${entreprise}`,
      `Impact : ${implication}`,
      `Opportunité : ${opportunite}`,
      `Question à poser au client : ${questionClient}`,
      `Confiance : ${confiance}`,
    ].join('\n');
  } catch (error) {
    console.error('API Data indisponible, utilisation du fallback :', error);
    return fallback(question);
  }
}

app.listen(PORT, () => {
  console.log(`API sur http://localhost:${PORT}`);
});
