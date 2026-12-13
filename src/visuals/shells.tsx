"use client";
import { Shell } from "./Shell";
import { scenarios } from "./shell/scenarios";

// One practice terminal per lesson. The exercises themselves live in shell/scenarios.ts.
export const ShellFirstSteps = () => <Shell {...scenarios.firstSteps} />;
export const ShellFiles = () => <Shell {...scenarios.files} />;
export const ShellSearch = () => <Shell {...scenarios.search} />;
export const ShellPermissions = () => <Shell {...scenarios.permissions} />;
export const ShellProcesses = () => <Shell {...scenarios.processes} />;
export const ShellPackages = () => <Shell {...scenarios.packages} />;
export const ShellScript = () => <Shell {...scenarios.scripting} />;
export const ShellFirewall = () => <Shell {...scenarios.firewall} />;
export const ShellLogs = () => <Shell {...scenarios.logs} />;
