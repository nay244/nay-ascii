import type { Metadata } from "next";
import { Keys } from "@/components/persona/Keys";
import { Menu } from "@/components/persona/Menu";
import { Scene } from "@/components/persona/Scene";
import { BASE_PATH } from "@/lib/base";
import "./persona.css";

// The same words as Home, so a search should only find the one.
export const metadata: Metadata = { robots: { index: false } };

// Home in its other look, behind "Click me". Plain links, not Next's: every one leaves for a page with its own styles.
export default function PersonaHome() {
  return (
    <>
      <Scene />
      <header>
        <a className="slab back" href={`${BASE_PATH}/`} data-gate-to="home" data-key="X" aria-keyshortcuts="X">
          {/* The same N and a half as app/icon.svg. */}
          <svg viewBox="0 0 500 270" aria-hidden="true">
            <path d="M96 0H120A104 104 0 0 0 224 104V0H320V174A96 96 0 0 1 224 270H200A104 104 0 0 0 96 166V270H0V96A96 96 0 0 1 96 0ZM340 82A104 104 0 0 0 404 104V0H500V270H380A104 104 0 0 0 340 188Z" />
          </svg>
          Change back
        </a>
        <Keys />
      </header>
      <main>
        <div className="who">
          {/* Sliced along the line: the real text stays, and CSS draws the two halves over it. */}
          <h1 data-t="Nay Naing">Nay Naing</h1>
          <p className="role">Security Engineer / Data Analyst, passionate about building the future for the people.</p>
        </div>
        <Menu />
        {/* Set as a line of dialogue, with its speaker's name on the tab. */}
        <blockquote>
          <p>“Whenever you find yourself doubting how far you can go, just remember how far you have come. Remember everything you have faced, all the battles you have won, and all the fears you have overcome.”</p>
          <footer>N.R. Walker (2016)</footer>
        </blockquote>
        <p className="out"><a className="slab" href="https://www.linkedin.com/in/naaay-naing/">LinkedIn</a><a className="slab" href="https://github.com/nay244/">GitHub</a></p>
        <a className="now" href={`${BASE_PATH}/projects/?kind=personal`} data-gate-to="projects">
          <span className="say"><small>Now building</small> <b>Calcie</b> <span>An iPhone app for logging food, weight and workouts.</span></span>
          <img src={`${BASE_PATH}/static/calcie/home.jpg`} alt="Calcie's Home screen" width="644" height="1400" />
        </a>
      </main>
    </>
  );
}
