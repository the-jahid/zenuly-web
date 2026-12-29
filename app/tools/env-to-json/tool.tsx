"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Check, Notes, saveFile, Select, TextArea } from "../ui";
import { envToObject, jsonToEnv, parseEnv, toExample, toYaml } from "./logic";

const samples = {
  env: "# Example values\nNODE_ENV=production\nPORT=3000\nDB__HOST=localhost\nDB__PORT=5432\nDB__PASSWORD=pa#ss\nAPP_NAME=\"My app\"",
  json: '{\n  "PORT": 3000,\n  "APP_NAME": "My app",\n  "DB": {\n    "HOST": "localhost",\n    "PASSWORD": "pa#ss"\n  }\n}',
};

type Output = "json" | "yaml" | "example";

function convert(text: string, from: "env" | "json", output: Output, types: boolean, nest: boolean) {
  if (!text.trim()) return { result: "", warnings: [], error: "" };
  if (from === "json") {
    try {
      const { output: result, warnings } = jsonToEnv(text);
      return { result, warnings, error: "" };
    } catch (error) {
      return { result: "", warnings: [], error: (error as Error).message };
    }
  }
  const { entries, warnings } = parseEnv(text);
  const data = envToObject(entries, { types, nest });
  const result =
    output === "json" ? JSON.stringify(data, null, 2) : output === "yaml" ? toYaml(data) : toExample(entries);
  return { result, warnings, error: "" };
}

export function EnvTool() {
  const [from, setFrom] = useState<"env" | "json">("env");
  const [output, setOutput] = useState<Output>("json");
  const [types, setTypes] = useState(false);
  const [nest, setNest] = useState(false);
  const [text, setText] = useState(samples.env);
  const { result, warnings, error } = convert(text, from, output, types, nest);
  const fileName = from === "json" ? "converted.env" : { json: "env.json", yaml: "env.yaml", example: "example.env" }[output];

  return (
    <>
      <div className="options">
        <Select
          label="Convert"
          value={from}
          onChange={(next) => {
            setFrom(next);
            if (text === samples[from]) setText(samples[next]);
          }}
          options={[
            ["env", ".env to JSON or YAML"],
            ["json", "JSON to .env"],
          ]}
        />
        {from === "env" && (
          <Select
            label="Output"
            value={output}
            onChange={setOutput}
            options={[
              ["json", "JSON"],
              ["yaml", "YAML"],
              ["example", ".env.example (values removed)"],
            ]}
          />
        )}
      </div>
      <div className="io">
        <TextArea label={from === "env" ? "Your .env file" : "Your JSON"} value={text} onChange={setText} />
        <TextArea label="Result" value={result} />
      </div>
      {error && <p role="alert">{error}</p>}
      <Notes items={warnings} />
      {from === "env" && output !== "example" && (
        <div className="checks">
          <Check label="Turn numbers and true/false into real types" checked={types} onChange={setTypes} />
          <Check label="Nest keys that contain a double underscore (DB__HOST)" checked={nest} onChange={setNest} />
        </div>
      )}
      <div className="actions">
        <Copy text={result} label="Copy result" />
        <button type="button" className="action ghost" disabled={!result} onClick={() => saveFile(result + "\n", fileName)}>
          Download
        </button>
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
    </>
  );
}
