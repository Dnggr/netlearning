"use client";
import { CodeWalk } from "./CodeWalk";

export const CodeJson = () => (
  <CodeWalk
    title="What a controller returns when you ask for one interface"
    lines={[
      ["{", "Curly brackets hold an object: a set of names, each with a value. The whole reply is one object."],
      ['  "name": "GigabitEthernet0/1",', "A name and its value, separated by a colon. Names are always in double quotes. This value is text, so it is in quotes too."],
      ['  "enabled": true,', "true and false are written without quotes. This says the port is not shut down."],
      ['  "mtu": 1500,', "Numbers are written without quotes."],
      ['  "ipv4": {', "A value can be another object. This one groups everything about the port's IPv4 settings."],
      ['    "address": "192.168.1.1",', 'To reach this value you go through the names in order: ipv4, then address. An exam question may ask "what is the value of ipv4.address?"'],
      ['    "mask": "255.255.255.0"', "The last item in an object has no comma after it. A stray comma here is the most common JSON mistake."],
      ["  },", ""],
      ['  "allowed_vlans": [10, 20, 30]', "Square brackets hold a list: several values in order. This list has three numbers. The first item is number 0, so allowed_vlans[0] is 10."],
      ["}", ""],
    ]}
  />
);

export const CodePython = () => (
  <CodeWalk
    title="A Python script that backs up the configuration of three switches"
    lines={[
      ["from netmiko import ConnectHandler", "Netmiko is a free library that logs in to network devices over SSH for you. This line makes it available to the script."],
      ["from getpass import getpass", "getpass asks for a password without showing it on screen. Never write a password into a script."],
      ["", ""],
      ['switches = ["10.0.99.2", "10.0.99.3", "10.0.99.4"]', "A list of the devices to visit. With three switches this saves a few minutes. With three hundred it saves days, and the script does not get tired or mistype."],
      ['password = getpass("Password: ")', "Ask once, then reuse it for every device."],
      ["", ""],
      ["for address in switches:", "A loop: everything indented below runs once for each address in the list. Indentation is how Python knows what belongs to the loop."],
      ['    device = ConnectHandler(device_type="cisco_ios", host=address,', "Open an SSH session. device_type tells Netmiko which kind of command line to expect."],
      ['                            username="admin", password=password)', "The rest of the same line: the login details."],
      ['    config = device.send_command("show running-config")', "Send exactly what you would type by hand, and keep what the device prints in the variable config."],
      ['    with open(f"backup-{address}.txt", "w") as file:', "Create a text file named after the device, for example backup-10.0.99.2.txt."],
      ["        file.write(config)", "Save the configuration into it."],
      ["    device.disconnect()", "Log out before moving on to the next switch."],
      ['    print(f"Saved {address}")', "Tell the person running the script how far it has got."],
    ]}
  />
);

export const CodeAnsible = () => (
  <CodeWalk
    title="An Ansible playbook that makes sure VLAN 30 exists on every access switch"
    lines={[
      ["- name: Make sure the guest VLAN exists", "A playbook is a list of plays. This line names the play. Good names make the output readable."],
      ["  hosts: access_switches", "Which devices to run on. access_switches is a group defined in a separate inventory file that lists the switches."],
      ["  gather_facts: false", "Skips a step meant for servers that network devices do not need."],
      ["  tasks:", "The list of things to do, in order."],
      ["    - name: Create VLAN 30", "The name of the first task."],
      ["      cisco.ios.ios_vlans:", "The module that does the work. It knows how to manage VLANs on Cisco IOS, so you do not type any commands yourself."],
      ["        config:", ""],
      ["          - vlan_id: 30", "What you want to be true: a VLAN with ID 30."],
      ["            name: GUESTS", "And it should be called GUESTS."],
      ["        state: merged", "Add this to whatever is already there, without removing other VLANs."],
      ["    - name: Save the configuration", "A second task."],
      ["      cisco.ios.ios_config:", ""],
      ["        save_when: modified", "Save only if something actually changed. Run the playbook twice and the second run changes nothing. That property is called idempotence, and it is what makes playbooks safe to repeat."],
    ]}
  />
);
