"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Participant = {
  id: number;
  name: string;
  imageUrl?: string | null;
};

type Result = {
  id: number;
  participantId: number;
  totalVotes: number;
  participant: {
    id: number;
    name: string;
    imageUrl?: string | null;
  };
};

export default function HomePage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [bulkQuantity, setBulkQuantity] = useState(10);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);

  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => b.totalVotes - a.totalVotes);
  }, [results]);

  const fetchParticipants = useCallback(async () => {
    const response = await fetch("/api/participantes");
    const items = await response.json();
    setParticipants(items);
    if (items.length > 0 && selectedId === null) {
      setSelectedId(items[0].id);
    }
  }, [selectedId]);

  const fetchResults = useCallback(async () => {
    const response = await fetch("/api/resultados");
    const items = await response.json();
    setResults(items);
  }, []);

  useEffect(() => {
    fetchParticipants();
    fetchResults();
    const interval = setInterval(fetchResults, 6000);
    return () => clearInterval(interval);
  }, [fetchParticipants, fetchResults]);

  const handleVote = async () => {
    if (!selectedId) return;
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/votos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: selectedId,
          origin: window.navigator.userAgent,
          source: "web"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.toString() ?? "Falha ao votar.");
      }

      setMessage("Voto enviado para processamento. Atualize em alguns segundos.");
      fetchResults();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkVote = async () => {
    if (!selectedId || bulkQuantity <= 0) return;
    setIsBulkSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/votos-em-massa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: selectedId,
          quantity: bulkQuantity,
          origin: window.navigator.userAgent,
          source: "admin"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.toString() ?? "Falha ao inserir votos em massa.");
      }

      const data = await response.json();
      setMessage(`Foram enfileirados ${data.result.quantity} votos para o participante selecionado.`);
      fetchResults();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  return (
    <main>
      <div className="container">
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h1>Votação BBB</h1>
          <p style={{ color: "#b8c6ff", marginTop: "0.8rem" }}>
            Envie seu voto e acompanhe o processamento assíncrono por fila.
          </p>
        </div>

        <div className="stats-grid">
          <section className="card">
            <h2>Votar</h2>
            <div className="list-card" style={{ marginTop: "1rem" }}>
              <label htmlFor="participant">Escolha um participante</label>
              <select
                id="participant"
                value={selectedId ?? undefined}
                onChange={(event) => setSelectedId(Number(event.target.value))}
              >
                {participants.map((participant) => (
                  <option key={participant.id} value={participant.id}>
                    {participant.name}
                  </option>
                ))}
              </select>
              <button onClick={handleVote} disabled={isSubmitting || selectedId === null}>
                {isSubmitting ? "Enviando voto..." : "Enviar voto"}
              </button>
            </div>
          </section>

          <section className="card">
            <h2>Votos em massa</h2>
            <div className="list-card" style={{ marginTop: "1rem" }}>
              <label htmlFor="bulkQuantity">Quantidade de votos</label>
              <input
                id="bulkQuantity"
                type="number"
                min={1}
                max={500}
                value={bulkQuantity}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setBulkQuantity(Number.isFinite(value) ? value : 0);
                }}
              />
              <button onClick={handleBulkVote} disabled={isBulkSubmitting || selectedId === null}>
                {isBulkSubmitting ? "Enfileirando votos..." : "Inserir votos em massa"}
              </button>
              {message ? <p style={{ marginTop: "1rem" }}>{message}</p> : null}
            </div>
          </section>

          <section className="card">
            <h2>Resultados</h2>
            <div className="list-card" style={{ marginTop: "1rem" }}>
              {sortedResults.length === 0 ? (
                <p>Nenhum voto processado ainda.</p>
              ) : (
                sortedResults.map((result) => (
                  <div key={result.id} style={{ padding: "0.8rem", borderRadius: "14px", background: "rgba(255,255,255,0.03)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                      <span>{result.participant.name}</span>
                      <span className="badge">{result.totalVotes} votos</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
