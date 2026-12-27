"use client";
import { maskText, parseIp, type Device, type Net } from "./sim";

const prefixes = [0, 8, 16, 24, 25, 26, 30];
const vlanIds = [1, 10, 20, 30, 40, 99];

function IpField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const bad = value !== "" && parseIp(value) === null;
  return (
    <label className="block">
      <span className="block text-base font-bold">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
        aria-invalid={bad}
        className={`w-full rounded-md border-2 bg-surface px-2 py-1 font-mono text-base ${bad ? "border-pair-brown" : "border-ink"}`}
      />
      {bad && <span className="text-sm text-warn">Four numbers from 0 to 255, like 192.168.1.10</span>}
    </label>
  );
}

function MaskField({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="block text-base font-bold">Subnet mask</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 font-mono text-base">
        {prefixes.map((p) => (
          <option key={p} value={p}>
            {maskText(p)} (/{p})
          </option>
        ))}
      </select>
    </label>
  );
}

// What is set on the device or the cable that is selected.
export function Settings({ net, selected, update, remove }: { net: Net; selected: string | null; update: (id: string, patch: Partial<Device>) => void; remove: (id: string) => void }) {
  const byId = (id: string) => net.devices.find((d) => d.id === id)!;
  const device = net.devices.find((d) => d.id === selected);
  const cable = net.links.find((l) => l.id === selected);
  return (
    <>
      {!device && !cable && <p>Tap a device or a cable to see how it is set up. You can change it here.</p>}
      {cable && (
        <>
          <h2 className="text-2xl">
            Cable {byId(cable.a).name} to {byId(cable.b).name}
          </h2>
          <button className="btn btn-quiet" onClick={() => remove(cable.id)}>
            Remove cable
          </button>
        </>
      )}

      {device && (
        <>
          <h2 className="text-2xl">{device.name}</h2>

          {device.kind === "switch" && (
            <>
              <p className="text-base">Ports in the same VLAN can talk to each other. A trunk carries every VLAN, for links to another switch or to a router.</p>
              {net.links
                .filter((l) => l.a === device.id || l.b === device.id)
                .map((link) => (
                  <label key={link.id} className="block">
                    <span className="block text-base font-bold">Port to {byId(link.a === device.id ? link.b : link.a).name}</span>
                    <select
                      value={device.vlans?.[link.id] ?? 1}
                      onChange={(e) =>
                        update(device.id, {
                          vlans: {
                            ...device.vlans,
                            [link.id]: e.target.value === "trunk" ? "trunk" : Number(e.target.value),
                          },
                        })
                      }
                      className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 text-base"
                    >
                      {vlanIds.map((v) => (
                        <option key={v} value={v}>
                          Access, VLAN {v}
                        </option>
                      ))}
                      <option value="trunk">Trunk, all VLANs</option>
                    </select>
                  </label>
                ))}
            </>
          )}

          {device.kind === "pc" && (
            <>
              <IpField label="IP address" value={device.ip} onChange={(ip) => update(device.id, { ip })} />
              <MaskField value={device.prefix} onChange={(prefix) => update(device.id, { prefix })} />
              <IpField label="Default gateway" value={device.gateway} onChange={(gateway) => update(device.id, { gateway })} />
            </>
          )}

          {device.kind === "router" && (
            <>
              {net.links.filter((l) => l.a === device.id || l.b === device.id).length === 0 && <p>A router gets one port for each cable. Connect a cable to set an address.</p>}
              {net.links
                .filter((l) => l.a === device.id || l.b === device.id)
                .map((link) => {
                  const port = device.ports[link.id] ?? {
                    ip: "",
                    prefix: 24,
                  };
                  const set = (patch: Partial<typeof port>) =>
                    update(device.id, {
                      ports: {
                        ...device.ports,
                        [link.id]: { ...port, ...patch },
                      },
                    });
                  return (
                    <fieldset key={link.id} className="space-y-2 border-t border-line pt-2">
                      <legend className="font-bold">Port to {byId(link.a === device.id ? link.b : link.a).name}</legend>
                      <IpField label="IP address" value={port.ip} onChange={(ip) => set({ ip })} />
                      <MaskField value={port.prefix} onChange={(prefix) => set({ prefix })} />
                      {(port.subs ?? []).map((s, i) => {
                        const setSub = (patch: Partial<typeof s>) =>
                          set({
                            subs: port.subs!.map((old, j) => (j === i ? { ...old, ...patch } : old)),
                          });
                        return (
                          <fieldset key={i} className="space-y-2 rounded-md bg-panel p-2">
                            <legend className="sr-only">Sub-interface {i + 1}</legend>
                            <label className="block">
                              <span className="block text-base font-bold">Sub-interface for VLAN</span>
                              <select value={s.vlan} onChange={(e) => setSub({ vlan: Number(e.target.value) })} className="w-full rounded-md border-2 border-ink bg-surface px-2 py-1 text-base">
                                {vlanIds.slice(1).map((v) => (
                                  <option key={v}>{v}</option>
                                ))}
                              </select>
                            </label>
                            <IpField label="IP address" value={s.ip} onChange={(ip) => setSub({ ip })} />
                            <MaskField value={s.prefix} onChange={(prefix) => setSub({ prefix })} />
                            <button
                              className="text-base font-bold underline"
                              onClick={() =>
                                set({
                                  subs: port.subs!.filter((_, j) => j !== i),
                                })
                              }
                            >
                              Remove sub-interface
                            </button>
                          </fieldset>
                        );
                      })}
                      <button
                        className="text-base font-bold underline"
                        onClick={() =>
                          set({
                            subs: [
                              ...(port.subs ?? []),
                              {
                                vlan: [10, 20, 30, 40, 99].find((v) => !port.subs?.some((s) => s.vlan === v)) ?? 10,
                                ip: "",
                                prefix: 24,
                              },
                            ],
                          })
                        }
                      >
                        Add a sub-interface
                      </button>
                    </fieldset>
                  );
                })}

              <div className="space-y-2 border-t border-line pt-2">
                <p className="font-bold">Static routes</p>
                {device.routes.length === 0 && <p className="text-base text-muted">None. This router knows only the networks on its ports.</p>}
                {device.routes.map((route, i) => {
                  const set = (patch: Partial<typeof route>) =>
                    update(device.id, {
                      routes: device.routes.map((r, j) => (j === i ? { ...r, ...patch } : r)),
                    });
                  return (
                    <fieldset key={i} className="space-y-2 rounded-md bg-panel p-2">
                      <legend className="sr-only">Route {i + 1}</legend>
                      <IpField label="To network" value={route.net} onChange={(v) => set({ net: v })} />
                      <MaskField value={route.prefix} onChange={(prefix) => set({ prefix })} />
                      <IpField label="Next hop" value={route.via} onChange={(via) => set({ via })} />
                      <button
                        className="text-base font-bold underline"
                        onClick={() =>
                          update(device.id, {
                            routes: device.routes.filter((_, j) => j !== i),
                          })
                        }
                      >
                        Remove route
                      </button>
                    </fieldset>
                  );
                })}
                <button
                  className="btn btn-quiet"
                  onClick={() =>
                    update(device.id, {
                      routes: [...device.routes, { net: "", prefix: 24, via: "" }],
                    })
                  }
                >
                  Add a route
                </button>
              </div>
            </>
          )}

          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <button className="btn btn-quiet" onClick={() => remove(device.id)}>
              Delete {device.name}
            </button>
          </div>
        </>
      )}
    </>
  );
}
