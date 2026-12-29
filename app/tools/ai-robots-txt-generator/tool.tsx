"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Field, Notes, saveFile, TextArea } from "../ui";
import { alreadyNamed, buildRobots, crawlers, tokensFor, type Purpose } from "./logic";

const purposes: [Purpose, string, string][] = [
  ["training", "Model training", "Blocking these keeps your pages out of future training data."],
  ["search", "AI search", "Blocking these can remove your links from AI search results."],
  ["user", "Visits on request", "Blocking these stops an assistant from opening a page when a person asks it to."],
];

const presets: [string, Purpose[]][] = [
  ["Block training, keep AI search", ["training"]],
  ["Block every AI crawler", ["training", "search", "user"]],
  ["Allow all", []],
];

export function RobotsTool() {
  const [blocked, setBlocked] = useState<string[]>(() => tokensFor("training"));
  const [paths, setPaths] = useState("");
  const [sitemap, setSitemap] = useState("");
  const [existing, setExisting] = useState("");
  const result = buildRobots({ blocked, paths, existing, sitemap });
  const named = alreadyNamed(existing);
  const mayIgnore = crawlers.filter((crawler) => crawler.mayIgnore && blocked.includes(crawler.token));

  const warnings = [
    named.length > 0 && `Your file already has rules for ${named.join(", ")}, so those were left as they are.`,
    paths.trim() !== "" &&
      blocked.length > 0 &&
      "The crawlers in the new group will stop following your “User-agent: *” rules. Repeat any path you block there.",
    mayIgnore.length > 0 &&
      `${mayIgnore.map((crawler) => crawler.token).join(", ")} may ignore robots.txt, according to the companies that run them. Use a firewall rule if you need a hard block.`,
  ].filter((item): item is string => !!item);

  return (
    <>
      <div className="actions presets">
        {presets.map(([name, group]) => {
          const tokens = tokensFor(...group);
          return (
            <button
              type="button"
              key={name}
              className="action ghost"
              aria-pressed={tokens.length === blocked.length && tokens.every((token) => blocked.includes(token))}
              onClick={() => setBlocked(tokens)}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="crawlers">
        {purposes.map(([purpose, name, hint]) => (
          <fieldset key={purpose}>
            <legend>{name}</legend>
            <p>{hint}</p>
            {crawlers
              .filter((crawler) => crawler.purpose === purpose)
              .map(({ token, owner }) => (
                <label className="check" key={token}>
                  <input
                    type="checkbox"
                    checked={blocked.includes(token)}
                    onChange={(e) =>
                      setBlocked(e.target.checked ? [...blocked, token] : blocked.filter((item) => item !== token))
                    }
                  />
                  <span>
                    Block {token} <small>{owner}</small>
                  </span>
                </label>
              ))}
          </fieldset>
        ))}
      </div>
      <div className="options">
        <Field label="Only block these paths (optional)">
          <input value={paths} placeholder="/blog/, /docs/" onChange={(e) => setPaths(e.target.value)} />
        </Field>
        <Field label="Sitemap address (optional)">
          <input
            type="url"
            value={sitemap}
            placeholder="https://example.com/sitemap.xml"
            onChange={(e) => setSitemap(e.target.value)}
          />
        </Field>
      </div>
      <div className="io">
        <TextArea
          label="Your current robots.txt (optional)"
          value={existing}
          onChange={setExisting}
          placeholder={"Paste it here and the new rules\nare added below your own."}
        />
        <TextArea label="New robots.txt" value={result} />
      </div>
      <Notes items={warnings} />
      <div className="actions">
        <Copy text={result} label="Copy robots.txt" />
        <button type="button" className="action ghost" onClick={() => saveFile(result, "robots.txt")}>
          Download
        </button>
      </div>
    </>
  );
}
