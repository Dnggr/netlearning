import type { Job } from "../types.ts";
import { basics } from "./basics.ts";
import { routing } from "./routing.ts";
import { security } from "./security.ts";
import { services } from "./services.ts";
import { switching } from "./switching.ts";
import { tickets } from "./tickets.ts";
import { vlans } from "./vlans.ts";

export const packetJobs: Job[] = [...basics, ...switching, ...vlans, ...routing, ...services, ...security, ...tickets];
