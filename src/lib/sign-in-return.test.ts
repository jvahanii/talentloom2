import { test } from "node:test";
import { strictEqual } from "node:assert";
import { isHiringPath, signInReturnPath } from "./sign-in-return";

test("Sign in on Aptitude, Find a job and the guide comes back to the page", () => {
  strictEqual(signInReturnPath("/aptitude"), "/aptitude");
  strictEqual(signInReturnPath("/aptitude/matrigma"), "/aptitude/matrigma");
  strictEqual(signInReturnPath("/apply", "?q=designer"), "/apply?q=designer");
  strictEqual(signInReturnPath("/apply/position/abc"), "/apply/position/abc");
  strictEqual(signInReturnPath("/docs"), "/docs");
});

test("elsewhere sign-in picks the place", () => {
  for (const path of ["/", "/auth", "/candidate/auth", "/a/token", "/aptitudes", "/documents"]) {
    strictEqual(signInReturnPath(path), undefined);
  }
});

test("only the hiring pages offer to bring in candidates", () => {
  for (const path of ["/pipeline", "/candidates", "/candidates?tab=import", "/requisitions/abc"]) {
    strictEqual(isHiringPath(path), true);
  }
  for (const path of [
    "/skills",
    "/test-packages",
    "/org-chart",
    "/work-and-vacations",
    "/pipelines",
  ]) {
    strictEqual(isHiringPath(path), false);
  }
});
