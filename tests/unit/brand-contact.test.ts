import { expect, test } from "vitest";
import { mailtoHref, telHref } from "../../app/_components/brand/contactLinks";

test("UNIT-04 電話和 email 連結", () => {
  expect(telHref("02-0000-0000")).toBe("tel:0200000000");
  expect(telHref("(04) 2222-3333 #12")).toBe("tel:0422223333");
  expect(telHref("+886-2-1234-5678")).toBe("tel:+886212345678");
  expect(mailtoHref("a@b.example.com")).toBe("mailto:a@b.example.com");
});
