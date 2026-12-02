import { describe, expect, it } from "vitest";

import { isPublicAddress } from "./is-public-address";

const BLOCKED_ADDRESSES: readonly (readonly [string, string])[] = [
  ["127.0.0.1", "a própria máquina"],
  ["127.255.255.254", "a própria máquina"],
  ["0.0.0.0", "endereço vazio"],
  ["10.1.2.3", "rede privada"],
  ["172.16.0.1", "rede privada"],
  ["172.31.255.255", "rede privada"],
  ["192.168.0.10", "rede privada"],
  ["100.64.0.1", "rede da operadora"],
  ["169.254.169.254", "metadados da nuvem"],
  ["192.0.2.1", "documentação"],
  ["198.18.0.1", "testes de rede"],
  ["224.0.0.1", "multicast"],
  ["255.255.255.255", "broadcast"],
  ["::1", "a própria máquina em IPv6"],
  ["::", "endereço vazio em IPv6"],
  ["fd00::1", "rede privada em IPv6"],
  ["fe80::1", "rede local em IPv6"],
  ["ff02::1", "multicast em IPv6"],
  ["2001:db8::1", "documentação em IPv6"],
  ["64:ff9b::a00:1", "tradução para IPv4 interno"],
  ["2002:a00:1::", "túnel 6to4"],
  ["::ffff:127.0.0.1", "IPv4 interno embrulhado em IPv6"],
  ["::ffff:7f00:1", "IPv4 interno embrulhado em IPv6, em hexadecimal"],
  ["::ffff:a9fe:a9fe", "metadados da nuvem embrulhados em IPv6"],
];

describe("isPublicAddress", () => {
  it.each([
    ["8.8.8.8"],
    ["1.1.1.1"],
    ["200.147.67.142"],
    ["2606:4700:4700::1111"],
    ["2001:4860:4860::8888"],
  ])("accepts the public address %s", (address) => {
    expect(isPublicAddress(address)).toBe(true);
  });

  it.each(BLOCKED_ADDRESSES)("blocks %s (%s)", (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });

  it("accepts a public IPv4 wrapped in IPv6", () => {
    expect(isPublicAddress("::ffff:8.8.8.8")).toBe(true);
    expect(isPublicAddress("::ffff:808:808")).toBe(true);
  });

  it.each([["not-an-address"], [""], ["999.1.1.1"], ["::ffff:zz:1"], ["::ffff:1:2:3"]])(
    "treats the invalid value %j as not public",
    (address) => {
      expect(isPublicAddress(address)).toBe(false);
    },
  );
});
