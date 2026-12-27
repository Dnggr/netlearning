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
export const ShellShortcuts = () => <Shell {...scenarios.shortcuts} />;
export const ShellFind = () => <Shell {...scenarios.finding} />;
export const ShellText = () => <Shell {...scenarios.textTools} />;
export const ShellEnvironment = () => <Shell {...scenarios.environment} />;
export const ShellSsh = () => <Shell {...scenarios.sshKeys} />;
export const ShellUsers = () => <Shell {...scenarios.users} />;
export const ShellDisk = () => <Shell {...scenarios.disk} />;
export const ShellCron = () => <Shell {...scenarios.cronJobs} />;
export const ShellBackup = () => <Shell {...scenarios.backups} />;
export const ShellDecisions = () => <Shell {...scenarios.decisions} />;
export const ShellLoops = () => <Shell {...scenarios.loops} />;
export const ShellRescue = () => <Shell {...scenarios.rescue} />;
export const ShellForbidden = () => <Shell {...scenarios.forbidden} />;
export const ShellHunt = () => <Shell {...scenarios.hunt} />;
export const ShellIntegrity = () => <Shell {...scenarios.integrity} />;
