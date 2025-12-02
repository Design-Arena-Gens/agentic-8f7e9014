import VoiceChat from "@/components/VoiceChat";
import SchedulerWidget from "@/components/SchedulerWidget";
import InfoPanel from "@/components/InfoPanel";

export default function HomePage() {
  return (
    <main className="container">
      <header className="header">
        <h1>AI Receptionist</h1>
        <p className="subtitle">Polite, professional, and efficient client assistant</p>
      </header>
      <section className="content">
        <div className="left">
          <VoiceChat />
        </div>
        <div className="right">
          <InfoPanel />
          <SchedulerWidget />
        </div>
      </section>
      <footer className="footer">
        <span>? {new Date().getFullYear()} AI Receptionist Agent</span>
      </footer>
    </main>
  );
}

