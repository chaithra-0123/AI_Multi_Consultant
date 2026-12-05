
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://ai-multi-consultant.onrender.com/api";
const consultants = [
  { id: "finance", name: "Financial Consultant", icon: "💰", color: "finance", description: "Budgeting, saving and personal finance", welcome: "How can I help you manage your money?" },
  { id: "nutrition", name: "Nutrition Consultant", icon: "🥗", color: "nutrition", description: "Healthy eating and nutrition guidance", welcome: "Let's talk about your nutrition and healthy habits." },
  { id: "career", name: "Career Coach", icon: "🚀", color: "career", description: "Careers, resumes and interview preparation", welcome: "What career goal would you like to work towards?" },
  { id: "english", name: "English Tutor", icon: "📚", color: "english", description: "Grammar, vocabulary and communication", welcome: "Let's improve your English together. What would you like to learn?" },
  { id: "general", name: "General AI Assistant", icon: "✨", color: "general", description: "Ask questions and explore ideas", welcome: "Hello! I'm your AI assistant. How can I help you today?" }
];

const newId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;

function App() {
  const [token, setToken] = useState(localStorage.getItem("amc_token") || "");
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [consultant, setConsultant] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("amc_chats") || "[]"); }
    catch { return []; }
  });
  const [chatId, setChatId] = useState(null);
  const [chatTitle, setChatTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(localStorage.getItem("amc_theme") === "dark");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [listening, setListening] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en-IN");
  const [selectedImage, setSelectedImage] = useState(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("amc_chats", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("amc_theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!token) return;
    axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000
    }).then(res => {
      setUser(res.data.user || res.data);
    }).catch(() => {
      localStorage.removeItem("amc_token");
      setToken("");
      setUser(null);
    });
  }, [token]);

  const authSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const payload = authMode === "login"
        ? { email: authForm.email, password: authForm.password }
        : authForm;

      const res = await axios.post(`${API}${endpoint}`, payload, { timeout: 120000 });
      const receivedToken = res.data.token || res.data.accessToken;

      if (!receivedToken) throw new Error("The server did not return an authentication token.");

      localStorage.setItem("amc_token", receivedToken);
      setToken(receivedToken);
      setUser(res.data.user || { name: authForm.name, email: authForm.email });
      setAuthForm({ name: "", email: "", password: "" });
    } catch (err) {
      setAuthError(err.response?.data?.message || err.response?.data?.detail || err.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("amc_token");
    setToken("");
    setUser(null);
    setConsultant(null);
    setMessages([]);
    setChatId(null);
  };

  const startNewChat = (selected = consultant) => {
    setConsultant(selected);
    setMessages([]);
    setChatId(null);
    setChatTitle("");
    setError("");
    setMessage("");
    setSidebarOpen(false);
  };

  const openChat = (chat) => {
    const selected = consultants.find(c => c.id === chat.consultantId);
    if (!selected) return;
    setConsultant(selected);
    setMessages(chat.messages || []);
    setChatId(chat.id);
    setChatTitle(chat.title || "New conversation");
    setError("");
    setSidebarOpen(false);
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be below 5 MB.");
      return;
    }

    setSelectedImage(file);
  };

  const sendMessage = async (e, retryText = null) => {
    e?.preventDefault();
    const text = (retryText ?? message).trim();
    if ((!text && !selectedImage) || !consultant || loading) return;

    const imageData = selectedImage
      ? await fileToBase64(selectedImage)
      : null;

    const userMessage = {
      role: "user",
      content: text,
      image: imageData
    };

    const updatedMessages = retryText
      ? messages
      : [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);
    setError("");

    const currentId = chatId || newId();
    setChatId(currentId);
    const title = chatTitle || text.slice(0, 42);

    setChatTitle(title);
    setHistory(prev => {
      const existing = prev.find(c => c.id === currentId);
      const chat = {
        id: currentId,
        consultantId: consultant.id,
        title,
        messages: updatedMessages,
        updatedAt: new Date().toISOString()
      };
      return existing
        ? prev.map(c => c.id === currentId ? chat : c)
        : [chat, ...prev];
    });

    try {
      const imageData = selectedImage
        ? await fileToBase64(selectedImage)
        : null;
      const res = await axios.post(
        `${API}/chat`,
        {
          consultantId: consultant.id,
          message: text,
          history: updatedMessages.slice(0, -1),
          chatId: currentId,
          language: selectedLanguage,
          image: imageData
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000
        }
      );

      const answer =
        res.data.response ||
        res.data.reply ||
        res.data.message ||
        res.data.data?.response;

      if (!answer) throw new Error("The AI server returned an empty response.");

      const finalMessages = [...updatedMessages, { role: "assistant", content: answer }];
      setMessages(finalMessages);
      setSelectedImage(null);
      setHistory(prev => prev.map(c =>
        c.id === currentId
          ? { ...c, messages: finalMessages, updatedAt: new Date().toISOString() }
          : c
      ));
    } catch (err) {
      console.error("CHAT REQUEST FAILED:", err);
      console.error("SERVER RESPONSE:", err.response?.data);

      const detail = err.response?.data?.message ||
        err.response?.data?.detail ||
        err.response?.data?.error?.message ||
        err.message;

      setError(`AI response failed: ${detail || "Unknown error"}`);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const deleteChat = (id) => {
    setHistory(prev => prev.filter(c => c.id !== id));
    if (chatId === id) startNewChat(consultant);
  };

  const renameChat = (chat) => {
    const name = window.prompt("Enter a new conversation name:", chat.title);
    if (!name?.trim()) return;
    setHistory(prev => prev.map(c =>
      c.id === chat.id ? { ...c, title: name.trim() } : c
    ));
    if (chatId === chat.id) setChatTitle(name.trim());
  };

  const copyMessage = async (text) => {
    try { await navigator.clipboard.writeText(text); }
    catch { setError("Could not copy this message."); }
  };

  const regenerate = () => {
    const lastUser = [...messages].reverse().find(m => m.role === "user");
    if (lastUser) sendMessage(null, lastUser.content);
  };

  const toggleMicrophone = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      setMessage(prev => `${prev}${prev ? " " : ""}${event.results[0][0].transcript}`);
    };
    recognition.onerror = () => {
      setListening(false);
      setError("Microphone could not recognize your speech. Please try again.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };
  const toggleSpeaker = (text, index) => {
    if (!("speechSynthesis" in window)) {
      setError("Speaker is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    // Stop the current speech if this message is already playing
    if (speakingMessageIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingMessageIndex(null);
      return;
    }

    // Stop any previous message
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();

    const languageCode = selectedLanguage.split("-")[0].toLowerCase();

    const voice =
      voices.find(v => v.lang.toLowerCase() === selectedLanguage.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(languageCode));

    if (voice) utterance.voice = voice;

    utterance.onend = () => setSpeakingMessageIndex(null);

    utterance.onerror = () => {
      setSpeakingMessageIndex(null);
      setError("Speaker playback failed. Please try again.");
    };

    setSpeakingMessageIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const filteredHistory = history.filter(c =>
    (c.title || "").toLowerCase().includes(search.toLowerCase())
  );

  if (!token || !user) {
    return (
      <main className="auth-page">
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
        <section className="auth-card">
          <div className="brand-mark">✦</div>
          <p className="eyebrow">YOUR PERSONAL AI TEAM</p>
          <h1>Welcome to <span>Consultly</span></h1>
          <p className="auth-subtitle">Five specialized AI consultants. One simple workspace.</p>

          <div className="auth-tabs">
            <button className={authMode === "login" ? "active" : ""} onClick={() => { setAuthMode("login"); setAuthError(""); }}>Sign in</button>
            <button className={authMode === "register" ? "active" : ""} onClick={() => { setAuthMode("register"); setAuthError(""); }}>Create account</button>
          </div>

          <form onSubmit={authSubmit} className="auth-form">
            {authMode === "register" && (
              <label>Full name
                <input value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" required />
              </label>
            )}
            <label>Email address
              <input type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" required />
            </label>
            <label>Password
              <input type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Enter your password" minLength="6" required />
            </label>
            {authError && <div className="error-banner">{authError}</div>}
            <button className="primary-button auth-submit" disabled={authLoading}>
              {authLoading ? "Please wait..." : authMode === "login" ? "Sign in to your workspace →" : "Create my account →"}
            </button>
          </form>
          <p className="auth-footnote">Secure access · Your conversations stay in your workspace</p>
        </section>
      </main>
    );
  }

  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="sidebar-brand">
          <div className="brand-mark small">✦</div>
          <div><strong>Consultly</strong><span>AI WORKSPACE</span></div>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)}>×</button>
        </div>

        <button className="new-chat-button" onClick={() => startNewChat()}>
          <span>＋</span> New conversation
        </button>

        <div className="sidebar-section">
          <p className="sidebar-label">YOUR CONSULTANTS</p>
          {consultants.map(c => (
            <button key={c.id} className={`consultant-nav ${consultant?.id === c.id ? "selected" : ""}`} onClick={() => startNewChat(c)}>
              <span className={`consultant-icon ${c.color}`}>{c.icon}</span>
              <span>{c.name}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-section history-section">
          <p className="sidebar-label">RECENT CONVERSATIONS</p>
          <input className="history-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations..." />
          <div className="history-list">
            {filteredHistory.map(chat => (
              <div key={chat.id} className={`history-item ${chat.id === chatId ? "current" : ""}`}>
                <button className="history-open" onClick={() => openChat(chat)}>
                  <span>◷</span><span className="history-title">{chat.title}</span>
                </button>
                <div className="history-actions">
                  <button title="Rename" onClick={() => renameChat(chat)}>✎</button>
                  <button title="Delete" onClick={() => deleteChat(chat.id)}>×</button>
                </div>
              </div>
            ))}
            {filteredHistory.length === 0 && <p className="empty-history">No conversations yet</p>}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="avatar">{(user.name || user.email || "U").charAt(0).toUpperCase()}</div>
            <div className="user-details"><strong>{user.name || "User"}</strong><span>{user.email || ""}</span></div>
            <button className="icon-button" title="Sign out" onClick={logout}>↪</button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
            <div><span className="topbar-kicker">AI MULTI-CONSULTANT</span><strong>{consultant?.name || "Your AI workspace"}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className="online-indicator"><i /> AI workspace</span>
            <button className="icon-button theme-button" title="Toggle theme" onClick={() => setDark(!dark)}>{dark ? "☀" : "☾"}</button>
          </div>
        </header>

        {!consultant ? (
          <section className="welcome-screen">
            <div className="welcome-heading">
              <span className="welcome-pill"><i /> YOUR PERSONAL AI WORKSPACE</span>
              <h1>Good ideas start<br />with <span>the right expert.</span></h1>
              <p>Choose a consultant and get focused guidance for the things that matter to you.</p>
            </div>
            <div className="consultant-grid">
              {consultants.map((c, index) => (
                <button key={c.id} className={`consultant-card ${c.color}`} onClick={() => startNewChat(c)}>
                  <div className="card-top"><span className="large-consultant-icon">{c.icon}</span><span className="card-number">0{index + 1}</span></div>
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                  <span className="card-action">Start conversation <b>↗</b></span>
                </button>
              ))}
            </div>
            <p className="welcome-note">Choose a specialist to begin. Your conversation history is saved in this browser.</p>
          </section>
        ) : (
          <section className="chat-layout">
            <div className="chat-heading">
              <div className={`large-consultant-icon ${consultant.color}`}>{consultant.icon}</div>
              <div><span className="eyebrow">YOUR SPECIALIST</span><h2>{consultant.name}</h2><p>{consultant.description}</p></div>
              <button className="clear-chat-button" onClick={() => startNewChat(consultant)}>＋ New chat</button>
            </div>

            <div className="messages-area">
              {messages.length === 0 && (
                <div className="chat-empty">
                  <div className={`empty-orb ${consultant.color}`}>{consultant.icon}</div>
                  <h2>{consultant.welcome}</h2>
                  <p>Ask a question below to get started.</p>
                  <div className="suggestion-list">
                    {(consultant.id === "finance"
                      ? ["Help me create a monthly budget", "How can I start saving money?"]
                      : consultant.id === "nutrition"
                        ? ["Suggest a balanced daily meal plan", "How can I build healthy eating habits?"]
                        : consultant.id === "career"
                          ? ["Help me prepare for an interview", "How can I improve my resume?"]
                          : consultant.id === "english"
                            ? ["Teach me five useful English phrases", "Help me improve my grammar"]
                            : ["Explain artificial intelligence simply", "Help me plan my day"]
                    ).map(s => <button key={s} onClick={() => setMessage(s)}>{s} <span>↗</span></button>)}
                  </div>
                </div>
              )}

              {messages.map((m, index) => (
                <article key={`${index}-${m.role}`} className={`message-row ${m.role}`}>
                  <div className={`message-avatar ${m.role === "assistant" ? consultant.color : ""}`}>{m.role === "assistant" ? consultant.icon : (user.name || "U").charAt(0).toUpperCase()}</div>
                  <div className="message-content">
                    <div className="message-meta"><strong>{m.role === "assistant" ? consultant.name : "You"}</strong><span>{m.role === "assistant" ? "AI consultant" : "You"}</span></div>
                    {m.image && (
                      <div className="sent-image">
                        <img src={m.image} alt="Uploaded image" />
                      </div>
                    )}

                    {m.content && (
                      <div className="message-bubble">{m.content}</div>
                    )}
                    {m.role === "assistant" && (
                      <div>
                        <button
                          className="copy-button"
                          onClick={() => copyMessage(m.content)}
                        >
                          ▢ Copy
                        </button>

                        <button
                          className="copy-button"
                          onClick={() => toggleSpeaker(m.content, index)}
                        >
                          {speakingMessageIndex === index ? "⏹ Stop" : "🔊 Listen"}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}

              {loading && <div className="thinking-row"><div className={`message-avatar ${consultant.color}`}>{consultant.icon}</div><div><strong>{consultant.name} is thinking</strong><div className="typing-dots"><i /><i /><i /></div></div></div>}
              <div ref={bottomRef} />
            </div>

            {error && <div className="error-banner chat-error"><span>{error}</span><button onClick={() => setError("")}>×</button></div>}

            <form className="composer" onSubmit={sendMessage}>
              {selectedImage && (
                <div className="image-preview">
                  <img
                    src={URL.createObjectURL(selectedImage)}
                    alt="Selected image"
                    width="100"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedImage(null)}
                  >
                    Remove
                  </button>
                </div>
              )}

              <label className="image-upload-btn">
                📷 Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
              <textarea
                ref={inputRef}
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }}
                placeholder={`Message ${consultant.name}...`}
                rows="1"
                disabled={loading}
              />
              <div className="composer-footer">
                <span>AI can make mistakes. Verify important information.</span>
                <div className="composer-actions">

                  <select
                    value={selectedLanguage}
                    onChange={e => setSelectedLanguage(e.target.value)}
                    aria-label="Choose language"
                    style={{
                      padding: "8px",
                      borderRadius: "8px",
                      border: "1px solid #ccc",
                      maxWidth: "115px"
                    }}
                  >
                    <option value="en-IN">English</option>
                    <option value="kn-IN">ಕನ್ನಡ</option>
                    <option value="hi-IN">हिन्दी</option>
                  </select>
                  <button type="button" className={`icon-button mic-button ${listening ? "listening" : ""}`} title="Voice input" onClick={toggleMicrophone}>🎙</button>
                  <button type="submit" className="send-button" disabled={!message.trim() || loading}>{loading ? "..." : "↑"}</button>
                </div>
              </div>
            </form>
            {messages.some(m => m.role === "assistant") && <button className="regenerate-button" onClick={regenerate} disabled={loading}>↻ Regenerate last answer</button>}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
