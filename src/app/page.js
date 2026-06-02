"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./page.module.css";

const STORAGE_KEY = "dont-be-excluded-data";
const AUTH_STORAGE_KEY = "dont-be-excluded-auth";

const AVATAR_OPTIONS = [
  { key: "dog", src: "/avatars/dog.svg", alt: "Dog avatar" },
  { key: "rabbit", src: "/avatars/rabbit.svg", alt: "Rabbit avatar" },
  { key: "cat", src: "/avatars/cat.svg", alt: "Cat avatar" },
  { key: "fox", src: "/avatars/fox.svg", alt: "Fox avatar" },
  { key: "bear", src: "/avatars/bear.svg", alt: "Bear avatar" },
];

const SAMPLE_CONVERSAS = [
  {
    id: 1,
    titulo: "Need help with an equation",
    texto:
      "Hi, I am stuck on a math exercise about quadratic equations. Can someone explain where to start?",
    usuario: "magic-rabbit",
    avatar: "rabbit",
    data: "2026-01-01",
  },
  {
    id: 2,
    titulo: "History homework question",
    texto:
      "I am building a summary for homework and I am not sure which key points to include. Any structure tips?",
    usuario: "jedi-mentor",
    avatar: "bear",
    data: "2026-01-03",
  },
  {
    id: 3,
    titulo: "Question about a computer game",
    texto:
      "In my strategy game, level 4 does not unlock even after I complete all objectives. Could this be a bug or a hidden task?",
    usuario: "pixel-ninja",
    avatar: "dog",
    data: "2026-01-06",
  },
  {
    id: 4,
    titulo: "Online study meetup",
    texto:
      "I am looking for people to schedule an online meetup and review exercises together this week. Who is in?",
    usuario: "blue-comet",
    avatar: "fox",
    data: "2026-01-08",
  },
];

const ANON_NAMES = [
  "lunar-fox",
  "cosmic-wind",
  "eco-neon",
  "turbo-origami",
  "astro-bamboo",
  "quantum-umbrella",
  "serene-rocket",
  "pixel-dragon",
];

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getRandomAnonName() {
  return ANON_NAMES[Math.floor(Math.random() * ANON_NAMES.length)];
}

function getRandomAvatarKey() {
  const randomIndex = Math.floor(Math.random() * AVATAR_OPTIONS.length);
  return AVATAR_OPTIONS[randomIndex].key;
}

function getAvatarByKey(key) {
  return AVATAR_OPTIONS.find((item) => item.key === key) ?? AVATAR_OPTIONS[0];
}

function getRandomIdentity() {
  return {
    usuario: getRandomAnonName(),
    avatar: getRandomAvatarKey(),
  };
}

function loadInitialLoggedUser() {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.usuario || !parsed.avatar) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function normalizeResposta(resposta) {
  if (!resposta) {
    return null;
  }

  if (typeof resposta === "string") {
    const texto = resposta.trim();
    if (!texto) {
      return null;
    }

    return {
      texto,
      usuario: "anonymous-user",
      avatar: "cat",
      data: getTodayDate(),
    };
  }

  if (typeof resposta === "object" && resposta.texto) {
    return {
      texto: resposta.texto,
      usuario: resposta.usuario || "anonymous-user",
      avatar: resposta.avatar || "cat",
      data: resposta.data || getTodayDate(),
    };
  }

  return null;
}

function loadInitialConversas() {
  if (typeof window === "undefined") {
    return SAMPLE_CONVERSAS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    const initialData = { conversas: SAMPLE_CONVERSAS };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return SAMPLE_CONVERSAS;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.conversas) || parsed.conversas.length === 0) {
      const initialData = { conversas: SAMPLE_CONVERSAS };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
      return SAMPLE_CONVERSAS;
    }

    const conversasComAvatar = parsed.conversas.map((conversa) => ({
      ...conversa,
      avatar: conversa.avatar || getRandomAvatarKey(),
      resposta: normalizeResposta(conversa.resposta),
    }));
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ conversas: conversasComAvatar }),
    );

    return conversasComAvatar;
  } catch {
    const initialData = { conversas: SAMPLE_CONVERSAS };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return SAMPLE_CONVERSAS;
  }
}

