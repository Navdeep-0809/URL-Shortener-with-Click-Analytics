import assert from "node:assert/strict";
import test from "node:test";
import {
  isPublicIpAddress,
  validateSafeDestinationUrl
} from "../src/utils/urlValidation.js";

test("recognizes public and private IPv4 and IPv6 addresses", () => {
  for (const address of [
    "8.8.8.8",
    "2606:4700:4700::1111",
    "10.1.2.3",
    "127.0.0.1",
    "192.168.1.2",
    "::1",
    "fc00::1"
  ]) {
    assert.equal(isPublicIpAddress(address), true);
  }
});

test("accepts localhost, internal hostnames, and private IP literals", async () => {
  for (const url of [
    "http://localhost/",
    "http://printer.local/",
    "http://127.0.0.1/",
    "http://[::1]/",
    "http://10.0.0.1/"
  ]) {
    await assert.doesNotReject(validateSafeDestinationUrl(url));
  }
});

test("accepts scheme-less and public hostnames", async () => {
  assert.equal(
    await validateSafeDestinationUrl("public.example/path"),
    "https://public.example/path"
  );
});
