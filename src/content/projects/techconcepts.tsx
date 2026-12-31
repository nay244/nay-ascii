import { FIGURES } from "@/components/figures";
import { TECHCONCEPTS_URL } from ".";
import { Decisions, Stack } from "./parts";

const Lesson = FIGURES.techconcepts;

// Track, lessons in it, what it covers. DNS, HTTP, HTTPS and TLS/SSL are in both, so 14 and 20 make 30 lessons.
const TRACKS = [
  ["How the Internet Works", "14", "For anyone new to IT. It goes from opening a web page to email, remote login and encryption, one protocol a lesson."],
  ["Networking Concepts", "20", "How devices find each other, how packets cross networks, and what protects them, from the OSI model and subnetting to firewalls and VPNs."],
];

// Layer, choice. From the site's README and design docs.
const LAYERS = [
  ["Site", "Astro, built to static files, with React islands for the interactive scenes"],
  ["Lesson engine", "Framework-free TypeScript: playback, a timeline that works out the scene from any position, and the network maths (IPv4, subnets, firewall rules)"],
  ["Lessons", "Written in TypeScript and checked by a schema. The build fails if a lesson breaks its track's limits on steps, questions and words, or if a fact has no source"],
  ["Progress", "Saved only in the browser, and the site still works when storage is blocked or full"],
  ["Accessibility", "Colour tokens that meet WCAG AA in both themes, colour never the only signal, reduced motion and keyboard controls"],
  ["Page weight", "The build fails if a page's HTML goes over 250 KB, or a lesson page's JavaScript over 200 KB, both gzipped"],
  ["Tests", "Vitest for units and components, Playwright end to end"],
  ["Hosting", "Static files on Cloudflare Workers"],
];

export function TechconceptsBody() {
  return (
    <>
      <h2>Overview</h2>
      <p>
        TechConcepts teaches how technology works by showing it. Each lesson plays a real process, such as a laptop asking the network for an address, one step
        at a time, and explains each step in plain words. There&apos;s nothing to sign up for, and any lesson can be opened in any order.
      </p>
      <p>
        The home page opens with a question: &ldquo;You press Enter. Then what?&rdquo; Press Enter, and a drawing plays what happens between a laptop and a web
        server, step by step.
      </p>
      <p>
        <a href={TECHCONCEPTS_URL} target="_blank" rel="noopener noreferrer">Visit TechConcepts ↗</a>
      </p>
      <div className="drawn"><Lesson /></div>

      <h2>How a lesson works</h2>
      <Decisions
        items={[
          ["Watch", "A scene plays the process step by step. Messages travel along the cables, and the learner can pause, slow down or step back at any point."],
          ["Learn", "Written for adults new to IT. It says what each thing is and what it does, using the real term from the start. Exam-level detail waits in a Go deeper section, closed until it's wanted."],
          ["Practice", "A few questions, each answer explained. Nothing is scored or saved."],
        ]}
      />

      <h2>What&apos;s ready</h2>
      <p>
        30 lessons in two tracks, including four that belong to both. The first track is also written with people studying for entry-level IT certifications in
        mind.
      </p>
      <table>
        <thead>
          <tr>
            <th>Track</th>
            <th>Lessons</th>
            <th>What it covers</th>
          </tr>
        </thead>
        <tbody>
          {TRACKS.map(([name, lessons, text]) => (
            <tr key={name}>
              <td>{name}</td>
              <td data-label="lessons">{lessons}</td>
              <td data-label="what it covers">{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        CompTIA A+ is next, followed by Cryptography, AI Concepts, Privilege Escalation, and Threat &amp; Vulnerability Management.
      </p>

      <h2>How the facts are checked</h2>
      <p>
        Every claim in a lesson rests on two independent sources, or on the one standard that defines it, and each lesson lists its sources at the end.
      </p>
      <p>
        Before a lesson is published, a separate AI agent that had no part in the writing opens each source and copies out the passage behind the claim. A script
        then confirms the passage is really there. A claim that fails is reworded, given another source or cut, and checked again. If a lesson changes later, the
        site can&apos;t be built until the change has passed the same check.
      </p>

      <h2>How it&apos;s built</h2>
      <table>
        <thead>
          <tr>
            <th>Layer</th>
            <th>Choice</th>
          </tr>
        </thead>
        <tbody>
          {LAYERS.map(([layer, choice]) => (
            <tr key={layer}>
              <td>{layer}</td>
              <td data-label="choice">{choice}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Stack</h2>
      <Stack items={["Astro", "React", "TypeScript", "Vitest", "Playwright", "Cloudflare Workers"]} />
    </>
  );
}
