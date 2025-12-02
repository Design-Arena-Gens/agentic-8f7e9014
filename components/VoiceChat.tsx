/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import { useEffect, useRef, useState } from "react";
import ChatMessage from "./ChatMessage";

type Msg = { role: "user" | "assistant"; text: string };

export default function VoiceChat() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hello, I?m your AI receptionist. How can I help today?" },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SR) {
      const rec: SpeechRecognition = new SR();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";
      rec.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = Array.from(event.results).map((r) => r[0]?.transcript).join(" ");
        setInput(transcript);
        setListening(false);
        handleSend(transcript);
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  function speak(text: string) {
    if (typeof window === "undefined") return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.0;
    utter.pitch = 1.0;
    synth.cancel();
    synth.speak(utter);
  }

  async function handleSend(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });
    const data = await res.json();
    const reply: string = data.reply ?? "Sorry, I didn?t catch that.";
    setMessages((m) => [...m, { role: "assistant", text: reply }]);
    speak(reply);

    // Auto-create appointment if user confirms
    if (data.nextAction?.type === "CONFIRM_BOOKING" && /yes|confirm|book/i.test(text)) {
      const payload = {
        action: "create",
        name: data.extracted?.name,
        phone: data.extracted?.phone,
        serviceType: data.extracted?.serviceType,
        datetime: data.extracted?.datetimeISO,
      };
      const apptRes = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const apptData = await apptRes.json();
      if (apptData.ok) {
        const conf = `Your ${payload.serviceType} is booked for ${payload.datetime}. Reference: ${apptData.appointment.id}.`;
        setMessages((m) => [...m, { role: "assistant", text: conf }]);
        speak(conf);
      } else {
        const errMsg = "I couldn?t complete the booking just now. I?ve escalated this to a human.";
        setMessages((m) => [...m, { role: "assistant", text: errMsg }]);
        speak(errMsg);
      }
    }
  }

  function startListening() {
    if (!recognitionRef.current) return;
    setListening(true);
    recognitionRef.current.start();
  }

  return (
    <div className="card chat">
      <div className="chat-window">
        {messages.map((m, idx) => (
          <ChatMessage key={idx} role={m.role} text={m.text} />
        ))}
      </div>
      <div className="chat-controls">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message?"
        />
        <button className="btn" onClick={() => handleSend()}>Send</button>
        <button className={`btn ${listening ? "recording" : ""}`} onClick={startListening} disabled={listening}>
          {listening ? "Listening?" : "Speak"}
        </button>
      </div>
      <p className="hint">
        Tip: Provide date/time as YYYY-MM-DD HH:MM (24h). Example: 2025-12-10 14:30
      </p>
    </div>
  );
}

