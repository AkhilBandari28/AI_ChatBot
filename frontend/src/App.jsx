// import { useState, useRef, useEffect } from "react";
// import { MessageSquare, Home, Settings, User, PlusCircle } from "lucide-react";

// export default function App() {
//   const [messages, setMessages] = useState([
//     {
//       sender: "bot",
//       text: "🤖 Hello there! I’m your AI Chatbot — ready to help you learn faster 🚀",
//     },
//   ]);
//   const [input, setInput] = useState("");
//   const chatEndRef = useRef(null);

//   useEffect(() => {
//     chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   const sendMessage = async () => {
//     if (!input.trim()) return;

//     const newMsg = { sender: "user", text: input };
//     setMessages((prev) => [...prev, newMsg]);
//     setInput("");

//     setMessages((prev) => [...prev, { sender: "bot", text: "💭 Thinking..." }]);

//     try {
//       const res = await fetch("http://localhost:5000/api/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ message: input }),
//       });

//       const data = await res.json();

//       setMessages((prev) => [
//         ...prev.slice(0, -1),
//         { sender: "bot", text: data.reply || "Hmm... I couldn’t get that 🤔" },
//       ]);
//     } catch (err) {
//       console.error(err);
//       setMessages((prev) => [
//         ...prev.slice(0, -1),
//         { sender: "bot", text: "⚠️ Server error. Please try again later." },
//       ]);
//     }
//   };

//   const handleKeyPress = (e) => {
//     if (e.key === "Enter") sendMessage();
//   };

//   return (
//     <div className="flex h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white">
//       {/* Sidebar */}
//       <aside className="w-20 md:w-24 bg-black/60 border-r border-cyan-700 flex flex-col items-center py-6 space-y-8 backdrop-blur-lg shadow-lg">
//         <div className="text-3xl font-bold text-cyan-400 mb-4">⚡</div>
//         <button className="p-3 rounded-xl hover:bg-cyan-600/30 transition">
//           <Home className="text-cyan-400" size={28} />
//         </button>
//         <button className="p-3 rounded-xl hover:bg-cyan-600/30 transition">
//           <MessageSquare className="text-cyan-400" size={28} />
//         </button>
//         <button className="p-3 rounded-xl hover:bg-cyan-600/30 transition">
//           <Settings className="text-cyan-400" size={28} />
//         </button>
//       </aside>

//       {/* Main Content */}
//       <div className="flex-1 flex flex-col">
//         {/* Navbar */}
//         <header className="flex items-center justify-between bg-black/60 border-b border-cyan-700 py-4 px-6 shadow-lg backdrop-blur-md">
//           <h1 className="text-2xl font-bold text-cyan-400 tracking-wide">
//             Quick Learners Chatbot 💬
//           </h1>
//           <div className="flex items-center gap-3">
//             <button className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 rounded-full hover:scale-105 transition-transform shadow-lg">
//               <PlusCircle size={20} />
//               <span className="hidden md:block">New Chat</span>
//             </button>
//             <button className="bg-white/10 border border-cyan-700 px-4 py-2 rounded-full hover:bg-cyan-600/30 transition">
//               <User size={22} />
//             </button>
//           </div>
//         </header>

//         {/* Chat Section */}
//         <main className="flex-1 overflow-y-auto p-6 space-y-4 max-w-4xl mx-auto w-full scrollbar-thin scrollbar-thumb-cyan-500 scrollbar-track-gray-800">
//           {messages.map((msg, i) => (
//             <div
//               key={i}
//               className={`flex ${
//                 msg.sender === "user" ? "justify-end" : "justify-start"
//               }`}
//             >
//               <div
//                 className={`p-3 md:p-4 rounded-2xl max-w-xs md:max-w-md shadow-md animate-fadeIn ${
//                   msg.sender === "user"
//                     ? "bg-gradient-to-r from-cyan-600 to-blue-700 text-white rounded-br-none"
//                     : "bg-white/10 text-cyan-100 border border-cyan-700 rounded-bl-none backdrop-blur-lg"
//                 }`}
//               >
//                 {msg.text === "💭 Thinking..." ? (
//                   <div className="animate-pulse text-gray-400">Typing...</div>
//                 ) : (
//                   msg.text
//                 )}
//               </div>
//             </div>
//           ))}
//           <div ref={chatEndRef} />
//         </main>

//         {/* Footer Input */}
//         <footer className="p-4 bg-black/60 border-t border-cyan-700 flex items-center justify-center space-x-3 backdrop-blur-md shadow-inner">
//           <input
//             type="text"
//             className="flex-1 max-w-3xl bg-gray-800 text-white border border-cyan-700 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-cyan-500 placeholder-gray-400"
//             placeholder="Type your message..."
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             onKeyDown={handleKeyPress}
//           />
//           <button
//             onClick={sendMessage}
//             className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-full shadow-lg hover:scale-105 hover:shadow-cyan-500/50 transition-transform duration-200"
//           >
//             Send 🚀
//           </button>
//         </footer>
//       </div>
//     </div>
//   );
// }


// !============================


import { useState, useRef, useEffect } from "react";
import { MessageSquare, Home, Settings, User, PlusCircle } from "lucide-react";

export default function App() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "🤖 Hello there! I’m your AI Chatbot — ready to help you learn faster 🚀",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Thinking placeholder
    setMessages((prev) => [...prev, { sender: "bot", text: "💭 Thinking..." }]);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const botReply = data?.reply ?? "Hmm... I couldn’t get that 🤔";

      setMessages((prev) => [...prev.slice(0, -1), { sender: "bot", text: botReply }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "bot", text: "⚠️ Server error. Please try again later." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Shift+Enter => newline, Enter => send
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-title">Quick AI ⚡</div>
        <button className="side-btn"><Home size={18}/> Home</button>
        <button className="side-btn"><MessageSquare size={18}/> Chats</button>
        <button className="side-btn"><Settings size={18}/> Settings</button>
      </aside>

      <div className="chat-panel">
        <header className="header">
          <h1>AI Chat Assistant</h1>
          <div style={{display: "flex", gap: 8}}>
            <button className="side-btn" style={{padding: "8px 10px"}}><PlusCircle size={16}/> New</button>
          </div>
        </header>

        <main className="chat-area">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.sender === "user" ? "user" : ""}`}>
              <div style={{ whiteSpace: "pre-wrap" }}>{msg.text}</div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </main>

        <footer className="footer">
          <textarea
            className="input-box"
            placeholder="Type your message... (Shift+Enter for newline)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={sendMessage}
            disabled={loading || input.trim() === ""}
          >
            {loading ? "Sending…" : "Send 🚀"}
          </button>
        </footer>
      </div>
    </div>
  );
}
