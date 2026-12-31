import { PageTransition } from "@/components/PageTransition";
import { packetJobs } from "@/packet/jobs";
import { PacketList } from "@/packet/PacketList";

export const metadata = {
  title: "Packet Tracer activities",
  description: "100 real jobs to build in Cisco Packet Tracer. Upload your .pkt file and see what is wrong, how to fix it and what else it breaks. The file never leaves your browser.",
};

export default function PacketTracerPage() {
  return (
    <PageTransition>
      <PacketList jobs={packetJobs.map(({ slug, title, topic, level, minutes, needs }) => ({ slug, title, topic, level, minutes, goal: needs[0] }))} />
    </PageTransition>
  );
}
