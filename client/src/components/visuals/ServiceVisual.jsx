import BrowserMockup from "./BrowserMockup";
import PhoneMockup from "./PhoneMockup";
import VoiceAgentCard from "./VoiceAgentCard";
import AgentChat from "./AgentChat";
import VideoEditor from "./VideoEditor";
import WorkflowGraph from "./WorkflowGraph";
import BrandBoard from "./BrandBoard";

const labels = {
  browser: "Illustration of a website in a browser window",
  store: "Illustration of an e-commerce storefront",
  phone: "Illustration of a mobile app on a smartphone",
  voice: "Illustration of an AI voice agent handling a live call",
  agent: "Illustration of an AI support chat agent",
  video: "Illustration of a video editing timeline",
  workflow: "Illustration of an automated lead workflow",
  digital: "Illustration of a brand and UI design board",
};

/** Maps a visual key to its illustration. */
export default function ServiceVisual({ type, theme = "dark", className = "" }) {
  let el;
  switch (type) {
    case "browser": el = <BrowserMockup theme={theme} />; break;
    case "store": el = <BrowserMockup variant="store" theme={theme} url="yourstore.com" />; break;
    case "phone": el = <PhoneMockup className="mx-auto w-[min(100%,220px)]" />; break;
    case "voice": el = <VoiceAgentCard />; break;
    case "agent": el = <AgentChat theme={theme} />; break;
    case "video": el = <VideoEditor />; break;
    case "workflow": el = <WorkflowGraph />; break;
    case "digital": el = <BrandBoard />; break;
    default: el = null;
  }
  return (
    <div role="img" aria-label={labels[type] || "Illustration"} className={className}>
      <div aria-hidden="true">{el}</div>
    </div>
  );
}
