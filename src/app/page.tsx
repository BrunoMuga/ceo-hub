"use client";

import { FormEvent, useEffect, useState } from "react";

type Task = {
  id: number;
  title: string;
  area: "YouTube" | "Marketing" | "Empresa";
  due: string;
  done: boolean;
};

const initialTasks: Task[] = [
  { id: 1, title: "Publicar vídeo semanal", area: "YouTube", due: "Hoje", done: false },
  { id: 2, title: "Aprovar campanhas de dezembro", area: "Marketing", due: "Hoje", done: false },
  { id: 3, title: "Revisar relatório financeiro", area: "Empresa", due: "Amanhã", done: true },
];

const navItems = ["Visão geral", "Tarefas", "Contas", "Conteúdo", "Relatórios"];

export default function Home() {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeNav, setActiveNav] = useState("Visão geral");
  const [taskTitle, setTaskTitle] = useState("");
  const [youtube, setYoutube] = useState<{
    connected: boolean;
    channel?: { title: string; subscriberCount: string };
  }>({ connected: false });

  useEffect(() => {
    fetch("/api/auth/youtube/status")
      .then((response) => response.json())
      .then((status) => setYoutube(status))
      .catch(() => setYoutube({ connected: false }));
  }, []);

  async function disconnectYouTube() {
    await fetch("/api/auth/youtube/disconnect", { method: "POST" });
    setYoutube({ connected: false });
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = taskTitle.trim();
    if (!title) return;
    setTasks((current) => [
      { id: Date.now(), title, area: "Empresa", due: "Hoje", done: false },
      ...current,
    ]);
    setTaskTitle("");
  }

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>CEO Hub</span>
        </div>

        <nav className="nav-list" aria-label="Navegação principal">
          {navItems.map((item) => (
            <button
              className={`nav-item ${activeNav === item ? "active" : ""}`}
              key={item}
              onClick={() => setActiveNav(item)}
              type="button"
            >
              <span className="nav-dot" />
              {item}
            </button>
          ))}
        </nav>

        <div className="workspace-card">
          <span className="workspace-label">Workspace</span>
          <strong>Negócio principal</strong>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Domingo, 27 de dezembro</p>
            <h1>Bom dia, CEO</h1>
          </div>
          <button className="profile-button" type="button" aria-label="Abrir perfil">
            BM
          </button>
        </header>

        <section className="metrics-grid" aria-label="Resumo executivo">
          <article className="metric-card metric-primary">
            <p>Receita do mês</p>
            <strong>R$ 48.320</strong>
            <span>+12,4% vs. mês anterior</span>
          </article>
          <article className="metric-card">
            <p>Crescimento YouTube</p>
            <strong>+8.240</strong>
            <span>inscritos este mês</span>
          </article>
          <article className="metric-card">
            <p>Campanhas ativas</p>
            <strong>7</strong>
            <span>3 precisam de atenção</span>
          </article>
          <article className="metric-card">
            <p>Tempo salvo</p>
            <strong>18h</strong>
            <span>por automação</span>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel priorities">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Hoje</p>
                <h2>Prioridades</h2>
              </div>
              <span className="count-badge">{tasks.filter((task) => !task.done).length}</span>
            </div>

            <form className="task-form" onSubmit={addTask}>
              <input
                aria-label="Nova tarefa"
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="Adicionar uma prioridade..."
                value={taskTitle}
              />
              <button type="submit">Adicionar</button>
            </form>

            <div className="task-list">
              {tasks.map((task) => (
                <label className={`task-row ${task.done ? "done" : ""}`} key={task.id}>
                  <input
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    type="checkbox"
                  />
                  <span className="custom-check" />
                  <span className="task-copy">
                    <strong>{task.title}</strong>
                    <small>{task.area}</small>
                  </span>
                  <span className="task-due">{task.due}</span>
                </label>
              ))}
            </div>
          </article>

          <article className="panel accounts">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Conectadas</p>
                <h2>Minhas contas</h2>
              </div>
              {youtube.connected ? (
                <button className="ghost-button" onClick={disconnectYouTube} type="button">
                  Desconectar
                </button>
              ) : (
                <a className="connect-button" href="/api/auth/youtube/start">
                  Conectar YouTube
                </a>
              )}
            </div>

            <div className="account-list">
              {youtube.connected && youtube.channel ? (
                <div className="account-row" key="youtube">
                  <span className="account-logo">YT</span>
                  <span>
                    <strong>{youtube.channel.title}</strong>
                    <small>
                      {Number(youtube.channel.subscriberCount).toLocaleString("pt-BR")} inscritos
                    </small>
                  </span>
                  <span className="status-dot" aria-label="Conectada" />
                </div>
              ) : (
                <div className="account-row account-disconnected" key="youtube">
                  <span className="account-logo">YT</span>
                  <span>
                    <strong>YouTube</strong>
                    <small>Conta não conectada</small>
                  </span>
                  <a href="/api/auth/youtube/start" aria-label="Conectar YouTube">
                    Conectar
                  </a>
                </div>
              )}
              {[
                ["IG", "Instagram", "38.2k seguidores"],
                ["AD", "Google Ads", "R$ 12.4k gastos"],
              ].map(([initials, name, detail]) => (
                <div className="account-row" key={name}>
                  <span className="account-logo">{initials}</span>
                  <span>
                    <strong>{name}</strong>
                    <small>{detail}</small>
                  </span>
                  <span className="status-dot" aria-label="Conectada" />
                </div>
              ))}
            </div>
          </article>

          <article className="panel activity">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Últimos 7 dias</p>
                <h2>Visão do negócio</h2>
              </div>
            </div>
            <div className="chart" aria-label="Gráfico de desempenho da semana">
              {[38, 52, 47, 68, 61, 82, 74].map((height, index) => (
                <div className="bar-column" key={index}>
                  <div className="bar" style={{ height: `${height}%` }} />
                  <span>{["S", "T", "Q", "Q", "S", "S", "D"][index]}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
