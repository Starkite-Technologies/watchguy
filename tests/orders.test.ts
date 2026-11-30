import test from "node:test";
import assert from "node:assert/strict";
import { depositFor, orderRef, proformaText } from "../src/lib/order-format";

const base = {
  number: 7,
  name: "Anna",
  email: "anna@example.com",
  phone: "+264 81 000 0000",
  watchName: "Rolex Day-Date 36 ref. 16013",
  watchUrl: "https://x.test/watches/a",
  amount: 189900,
  deposit: null,
  depositPercent: null,
  expiresAt: new Date("2026-12-02T13:56:00Z"),
  bank: {
    bankName: "Bank Windhoek",
    accountName: "Luxury Time Namibia",
    accountNumber: "0000000000",
    branchCode: "481972",
    swiftCode: "",
  },
  storeName: "Luxury Time Namibia",
  storeEmail: "reception@luxurytimenamibia.com",
  storePhone: "+264 81 249 2739",
  termsUrl: "https://x.test/buyer-terms",
};

test("order references count up from LT-0001", () => {
  assert.equal(orderRef(1), "LT-0001");
  assert.equal(orderRef(42), "LT-0042");
  assert.equal(orderRef(12345), "LT-12345");
});

test("deposit rounds up to whole N$", () => {
  assert.equal(depositFor(189900, 10), 18990);
  assert.equal(depositFor(99999, 10), 10000);
});

test("pro-forma has the reference, price, bank and expiry in Windhoek time", () => {
  const { subject, text } = proformaText(base);
  assert.match(subject, /LT-0007/);
  assert.match(text, /Payment reference: LT-0007/);
  assert.match(text, /Amount to pay: N\$ 189,900/);
  assert.match(text, /Account number: 0000000000/);
  assert.match(text, /15:56/); // 13:56 UTC is 15:56 in Windhoek
  assert.match(text, /does not complete the sale/);
  assert.ok(!/SWIFT/.test(text));
});

test("pro-forma with a deposit shows deposit and balance", () => {
  const { text } = proformaText({ ...base, deposit: 18990, depositPercent: 10 });
  assert.match(text, /Deposit due now \(10%\): N\$ 18,990/);
  assert.match(text, /Balance due before collection or delivery: N\$ 170,910/);
  assert.match(text, /Amount to pay: N\$ 18,990/);
});

test("pro-forma without bank details says they will follow", () => {
  const { text } = proformaText({
    ...base,
    bank: { bankName: "", accountName: "", accountNumber: "", branchCode: "", swiftCode: "" },
  });
  assert.match(text, /send you our bank details shortly/);
});
