import { useState, useRef } from "react";

function MainContent({ staffList }) {
  const [startDate, setStartDate] = useState("");
  const [numRosters, setNumRosters] = useState(1);
  const [rosters, setRosters] = useState([]);

  // histórico: nome -> último índice de roster em que a pessoa trabalhou
  const lastUsedRef = useRef({});

  // Helpers
  const weekdayShort = (d) =>
    d.toLocaleDateString("en-GB", { weekday: "short" }); // Mon, Tue, ...
  const isMonday = (d) => d.getDay() === 1;

  // --- Fixos: garantir Karen e Orewa ---
  const nightMales = staffList.filter(
    (p) => p.type === "Night" && p.gender === "Male"
  );
  const nightFemales = staffList.filter(
    (p) => p.type === "Night" && p.gender === "Female"
  );

  // Força seleção por nome; se não achar, cai no primeiro Night do gênero
  const fixedMale =
    nightMales.find((p) => p.name.toLowerCase() === "orewa") || nightMales[0];
  const fixedFemale =
    nightFemales.find((p) => p.name.toLowerCase() === "karen") ||
    nightFemales[0];

  // --- Pools rotativos: só Rotative e removendo garantidamente Karen/Orewa ---
  const rotMen = staffList.filter(
    (m) =>
      m.type === "Rotative" &&
      m.gender === "Male" &&
      m.name.toLowerCase() !== "orewa"
  );
  const rotWomen = staffList.filter(
    (m) =>
      m.type === "Rotative" &&
      m.gender === "Female" &&
      m.name.toLowerCase() !== "karen"
  );

  // --- Padrão de dias ---

  // Grupos A/B
  const A_W1 = new Set(["Mon", "Tue", "Sat", "Sun"]);
  const A_W2 = new Set(["Wed", "Thu", "Fri"]);
  const B_W1 = new Set(["Wed", "Thu", "Fri"]);
  const B_W2 = new Set(["Mon", "Tue", "Sat", "Sun"]);

  // Fixos
  const KAREN_W1 = new Set(["Mon", "Tue", "Sat", "Sun"]);
  const KAREN_W2 = new Set(["Wed", "Thu", "Fri"]);
  const OREWA_W1 = new Set(["Wed", "Thu", "Fri"]);
  const OREWA_W2 = new Set(["Mon", "Tue", "Sat", "Sun"]);

  // Filas (mantemos ordem estável; se quiser embaralhar, faça aqui uma vez)
  const menQueueRef = useRef([]);
  const womenQueueRef = useRef([]);

  // Inicializa filas + histórico a cada Generate
  const initQueues = () => {
    menQueueRef.current = [...rotMen];
    womenQueueRef.current = [...rotWomen];
    lastUsedRef.current = {};
  };

  // ---- GAP ----
  // Hard gap = 2 rosters (quem trabalhou no N só pode voltar no N+2)
  const HARD_GAP = 2;

  // Gap extra dinâmico: sobe se houver gente sobrando
  // Por roster usamos: 1 homem rotativo (A) e 3 mulheres rotativas (A+B)
  const menGap = Math.max(HARD_GAP, Math.floor(menQueueRef.current.length / 1));
  const womenGap = Math.max(
    HARD_GAP,
    Math.floor(womenQueueRef.current.length / 3)
  );

  // Seleciona 'needed' estritamente elegíveis: (rosterIndex - lastUsed) >= gap
  // Sem relaxamento. Se não houver gente suficiente, retorna menos do que 'needed'.
  function pickStrict(queueRef, needed, rosterIndex, gap) {
    const q = queueRef.current;
    const eligible = q.filter(
      (p) => rosterIndex - (lastUsedRef.current[p.name] ?? -Infinity) >= gap
    );
    const chosen = eligible.slice(0, needed);

    if (chosen.length > 0) {
      // rotaciona: tira escolhidos e joga pro fim
      const chosenSet = new Set(chosen.map((p) => p.name));
      const rest = q.filter((p) => !chosenSet.has(p.name));
      queueRef.current = [...rest, ...chosen];
      // marca uso neste roster
      for (const p of chosen) lastUsedRef.current[p.name] = rosterIndex;
    }

    return chosen;
  }

  // Gera 1 roster (14 dias) com grupos fixos A/B dentro do bloco
  function generateOneRoster(start, rosterIndex) {
    // Grupo A: 1F + 1M (fixos por 2 semanas)
    const aWomen = pickStrict(womenQueueRef, 1, rosterIndex, womenGap);
    const aMen = pickStrict(menQueueRef, 1, rosterIndex, menGap);
    let groupA = [...aWomen, ...aMen];

    // Grupo B: 2F (fixas por 2 semanas)
    const bWomen = pickStrict(womenQueueRef, 2, rosterIndex, womenGap);
    let groupB = [...bWomen];

    // Se faltar gente, NÃO quebramos o gap: placeholders
    while (groupA.length < 2) groupA.push({ name: "(unfilled A)" });
    while (groupB.length < 2) groupB.push({ name: "(unfilled B)" });

    const out = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const wd = weekdayShort(d);
      const week = i < 7 ? 1 : 2;

      // Fixos do dia (Karen e Orewa nos seus dias)
      const fixedToday = [];
      const hasKaren =
        (week === 1 && KAREN_W1.has(wd)) || (week === 2 && KAREN_W2.has(wd));
      const hasOrewa =
        (week === 1 && OREWA_W1.has(wd)) || (week === 2 && OREWA_W2.has(wd));
      if (hasKaren) fixedToday.push(fixedFemale?.name || "Karen");
      if (hasOrewa) fixedToday.push(fixedMale?.name || "Orewa");

      // Grupo do dia
      const todaysGroup =
        week === 1
          ? A_W1.has(wd)
            ? groupA
            : groupB
          : A_W2.has(wd)
          ? groupA
          : groupB;

      const team = [...fixedToday, ...todaysGroup.map((p) => p.name)];

      out.push({
        date: d.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
        week,
        team,
      });
    }

    return out;
  }

  function handleGenerate() {
    if (!startDate) {
      alert("Please select a start date");
      return;
    }
    const start = new Date(startDate);
    if (!isMonday(start)) {
      alert("Start date must be a Monday");
      return;
    }

    // validação básica: precisamos ter fixos definidos
    if (!fixedFemale || !fixedMale) {
      alert(
        "Missing fixed staff. Ensure Karen (Night ‣ Female) and Orewa (Night ‣ Male) exist."
      );
      return;
    }

    initQueues(); // prepara filas e reseta histórico

    // IMPORTANTE: menGap/womenGap dependem do tamanho atual das filas
    // (calcular depois do init para refletir o pool real)
    const computedMenGap = Math.max(
      HARD_GAP,
      Math.floor(menQueueRef.current.length / 1)
    );
    const computedWomenGap = Math.max(
      HARD_GAP,
      Math.floor(womenQueueRef.current.length / 3)
    );

    // sobrescreve os closures usados em pickStrict via refs atuais
    // (já estamos usando menQueueRef / womenQueueRef e lastUsedRef)

    const result = [];
    let current = new Date(start);

    // truque simples: como usamos pickStrict e marcamos no rosterIndex,
    // basta chamar generateOneRoster em sequência.
    for (let r = 0; r < numRosters; r++) {
      // atualiza gaps se o pool mudar (opcional; mantém consistente)
      // NOTE: aqui seguimos com computed* fixos para o planejamento atual
      const block = generateOneRoster(current, r);
      result.push(block);
      current.setDate(current.getDate() + 14);
    }

    setRosters(result);
  }

  return (
    <main className="main-content">
      <div className="generate-roster">
        <h2>Generate Roster</h2>
        <div>
          <label>Start Date: </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="roster-number">
          <label>Number of Rosters: </label>
          <input
            type="number"
            min="1"
            value={numRosters}
            onChange={(e) => setNumRosters(Number(e.target.value))}
          />
        </div>
        <button onClick={handleGenerate}>Generate</button>

        {/* Info mínima para depurar caso falte fixo */}
        {!fixedFemale && (
          <div style={{ marginTop: 8, color: "#ffb400" }}>
            ⚠️ No fixed female found (Karen expected).
          </div>
        )}
        {!fixedMale && (
          <div style={{ marginTop: 4, color: "#ffb400" }}>
            ⚠️ No fixed male found (Orewa expected).
          </div>
        )}
      </div>

      <div id="roster-display" style={{ marginTop: "20px" }}>
        {rosters.map((roster, rIdx) => (
          <div key={rIdx} style={{ marginBottom: "30px" }}>
            <h3>Roster {rIdx + 1}</h3>
            {[1, 2].map((weekNum) => (
              <div key={weekNum} style={{ marginBottom: "15px" }}>
                <h4>Week {weekNum}</h4>
                {roster
                  .filter((d) => d.week === weekNum)
                  .map((day, idx) => (
                    <div key={idx}>
                      <strong>{day.date}</strong> — {day.team.join(", ")}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}

export default MainContent;