export default function Home() {
  const [conversas, setConversas] = useState(loadInitialConversas);
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [loggedUser, setLoggedUser] = useState(loadInitialLoggedUser);
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const emptyState = conversas.length === 0;

  function handlePublicar(event) {
    event.preventDefault();

    if (!titulo.trim() || !texto.trim()) {
      return;
    }

    const novaConversa = {
      id: Date.now(),
      titulo: titulo.trim(),
      texto: texto.trim(),
      usuario: getRandomAnonName(),
      avatar: getRandomAvatarKey(),
      data: getTodayDate(),
      resposta: "",
    };

    const atualizadas = [novaConversa, ...conversas];
    setConversas(atualizadas);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ conversas: atualizadas }));

    setTitulo("");
    setTexto("");
  }

  function handleAnonymousLogin() {
    const identidade = getRandomIdentity();
    setLoggedUser(identidade);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(identidade));
  }

  function handleOpenReplyForm(conversaId) {
    setActiveReplyId(conversaId);
    setReplyText("");
  }

  function handleSubmitReply(event, conversaId) {
    event.preventDefault();

    if (!replyText.trim() || !loggedUser) {
      return;
    }

    const atualizadas = conversas.map((conversa) => {
      if (conversa.id !== conversaId) {
        return conversa;
      }

      return {
        ...conversa,
        resposta: {
          texto: replyText.trim(),
          usuario: loggedUser.usuario,
          avatar: loggedUser.avatar,
          data: getTodayDate(),
        },
      };
    });

    setConversas(atualizadas);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ conversas: atualizadas }));
    setActiveReplyId(null);
    setReplyText("");
  }

  const displayedIdentity = loggedUser ?? {
    usuario: "not-logged",
    avatar: "cat",
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.topMenu}>
          <div className={styles.userBox}>
            <div className={styles.avatar}>
              <Image
                src={getAvatarByKey(displayedIdentity.avatar).src}
                alt={getAvatarByKey(displayedIdentity.avatar).alt}
                className={styles.avatarImage}
                width={44}
                height={44}
              />
            </div>
            <div className={styles.userMeta}>
              <span>Logged in user name</span>
              <strong>{displayedIdentity.usuario}</strong>
            </div>
          </div>
          <div className={styles.menuActions}>
            <button type="button" onClick={handleAnonymousLogin}>
              Login as anonymous
            </button>
            <span className={styles.orLabel}>OR</span>
            <button type="button" onClick={handleAnonymousLogin}>
              Login as anonymous
            </button>
          </div>
        </section>

        <section className={styles.hero}>
          <h1>Dont Be Excluded</h1>
          <p>
            A safe space to ask for help, clear your doubts, and chat anonymously. <br/>
            Designed for introverted, neurodiverse, or shy students who want to connect without the pressure of gender, race or other identification.
          </p>
        </section>

        <section className={styles.editor}>
          <h2>Create conversation</h2>
          {loggedUser ? (
            <form onSubmit={handlePublicar} className={styles.form}>
              <input
                type="text"
                placeholder="Conversation title"
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                maxLength={80}
              />
              <textarea
                placeholder="Write your message..."
                value={texto}
                onChange={(event) => setTexto(event.target.value)}
                maxLength={320}
                rows={4}
              />
              <button type="submit">Post anonymously</button>
            </form>
          ) : (
            <div className={styles.empty}>
              Please use one of the anonymous login buttons in the top menu to
              create a post.
            </div>
          )}
        </section>

        <section className={styles.feed}>
          <h2>Recent conversations</h2>
          {emptyState ? (
            <div className={styles.empty}>No conversations yet.</div>
          ) : (
            <ul className={styles.lista}>
              {conversas.map((conversa) => (
                <li key={conversa.id} className={styles.card}>
                  <div className={styles.avatar}>
                    <Image
                      src={getAvatarByKey(conversa.avatar).src}
                      alt={getAvatarByKey(conversa.avatar).alt}
                      className={styles.avatarImage}
                      width={44}
                      height={44}
                    />
                  </div>
                  <div className={styles.content}>
                    <div className={styles.headerLinha}>
                      <strong>{conversa.usuario}</strong>
                      <div className={styles.postActions}>
                        <span>{conversa.data}</span>
                        {loggedUser && !conversa.resposta && (
                          <button
                            type="button"
                            className={styles.replyIconButton}
                            onClick={() => handleOpenReplyForm(conversa.id)}
                            aria-label="Reply"
                            title="Reply"
                          >
                            <svg viewBox="0 0 24 24" className={styles.replyIcon}>
                              <path
                                d="M10 7L4 12L10 17"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M5 12h8c4 0 7 2.2 7 6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                    <h3>{conversa.titulo}</h3>
                    <p>{conversa.texto}</p>
                    {activeReplyId === conversa.id && !conversa.resposta && (
                      <form
                        className={styles.replyForm}
                        onSubmit={(event) => handleSubmitReply(event, conversa.id)}
                      >
                        <textarea
                          placeholder="Write your reply..."
                          value={replyText}
                          onChange={(event) => setReplyText(event.target.value)}
                          maxLength={280}
                          rows={3}
                        />
                        <button type="submit">Send reply</button>
                      </form>
                    )}
                    {conversa.resposta && (
                      <div className={styles.replyBox}>
                        <strong>Reply</strong>
                        <div className={styles.replyMeta}>
                          <div className={styles.replyAvatar}>
                            <Image
                              src={getAvatarByKey(conversa.resposta.avatar).src}
                              alt={getAvatarByKey(conversa.resposta.avatar).alt}
                              className={styles.avatarImage}
                              width={24}
                              height={24}
                            />
                          </div>
                          <span>{conversa.resposta.usuario}</span>
                        </div>
                        <p>{conversa.resposta.texto}</p>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className={styles.footer}>
          Created by Miguel Franco, an 11-year-old student using Copilot AI and
          his dad&apos;s instructions. This is a working prototype, safe to play!
          Hopefully it will earn me a nice grade for my English homework.
        </footer>
      </main>
    </div>
  );
}
