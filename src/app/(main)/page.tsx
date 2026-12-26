import Link from "next/link";
import { BASE_PATH } from "@/lib/base";
import "./home.css";

// "Click me" opens this page's other look, which is a whole page of its own, so it's a plain link.
// data-drawn: the pond draws the name in dots, over this text. data-calm: words the koi swim round.
export default function Home() {
  return (
    <main className="page-home">
      <h1 data-drawn>Nay Naing</h1>
      <div className="intro" data-calm>
        <p className="big">Security Engineer / Data Analyst, passionate about building the future for the people.</p>
        <blockquote>
          <p>“Whenever you find yourself doubting how far you can go, just remember how far you have come. Remember everything you have faced, all the battles you have won, and all the fears you have overcome.”</p>
          <footer>N.R. Walker (2016)</footer>
        </blockquote>
        <p className="links"><a href="https://www.linkedin.com/in/naaay-naing/">LinkedIn</a><a href="https://github.com/nay244/">GitHub</a><a className="click-me" href={`${BASE_PATH}/persona/`} data-gate-to="home">Click me</a></p>
      </div>
      <Link className="now" href="/projects/?kind=personal">
        <span className="say" data-calm>
          {/* Calcie's app icon, which stands in for the phone on a small screen. */}
          <svg className="icon" viewBox="0 0 100 100" aria-hidden="true">
            <rect width="100" height="100" rx="23" fill="#14161a" />
            <g fill="#fff" transform="translate(50 50) scale(.72) translate(-53 -50)">
              <path d="M71.3 28.6 A32 32 0 1 0 71.3 71.4 L61.0 62.2 A18.2 18.2 0 1 1 61.0 37.8 Z" />
              <path d="M76.2 34.8 C77.9 44.3 80.9 47.3 90.4 50.0 C80.9 52.7 77.9 55.7 76.2 65.2 C74.5 55.7 71.5 52.7 62.0 50.0 C71.5 47.3 74.5 44.3 76.2 34.8 Z" />
            </g>
          </svg>
          <span><small>Now building</small> <b>Calcie</b> <span>An iPhone app for logging food, weight and workouts.</span></span>
        </span>
        <img src={`${BASE_PATH}/static/calcie/home.jpg`} alt="Calcie's Home screen" width="644" height="1400" />
      </Link>
    </main>
  );
}
