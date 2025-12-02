import { clsx } from "clsx";

export default function ChatMessage(props: { role: "user" | "assistant"; text: string }) {
  return (
    <div className={clsx("message", props.role)}>
      <div className="bubble">{props.text}</div>
    </div>
  );
}

