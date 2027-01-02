import Link from "next/link";
import { Menu } from "@/components/persona/Menu";
import { Leave } from "@/components/persona/Leave";
import { Mark } from "@/components/persona/Mark";
import { BASE_PATH } from "@/lib/base";
import "./persona.css";

// Home in its other look, behind "Click me".
export default function PersonaHome() {
  return (
    <>
      <header className="top"><Leave className="slab back" to="/" sign="home"><Mark />Change back</Leave></header>
      <main className="home">
        <div className="who">
          <h1 className="cut" data-t="Nay Naing">Nay Naing</h1>
          <p className="role">Security Engineer / Data Analyst, passionate about building the future for the people.</p>
        </div>
        <Menu />
        {/* Set as a line of dialogue, with its speaker's name on the tab. */}
        <blockquote>
          <p>“Whenever you find yourself doubting how far you can go, just remember how far you have come. Remember everything you have faced, all the battles you have won, and all the fears you have overcome.”</p>
          <footer>N.R. Walker (2016)</footer>
        </blockquote>
        <p className="out"><a className="slab" href="https://www.linkedin.com/in/naaay-naing/">LinkedIn</a><a className="slab" href="https://github.com/nay244/">GitHub</a></p>
        <Link className="now" href="/persona/projects/?kind=personal">
          <span className="say"><small>Now building</small> <b>Calcie</b> <span>An iPhone app for logging food, weight and workouts.</span></span>
          <img src={`${BASE_PATH}/static/calcie/home.jpg`} alt="Calcie's Home screen" width="644" height="1400" />
        </Link>
      </main>
    </>
  );
}
