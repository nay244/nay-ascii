import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Facts } from "@/components/Facts";
import { FIGURES } from "@/components/figures";
import { POSTS } from "@/content/blog";
import { DAYS, SPEND } from "@/content/japan-2023";
import { pageMeta } from "@/lib/meta";
import "./post.css";

const post = POSTS[0];

export const metadata: Metadata = pageMeta(post.title, post.sum);

// The post's own headline numbers, label first.
const FACTS: [string, string][] = [["days", "15"], ["total spent", "~$2,750"], ["avg. spent per day", "~$68"], ["konbinis visited", "31"]];

const RouteMap = FIGURES["japan-map"];

export default function Japan2023() {
  return (
    <div className="page-post">
      <Link className="back" href="/blog">Back to Blog</Link>
      <p className="soft tag">{post.tag}, {post.when}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.sum}</p>
      <Facts items={FACTS} />

      <h2>Travel log</h2>
      {/* The map stays in view while the days scroll past. */}
      <div className="log">
        <div className="map">
          <RouteMap />
          <p className="soft">Two bases, Osaka and Tokyo, with side trips from each.</p>
        </div>
        <ol className="days">
          {DAYS.map(([when, place, acts], i) => (
            <li key={when}>
              <h3>
                <span className="place">{place}</span> <span className="when">{`day ${i + 1} · ${when}`}</span>
              </h3>
              <ul>{acts.map((a) => <li key={a}>{a}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>

      <h2>Expenses</h2>
      <div className="spend">
        <table className="bars">
          <caption>Share of the total spent</caption>
          <tbody>
            {SPEND.map(([name, pct]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>
                  <span className="tip">
                    <span className="bar" style={{ "--p": pct } as CSSProperties} />
                    <span className="val">{`${pct}%`}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="extras">
          <div><dt>biggest expense (flight)</dt><dd>$1,250</dd></div>
          <div><dt>transportation</dt><dd>~$290.80</dd></div>
          <div><dt>konbinis visited</dt><dd>31<span>¥12,122 spent</span></dd></div>
          <div><dt>vending machines used</dt><dd>8<span>¥1,212 spent</span></dd></div>
        </dl>
      </div>
    </div>
  );
}
