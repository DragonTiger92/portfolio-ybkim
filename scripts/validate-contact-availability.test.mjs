import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { validateDistOutput } from "./validate-dist-output.mjs";

const unavailableStatus = "not-looking";
const publicEmail = "dczwtu12b+portfolio@gmail.com";
const demoNotice = "배포 데모는 구직 중일 경우에만 표시됩니다.";
const demoProjects = [
  { slug: "karly", deployment: "https://dragontiger92.github.io/Karly/" },
  { slug: "book-kong", deployment: "https://bookong.netlify.app/" },
];

function isExpectedGitHubProfile(href) {
  if (!URL.canParse(href)) {
    return false;
  }

  const url = new URL(href);

  return (
    url.protocol === "https:" && url.hostname === "github.com" && url.pathname === "/DragonTiger92"
  );
}

function assertNoRequestActions(html) {
  const links = Array.from(
    html.matchAll(/\bhref="([^"]+)"/g),
    ([, href]) => new URL(href, "https://example.invalid"),
  );
  assert.ok(html.includes(`data-job-status="${unavailableStatus}"`));
  assert.ok(!html.includes(publicEmail));
  assert.ok(
    !links.some((link) => link.hostname === "mail.google.com" || link.protocol === "mailto:"),
  );
  assert.ok(!html.includes("data-copy-email"));
  assert.ok(!html.includes("data-demo-access-trigger"));
  assert.ok(!html.includes('id="demo-access-dialog"'));
  assert.ok(!html.includes("/scripts/demo-access-request.js"));
}

async function assertUnavailablePages(outputDirectory) {
  await validateDistOutput(outputDirectory);
  const landingHtml = await readFile(path.join(outputDirectory, "index.html"), "utf8");
  const hrefValues = [...landingHtml.matchAll(/\bhref="([^"]+)"/g)].map((match) => match[1]);
  assertNoRequestActions(landingHtml);
  assert.ok(landingHtml.includes("구직 중이 아님"));
  assert.ok(landingHtml.includes("현재 이메일 연락을 받고 있지 않습니다."));
  assert.ok(hrefValues.some(isExpectedGitHubProfile));
  assert.ok(landingHtml.includes("/assets/resume/resume-ybkim.pdf"));
  assert.equal(landingHtml.split(demoNotice).length - 1, demoProjects.length);

  for (const { slug, deployment } of demoProjects) {
    const html = await readFile(path.join(outputDirectory, "projects", slug, "index.html"), "utf8");
    assertNoRequestActions(html);
    assert.ok(html.includes(demoNotice));
    assert.ok(html.includes("GitHub 저장소"));
    assert.ok(!html.includes(deployment));
    assert.ok(!landingHtml.includes(deployment));
  }

  const portfolioHtml = await readFile(
    path.join(outputDirectory, "projects", "portfolio-ybkim", "index.html"),
    "utf8",
  );
  assertNoRequestActions(portfolioHtml);
  assert.ok(!portfolioHtml.includes(demoNotice));
}

test("omits email and demo actions from a not-looking static build", async () => {
  const checkedDirectory = process.env.PORTFOLIO_AVAILABILITY_CHECK_DIR;
  if (checkedDirectory) {
    await assertUnavailablePages(checkedDirectory);
    return;
  }

  const cacheDirectory = path.resolve(".astro");
  await mkdir(cacheDirectory, { recursive: true });
  const outputDirectory = await mkdtemp(path.join(cacheDirectory, "portfolio-contact-"));
  const astroCli = path.resolve("node_modules/astro/bin/astro.mjs");

  try {
    const build = spawnSync(process.execPath, [astroCli, "build", "--outDir", outputDirectory], {
      cwd: process.cwd(),
      encoding: "utf8",
      env: {
        ...process.env,
        PORTFOLIO_JOB_STATUS: unavailableStatus,
      },
    });

    assert.equal(build.status, 0, build.stderr || build.stdout);

    await assertUnavailablePages(outputDirectory);
  } finally {
    await rm(outputDirectory, { force: true, recursive: true });
  }
});
